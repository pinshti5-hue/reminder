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
//
// Reminders while the app is closed: add a Cron Trigger "* * * * *" (Settings → Trigger events).
// Every minute the Worker sends a push (Firebase Cloud Messaging) to each user's registered devices
// for the reminders that just became due (see runPush below).

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runPush(env, event.scheduledTime || Date.now()).catch(e => console.error('push', e && e.message)));
  },
  async fetch(req, env, ctx) {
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
    if (req.method === 'GET') return json({ ok: true, service: 'fakkarni-reset', configured: !!(env.SERVICE_ACCOUNT && env.FIREBASE_API_KEY), push: true });
    if (req.method !== 'POST') return json({ error: 'method' }, 405);
    if (!allowed.includes(origin)) return json({ error: 'origin' }, 403);

    let sa;
    try { sa = JSON.parse(env.SERVICE_ACCOUNT || ''); } catch (e) { return json({ error: 'not-configured' }, 500); }
    if (!sa.client_email || !sa.private_key || !sa.project_id || !env.FIREBASE_API_KEY) return json({ error: 'not-configured' }, 500);

    const idToken = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    let body = {};
    try { body = await req.json(); } catch (e) { /* empty */ }
    if (body && body.action === 'test-push') return testPush(idToken, sa, env, json, ctx);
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

/* ---------------- reminders by push ---------------- */
// The app keeps one small doc per user, pushq/{uid} = { next, events: [{ key, when, title, body, id, appt, urgent }] },
// listing that user's reminders for the coming weeks. Each run reads only the docs whose "next" time has come
// (so the free Firestore quota is barely touched), pushes what is due, and moves "next" on.

// Firestore REST values -> plain JS
function val(v) {
  if (!v) return undefined;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(val);
  if ('mapValue' in v) return obj(v.mapValue.fields);
  if ('timestampValue' in v) return v.timestampValue;
  return undefined;
}
const obj = f => { const o = {}; for (const k in (f || {})) o[k] = val(f[k]); return o; };
const lastId = name => name.split('/').pop();

async function api(sa) {
  const token = await googleToken(sa);
  const H = { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };
  const root = 'https://firestore.googleapis.com/v1/projects/' + sa.project_id + '/databases/(default)/documents';
  const query = async (parent, structuredQuery) => {
    const r = await fetch((parent ? root + '/' + parent : root) + ':runQuery', { method: 'POST', headers: H, body: JSON.stringify({ structuredQuery }) });
    if (!r.ok) throw new Error('query ' + r.status);
    return (await r.json()).filter(x => x.document).map(x => ({ _name: x.document.name, _id: lastId(x.document.name), _updated: x.document.updateTime, ...obj(x.document.fields) }));
  };
  const devices = uid => query('users/' + uid, { from: [{ collectionId: 'devices' }] }).then(l => l.filter(d => d.token));
  const send = async (dev, msg) => {
    const data = {}; for (const k of ['key', 'title', 'body', 'id', 'appt', 'urgent']) data[k] = String(msg[k] ?? '');
    const r = await fetch('https://fcm.googleapis.com/v1/projects/' + sa.project_id + '/messages:send', {
      method: 'POST', headers: H,
      body: JSON.stringify({ message: { token: dev.token, data, webpush: { headers: { Urgency: 'high', TTL: '43200' } } } })
    });
    if (r.status === 404 || r.status === 410 || (r.status === 400 && /UNREGISTERED|registration token/i.test(await r.text()))) {
      await fetch('https://firestore.googleapis.com/v1/' + dev._name, { method: 'DELETE', headers: H }).catch(() => {});
      return 'gone';
    }
    return r.ok ? 'ok' : 'err ' + r.status;
  };
  return { H, root, query, devices, send };
}

export async function runPush(env, now) {
  let sa; try { sa = JSON.parse(env.SERVICE_ACCOUNT || ''); } catch (e) { return { error: 'not-configured' }; }
  const { H, root, query, devices, send } = await api(sa);
  const queues = await query('', {
    from: [{ collectionId: 'pushq' }],
    where: { fieldFilter: { field: { fieldPath: 'next' }, op: 'LESS_THAN_OR_EQUAL', value: { integerValue: String(now) } } },
    limit: 10
  });
  let sent = 0; const res = [];
  for (const q of queues) {
    const uid = q._id, events = Array.isArray(q.events) ? q.events : [];
    // older than 30 minutes = missed (the Worker was down); the app still shows it when opened
    const due = events.filter(e => e && e.when <= now && e.when > now - 30 * 60e3);
    const later = events.filter(e => e && e.when > now).map(e => e.when);
    if (due.length && sent < 35) {
      const ur = await fetch(root + '/users/' + uid, { headers: H });
      const u = ur.ok ? obj((await ur.json()).fields) : null;
      if (u && !u.disabled) {
        const gone = new Set();
        for (const d of await devices(uid)) for (const e of due) {
          if (sent >= 35 || gone.has(d._name)) continue; // free plan: 50 outgoing requests per run
          sent++; const x = await send(d, e); res.push(x); if (x === 'gone') gone.add(d._name);
        }
      }
    }
    // move "next" on, unless the app rewrote the queue meanwhile (then its own "next" stands)
    await fetch('https://firestore.googleapis.com/v1/' + q._name + '?updateMask.fieldPaths=next&currentDocument.updateTime=' + encodeURIComponent(q._updated), {
      method: 'PATCH', headers: H, body: JSON.stringify({ fields: { next: { integerValue: String(later.length ? Math.min(...later) : 9e15) } } })
    }).catch(() => {});
  }
  return { queues: queues.length, sent, res };
}

async function testPush(idToken, sa, env, json, ctx) {
  const lk = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + encodeURIComponent(env.FIREBASE_API_KEY), {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken })
  });
  if (!lk.ok) return json({ error: 'unauthenticated' }, 401);
  const uid = ((((await lk.json()).users || [])[0]) || {}).localId;
  if (!uid) return json({ error: 'unauthenticated' }, 401);
  const { devices, send } = await api(sa);
  const devs = await devices(uid);
  if (!devs.length) return json({ error: 'no-devices' }, 404);
  const msg = { key: 'test:' + Date.now(), title: 'كده الإشعارات شغالة والبرنامج مقفول', body: 'هيوصلك تنبيه زي ده في ميعاد كل حاجة، حتى لو البرنامج مقفول.', id: '', appt: 0, urgent: 0 };
  // wait a little so the person has time to close the app
  ctx.waitUntil(new Promise(r => setTimeout(r, 15000)).then(() => Promise.all(devs.map(d => send(d, msg)))));
  return json({ ok: true, devices: devs.length });
}
