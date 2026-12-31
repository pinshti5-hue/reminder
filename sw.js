// Fakkarni service worker: offline app shell, reminders by push (app closed), notification actions.
const CACHE = 'fakkarni-v16';
const SHELL = ['./', 'index.html', 'styles.css', 'app.js', 'firebase-config.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/badge-96.png', 'icons/guilloche.svg', 'icons/pinshti.png', 'icons/pinshti-mark.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Own files: network first (so updates arrive), cache as fallback.
// Libraries and fonts from CDNs: cache first.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const cdn = /(^|\.)gstatic\.com$|fonts\.googleapis\.com$|cdn\.sheetjs\.com$/.test(url.hostname);
  if (url.origin === location.origin) {
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
  } else if (cdn && !/firestore|googleapis\.com\/(identitytoolkit|securetoken)/.test(url.href)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    })));
  }
});

// Buttons on a notification (اتجددت / فكّرني بكرة) or a click on it.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const id = e.notification.data && e.notification.data.id;
  const act = e.action || 'open';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const win = list.find(c => new URL(c.url).origin === location.origin);
    if (win && act !== 'wish') { if (id) win.postMessage({ type: 'action', act, id }); return win.focus(); }
    const q = id ? '?act=' + encodeURIComponent(act) + '&id=' + encodeURIComponent(id) : '';
    return self.clients.openWindow('./' + q + '#home');
  }));
});

// A reminder sent by the server (Firebase Cloud Messaging, data message) while the app may be closed.
self.addEventListener('push', e => {
  let j = {}; try { j = e.data ? e.data.json() : {}; } catch (err) { j = { data: { body: e.data ? e.data.text() : '' } }; }
  const d = j.data || {}, n = j.notification || {};
  const title = d.title || n.title || 'فكّرني', key = d.key || 'push:' + Date.now(), id = d.id || null;
  const actions = !id ? [] : d.appt === '2' ? [{ action: 'wish', title: 'ابعت تهنئة 🎉' }] : [{ action: 'done', title: d.appt === '1' ? 'تمام' : 'اتجددت' }, { action: 'snooze', title: 'فكّرني بكرة' }];
  e.waitUntil(self.registration.showNotification(title, { body: d.body || n.body || '', tag: key, dir: 'rtl', lang: 'ar', icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', data: { id }, requireInteraction: d.urgent === '1', actions }));
});
