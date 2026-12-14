// Fakkarni password reset — Cloudflare Worker (free plan).
//
// The super admin's browser calls this Worker to give a user a new temporary password.
// The Worker checks that the caller is a signed-in, active super admin, sets the new password
// in Firebase Authentication, and marks the profile so the user must change it on first login.
//
// Secrets / variables to set in the Worker's Settings → Variables and Secrets:
//   SERVICE_ACCOUNT   (Secret)  the whole JSON key file from Firebase → Project settings → Service accounts
//   FIREBASE_API_KEY  (Text)    the apiKey from firebase-config.js (public)
//   ALLOWED_ORIGINS   (Text)    https://reminder.pinshti.com
//
// The service account key never goes into GitHub or the app; it lives only in this Worker's secrets.

export default {
  async fetch(req, env) {
    const allowed = String(env.ALLOWED_ORIGINS || 'https://reminder.pinshti.com').split(',').map(s => s.trim()).filter(Boolean);
    const origin = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : allowed[0],
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin'
    };
    const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method === 'GET') return json({ ok: true, service: 'fakkarni-reset', configured: !!(env.SERVICE_ACCOUNT && env.FIREBASE_API_KEY) });
    if (req.method !== 'POST') return json({ error: 'method' }, 405);
    if (!allowed.includes(origin)) return json({ error: 'origin' }, 403);

    let sa;
    try { sa = JSON.parse(env.SERVICE_ACCOUNT || ''); } catch (e) { return json({ error: 'not-configured' }, 500); }
    if (!sa.client_email || !sa.private_key || !sa.project_id || !env.FIREBASE_API_KEY) return json({ error: 'not-configured' }, 500);

    const idToken = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    let body = {};
    try { body = await req.json(); } catch (e) { /* empty */ }
    const uid = body && body.uid;
    if (!idToken || typeof uid !== 'string' || !/^[A-Za-z0-9_-]{6,128}$/.test(uid)) return json({ error: 'bad-request' }, 400);

    try {
      // 1. who is calling? (Firebase checks the ID token's signature and expiry)
      const lk = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + encodeURIComponent(env.FIREBASE_API_KEY), {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken })
      });
      if (!lk.ok) return json({ error: 'unauthenticated' }, 401);
      const caller = (((await lk.json()).users || [])[0] || {});
      if (!caller.localId || caller.disabled) return json({ error: 'unauthenticated' }, 401);

      // 2. is the caller an active super admin? (read with the service account)
      const token = await googleToken(sa);
      const H = { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };
      const docs = 'https://firestore.googleapis.com/v1/projects/' + sa.project_id + '/databases/(default)/documents/users/';
      const meRes = await fetch(docs + encodeURIComponent(caller.localId), { headers: H });
      if (!meRes.ok) return json({ error: 'forbidden' }, 403);
      const me = (await meRes.json()).fields || {};
      if ((me.role || {}).stringValue !== 'superadmin' || (me.disabled || {}).booleanValue === true) return json({ error: 'forbidden' }, 403);

      // 3. the target must be a user of this app
      const tRes = await fetch(docs + encodeURIComponent(uid), { headers: H });
      if (!tRes.ok) return json({ error: 'not-found' }, 404);

      // 4. new temporary password, set in Firebase Authentication
      const password = genPw();
      const up = await fetch('https://identitytoolkit.googleapis.com/v1/projects/' + sa.project_id + '/accounts:update', {
        method: 'POST', headers: H, body: JSON.stringify({ localId: uid, password })
      });
      if (!up.ok) return json({ error: 'update-failed' }, 502);

      // 5. the user must choose their own password on next login
      const now = String(Date.now());
      const pr = await fetch(docs + encodeURIComponent(uid) + '?updateMask.fieldPaths=mustChangePw&updateMask.fieldPaths=pwResetAt&updateMask.fieldPaths=pwResetBy', {
        method: 'PATCH', headers: H,
        body: JSON.stringify({ fields: { mustChangePw: { booleanValue: true }, pwResetAt: { integerValue: now }, pwResetBy: { stringValue: caller.localId } } })
      });
      if (!pr.ok) return json({ error: 'profile-failed' }, 502);

      return json({ password });
    } catch (e) {
      return json({ error: 'server' }, 500);
    }
  }
};

function genPw() {
  const all = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = new Uint32Array(10);
  for (;;) {
    crypto.getRandomValues(r);
    const p = Array.from(r, x => all[x % all.length]).join('');
    if (/[0-9]/.test(p) && /[a-z]/i.test(p)) return p;
  }
}

const b64url = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64urlStr = s => b64url(new TextEncoder().encode(s));

async function googleToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const head = b64urlStr(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64urlStr(JSON.stringify({
    iss: sa.client_email, scope: 'https://www.googleapis.com/auth/cloud-platform',
    aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600
  }));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(head + '.' + claim));
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=' + encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer') + '&assertion=' + head + '.' + claim + '.' + b64url(sig)
  });
  if (!res.ok) throw new Error('token');
  return (await res.json()).access_token;
}
