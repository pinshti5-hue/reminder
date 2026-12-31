'use strict';
(() => {
/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = new Intl.NumberFormat('ar-EG');
const nf2 = new Intl.NumberFormat('ar-EG', { minimumIntegerDigits: 2 });
const ar = n => nf.format(n);
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const todayIso = () => iso(new Date());
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const daysLeft = s => Math.round((parse(s) - today0()) / 864e5);
const addMonths = (s, n) => {
  const d = parse(s), day = d.getDate();
  const t = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
  t.setDate(Math.min(day, last));
  return iso(t);
};
const fmtDate = s => parse(s).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
const fmtDayMonth = s => parse(s).toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
const fmtTime = t => {
  if (!t) return { t: '', ap: '' };
  const [h, m] = t.split(':').map(Number);
  return { t: ar(h % 12 || 12) + ':' + nf2.format(m), ap: h < 12 ? 'ص' : 'م' };
};
const timeStr = t => { const f = fmtTime(t); return f.t ? f.t + ' ' + f.ap : ''; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const unit = n => n === 1 ? 'يوم' : n === 2 ? 'يومين' : n <= 10 ? 'أيام' : 'يوم';
const nWithUnit = n => n === 1 ? 'يوم' : n === 2 ? 'يومين' : ar(n) + ' ' + unit(n);
const TYPES = {
  license: { label: 'رخصة', plural: 'التراخيص', d: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5' },
  card: { label: 'كارت', plural: 'الكروت', d: 'M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM7 11a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 16c.6-1.3 1.7-2 3-2s2.4.7 3 2M15 10h4M15 14h3' },
  doc: { label: 'مستند', plural: 'المستندات', d: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4' },
  appt: { label: 'موعد', plural: 'المواعيد', d: 'M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18M8 2v4M16 2v4' },
  bday: { label: 'عيد ميلاد', plural: 'أعياد الميلاد', d: 'M4 21h16M5 21v-7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7M5 16c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0M12 12V8M12 5.5c.8-.8.8-1.7 0-2.5-.8.8-.8 1.7 0 2.5z' }
};
const WA_ICO = 'M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.3zM9 8.5c0 3.5 3 6.5 6.5 6.5l1.2-1.6-2.1-1-1 .9c-1-.4-2-1.4-2.4-2.4l.9-1-1-2.1z';
const ICO = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  sun: 'M12 3v2M12 19v2M5 5l1.4 1.4M17.6 17.6 19 19M3 12h2M19 12h2M5 19l1.4-1.4M17.6 6.4 19 5M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  wallet: 'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l12-4v4M17 13.5h.01',
  xls: 'M12 15V3M7 8l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  gear: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M14 4v4M8 10v4M16 16v4',
  plus: 'M12 5v14M5 12h14',
  warn: 'M12 8v5M12 17h.01M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z'
};
const KC = { license: 'var(--c-license)', card: 'var(--c-card)', doc: 'var(--c-doc)', appt: 'var(--c-appt)', bday: 'var(--c-bday)' };   // text colours; the card faces are the .t-* classes
const svg = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
const colorOf = it => it.type === 'appt' ? 'var(--c-appt)' : it.type === 'bday' ? 'var(--c-bday)' : (d => d <= 7 ? 'var(--red)' : d <= 30 ? 'var(--amber)' : 'var(--green)')(daysLeft(it.date));

/* ---------- storage ----------
   Items and settings live in Firestore under users/{uid} (synced across devices, offline-capable).
   Per-device state (which notifications already fired, today's ticks, morning screen) stays in localStorage. */
const defaults = () => ({ morning: '09:00', lead: 15, offs: [30, 7, 1], alertTime: '09:00', theme: 'auto', dailyScreen: true });

/* ---------- birthdays ----------
   A birthday keeps the date of birth in "born" and its next birthday in "date", so every list, alert and
   push treats it like any dated item; the day after, it moves on to next year by itself. */
const BD_MSG = 'كل سنة وإنت طيب يا {الاسم} 🎉 ربنا يسعدك ويحققلك كل اللي بتتمناه.';
const nextBday = (born, from) => {
  from = from || todayIso();
  const [, m, d] = born.split('-').map(Number), y = +from.slice(0, 4);
  const on = Y => Y + '-' + pad(m) + '-' + pad(Math.min(d, new Date(Y, m, 0).getDate()));   // 29 Feb -> 28 Feb
  return on(y) >= from ? on(y) : on(y + 1);
};
const bdDate = i => i.date && i.date >= todayIso() ? i.date : nextBday(i.born || i.date);
const bdAge = i => { const b = +(i.born || '').slice(0, 4), n = +bdDate(i).slice(0, 4) - b; return b > 1900 && n > 0 && n < 120 ? n : 0; };
const firstName = n => String(n || '').trim().split(/\s+/)[0] || '';
const bdText = i => (String(db.settings.bdayMsg || '').trim() || BD_MSG).replace(/\{(الاسم|اسم|name)\}/g, firstName(i.name));
const bdLink = i => 'https://wa.me/' + (waPhone(i.phone) || '') + '?text=' + encodeURIComponent(bdText(i));
const bdDay = s => parse(s).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });
function rollBdays() {   // yesterday's birthdays move on to next year
  let moved = false;
  for (const i of db.items) if (i.type === 'bday' && !i.archived && i.date && i.date < todayIso()) { i.date = nextBday(i.born || i.date); delete i.snooze; moved = true; }
  return moved;
}
let db = { items: [], settings: defaults(), fired: {}, doneDays: {}, lastMorning: '' };
let me = null;            // { uid, username, displayName, role }
let fs = null, userRef = null;
let synced = new Map();   // id -> JSON last seen from / sent to the server
let syncedSettings = '';
const localKey = () => 'fakkarni.local.' + (me ? me.uid : 'anon');
function loadLocal() {
  try { const d = JSON.parse(localStorage.getItem(localKey())) || {}; db.fired = d.fired || {}; db.doneDays = d.doneDays || {}; db.lastMorning = d.lastMorning || ''; db.morningSnooze = d.morningSnooze || 0; db.settings = { ...defaults(), ...(d.settings || {}) }; }
  catch (e) { /* ignore */ }
}
const saveLocal = () => {
  try { localStorage.setItem(localKey(), JSON.stringify({ fired: db.fired, doneDays: db.doneDays, lastMorning: db.lastMorning, morningSnooze: db.morningSnooze || 0, settings: db.settings })); }
  catch (e) { /* storage full */ }
};
const clean = it => { const o = {}; for (const k in it) if (it[k] !== undefined) o[k] = it[k]; return o; };
// push every difference between db.items/db.settings and what the server has
function commit() {
  if (!userRef) return;
  const now = new Map(db.items.map(i => [i.id, JSON.stringify(clean(i))]));
  const ops = [];
  for (const [id, js] of now) if (synced.get(id) !== js) ops.push(['set', id, JSON.parse(js)]);
  for (const id of synced.keys()) if (!now.has(id)) ops.push(['del', id]);
  const sj = JSON.stringify(db.settings);
  if (sj !== syncedSettings) { syncedSettings = sj; userRef.update({ settings: db.settings }).catch(syncErr); }
  for (let k = 0; k < ops.length; k += 450) {
    const b = fs.batch();
    ops.slice(k, k + 450).forEach(([op, id, data]) => {
      const ref = userRef.collection('items').doc(id);
      if (op === 'set') b.set(ref, data); else b.delete(ref);
    });
    b.commit().catch(syncErr);
  }
  synced = now;
}
const syncErr = e => { console.error(e); toast('مقدرناش نحفظ على السيرفر، اتأكد من الإنترنت'); };
const save = () => { saveLocal(); commit(); if (pushOn) pushQueue(); };
// document photos: compressed JPEG stored as a separate Firestore doc (keeps item docs small)
const idb = {
  get: async id => {
    const s = await userRef.collection('photos').doc(id).get();
    if (!s.exists) return null;
    return (await fetch(s.data().data)).blob();
  },
  set: async (id, blob) => {
    const data = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
    if (data.length > 900000) throw new Error('big');
    await userRef.collection('photos').doc(id).set({ data, at: Date.now() });
  },
  del: id => userRef.collection('photos').doc(id).delete().catch(() => {})
};

/* ---------- theme ---------- */
const mq = matchMedia('(prefers-color-scheme: dark)');
const applyTheme = () => {
  const t = db.settings.theme === 'auto' ? (mq.matches ? 'dark' : 'light') : db.settings.theme;
  document.documentElement.dataset.theme = t;
  $('meta[name=theme-color]').content = t === 'dark' ? '#0B1530' : '#EAF0FC';
  if (pip) pip.document.documentElement.dataset.theme = t;
};
mq.addEventListener('change', applyTheme);

/* ---------- toast with undo ---------- */
let toastTimer;
function toast(msg, action, fn) {
  const el = $('#toast');
  el.innerHTML = '<span>' + esc(msg) + '</span>' + (action ? '<button type="button">' + esc(action) + '</button>' : '');
  el.hidden = false;
  if (action) el.querySelector('button').onclick = () => { el.hidden = true; fn(); };
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, action ? 7000 : 3500);
}
let undoSnap = null;
const snapshot = () => { undoSnap = JSON.stringify(db.items); };
const undo = () => { if (undoSnap) { db.items = JSON.parse(undoSnap); undoSnap = null; save(); render(); } };

/* ---------- derived lists ---------- */
const active = () => db.items.filter(i => !i.archived);
const isSnoozed = i => i.snooze && i.snooze > todayIso();
const isPastAppt = i => i.type === 'appt' && (i.date < todayIso() || (i.date === todayIso() && i.time && apptTime(i) < Date.now() - 3600e3));
const apptTime = i => { const d = parse(i.date); const [h, m] = (i.time || '09:00').split(':').map(Number); d.setHours(h, m, 0, 0); return d.getTime(); };
const sorted = list => list.slice().sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''));
function attention() {
  const t = todayIso(), tm = addDays(t, 1);
  return sorted(active().filter(i => !isSnoozed(i) && (
    i.type === 'appt' ? (i.date === t || i.date === tm) && !isPastAppt(i) : i.type === 'bday' ? daysLeft(i.date) <= 1 : daysLeft(i.date) <= 7)));
}
const leftText = i => {
  if (i.type === 'appt') return i.date === todayIso() ? (i.time ? timeStr(i.time) : 'النهارده') : i.date === addDays(todayIso(), 1) ? 'بكرة' : fmtDayMonth(i.date);
  if (i.type === 'bday') { const b = daysLeft(bdDate(i)); return b === 0 ? 'النهارده 🎂' : b === 1 ? 'بكرة' : 'باقي ' + nWithUnit(b); }
  const d = daysLeft(i.date);
  return d < 0 ? 'متأخر ' + nWithUnit(-d) : d === 0 ? 'آخر يوم النهارده' : d === 1 ? 'باقي يوم' : 'باقي ' + nWithUnit(d);
};

/* ---------- routing ---------- */
let filter = 'all', query = '';
const WHEN = { late: d => d < 0, week: d => d >= 0 && d <= 7, month: d => d > 7 && d <= 30, ok: d => d > 30 };
function route() {
  let h = location.hash.slice(1) || 'home';
  if (h === 'today') { openToday(); history.replaceState(null, '', '#home'); h = 'home'; }
  if (h.startsWith('type-')) { filter = h.slice(5); h = filter === 'appt' ? 'appts' : 'papers'; if (h === 'appts') filter = 'all'; }
  if (!['home', 'papers', 'appts', 'bdays', 'import', 'settings', 'users', 'support'].includes(h) || (h === 'users' && (!me || me.role !== 'superadmin'))) h = 'home';
  $$('.view').forEach(v => { v.hidden = v.id !== 'view-' + (h === 'papers' || h === 'appts' || h === 'bdays' ? 'list' : h); });
  if (h !== current && query) { query = ''; $('#search').value = ''; }
  current = h;
  render();
  if (h === 'support') supMarkRead();
  window.scrollTo(0, 0);
}
let current = 'home';
window.addEventListener('hashchange', route);

/* ---------- render: nav ---------- */
function renderNav() {
  const boss = me && me.role === 'superadmin', on = (...v) => v.includes(current);
  const SUP = 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12zM8.5 11h.01M12 11h.01M15.5 11h.01';
  const link = (href, label, d, sel, n) => '<a href="' + href + '"' + (sel ? ' class="on" aria-current="page"' : '') + '><span class="ic">' + svg(d) + (n ? '<small>' + ar(n) + '</small>' : '') + '</span>' + label + '</a>';
  $('#nav').innerHTML = link('#home', 'الرئيسية', ICO.home, on('home')) + link('#appts', 'المواعيد', TYPES.appt.d, on('appts')) + link('#bdays', 'أعياد الميلاد', TYPES.bday.d, on('bdays'), bdays().filter(i => i.date === todayIso()).length) + link('#papers', 'كل الورق', ICO.wallet, on('papers')) +
    link('#import', 'رفع إكسل', ICO.xls, on('import')) + link('#support', 'الدعم', SUP, on('support'), supBadge()) +
    (boss ? link('#users', 'المستخدمين', 'M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M22 19v-1a4 4 0 0 0-3-3.9M16 3.1a3.5 3.5 0 0 1 0 6.8', on('users'), resetReqs.length) : '') +
    link('#settings', 'الإعدادات', ICO.gear, on('settings'));
  $('#tabbar').innerHTML = link('#home', 'الرئيسية', ICO.home, on('home')) + link('#appts', 'المواعيد', TYPES.appt.d, on('appts', 'bdays')) +
    '<button type="button" class="plus" data-add aria-label="إضافة">' + svg(ICO.plus) + '</button>' +
    link('#papers', 'الورق', ICO.wallet, on('papers')) +
    '<button type="button" data-bell aria-expanded="' + !$('#fabPanel').hidden + '"><span class="ic">' + svg('M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0') + (attention().length ? '<small>' + ar(attention().length) + '</small>' : '') + '</span>تنبيهات</button>';
}

/* ---------- render: papers (documents, cards, licences) as the cards they are ---------- */
const isMobile = matchMedia('(max-width:760px)');
isMobile.addEventListener('change', () => render());
let top0 = '', lastHero = '';                    // the paper the person opened, and the one drawn last time (for the motion)
const fem = n => /[ةه]$/.test(String(n || '').trim().split(/\s+/)[0]);   // "رخصة العربية" is feminine, "جواز السفر" is not
const dayUnit = d => d < 0 ? unit(-d) + ' تأخير' : d === 0 ? 'آخر يوم' : unit(d);
const dayNum = d => d === 0 ? 'النهارده' : ar(Math.abs(d));
const doneLabel = i => i.type === 'appt' || !i.cycle ? 'خلصت' : fem(i.name) ? 'جدّدتها' : 'جدّدته';
const LANES = [['late', 'متأخر'], ['week', 'الأسبوع ده'], ['month', 'الشهر ده'], ['ok', 'بعد كده']];
const PEN = 'M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16zM13.5 6.5l4 4';
const CLOCK = 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2';
const papers = () => sorted(active().filter(i => i.type !== 'appt' && i.type !== 'bday'));
const bdays = () => sorted(active().filter(i => i.type === 'bday'));
const comingAppts = () => sorted(active().filter(i => i.type === 'appt' && !isPastAppt(i)));

function heroItem() {
  const all = papers(), up = comingAppts(), open = all.concat(up).find(i => i.id === top0);
  return open || all.find(i => !isSnoozed(i)) || up.find(i => !isSnoozed(i)) || all[0] || up[0] || null;
}
function heroCard(i) {
  const d = daysLeft(i.date), appt = i.type === 'appt', ft = fmtTime(i.time);
  const num = appt && d === 0 && ft.t ? ft.t : dayNum(d), un = appt && d === 0 ? ft.ap || 'موعد' : d === 0 ? dayUnit(0) : dayUnit(d);
  const when = appt ? fmtDayMonth(i.date) + (i.time ? '، ' + timeStr(i.time) : '') : (d < 0 ? (fem(i.name) ? 'خلصت ' : 'خلص ') : 'لحد ') + fmtDate(i.date);
  const fresh = lastHero !== i.id; lastHero = i.id;
  return '<article class="hero ' + whenCls(i.date) + (fresh ? ' in' : '') + '" data-id="' + esc(i.id) + '">' +
    '<div class="hero-tx"><span>' + TYPES[TYPE_KEY(i.type)].label + (i.cycle && !appt ? ' كل ' + cycleLabel(i.cycle) : '') + (i.photo ? '، فيها صورة' : '') + '</span>' +
    '<h2>' + esc(i.name) + '</h2><span>' + when + '</span>' + (i.notes ? '<span class="hero-note">' + esc(i.notes) + '</span>' : '') +
    (isSnoozed(i) ? '<span>متأجلة لبكرة</span>' : '') + '</div>' +
    '<div class="hero-n' + (d < 0 ? ' late' : '') + (num.length > 3 ? ' long' : '') + '"><b>' + esc(num) + '</b><span>' + esc(un) + '</span></div>' +
    '<div class="hero-b"><button type="button" class="hb done" data-done>' + svg('M5 12l5 5 9-10') + doneLabel(i) + '</button>' +
    '<button type="button" class="hb" data-snooze>فكّرني بكرة</button>' +
    '<button type="button" class="hb pen" data-edit aria-label="تعديل ' + esc(i.name) + '" title="تعديل">' + svg(PEN) + '</button></div></article>';
}
const TYPE_KEY = t => TYPES[t] ? t : 'doc';
const whenCls = date => { const d = daysLeft(date); return 't-' + (Object.keys(WHEN).find(k => WHEN[k](d)) || 'ok'); };   // card colour = how soon it is due
/* one paper: a tap opens it (home) or edits it (lists) */
function paperCard(i, act) {
  const d = daysLeft(i.date), appt = i.type === 'appt', ft = fmtTime(i.time);
  const num = appt && i.time ? ft.t : dayNum(d), un = appt && i.time ? ft.ap : dayUnit(d);
  const on = act === 'top' && lastHero === i.id;
  return '<div class="paper ' + whenCls(i.date) + (on ? ' on' : '') + '" data-id="' + esc(i.id) + '"><button type="button" class="pp" ' + (act === 'top' ? 'data-top aria-pressed="' + on + '"' : 'data-edit') + '>' +
    '<span class="pp-tx"><b>' + esc(i.name) + '</b><small>' + (appt ? fmtDayMonth(i.date) : fmtDate(i.date)) + (isSnoozed(i) ? '، متأجلة لبكرة' : '') + '</small></span>' +
    '<span class="pp-n' + (num.length > 3 ? ' long' : '') + '"><b>' + esc(num) + '</b><small>' + esc(un) + '</small></span></button>' +
    (act === 'edit' ? '<button type="button" class="pp-ok" data-done aria-label="' + doneLabel(i) + ': ' + esc(i.name) + '" title="' + doneLabel(i) + '">' + svg('M5 12l5 5 9-10') + '</button>' : '') + '</div>';
}
const emptyBox = (b, t, add) => '<div class="empty"><b>' + b + '</b>' + t + (add ? '<div class="actions"><button type="button" class="btn primary" data-add>' + svg(ICO.plus) + 'إضافة</button><a class="btn ghost" href="#import">' + svg(ICO.xls) + 'رفع إكسل</a></div>' : '') + '</div>';
const laneHtml = (key, title, list, act, max) => '<section class="lane l-' + key + '"><h3>' + title + ' <b>' + ar(list.length) + '</b></h3>' +
  (list.length ? list.slice(0, max || 1e9).map(i => paperCard(i, act)).join('') : '<p class="muted">مفيش حاجة هنا</p>') +
  (max && list.length > max ? '<a class="more" href="#papers">كمان ' + ar(list.length - max) + '</a>' : '') + '</section>';

/* ---------- render: home ---------- */
function renderHome() {
  const now = new Date(), m = isMobile.matches, h = heroItem(), d = h ? daysLeft(h.date) : 0;
  const first = papers().find(i => !isSnoozed(i)), fd = first ? daysLeft(first.date) : 0;
  $('#headline').textContent = !db.items.length ? 'يلا نضيف أول ورقة'
    : !first ? 'مفيش ورق مستعجل، يومك هادي'
    : fd < 0 ? first.name + ' متأخر ' + (fem(first.name) ? 'تجديدها ' : 'تجديده ') + nWithUnit(-fd)
    : fd === 0 ? 'النهارده آخر يوم في ' + first.name
    : 'الجاي: ' + first.name + ' بعد ' + nWithUnit(fd);
  const tt = todayTasks(), ap = tt.filter(k => k.kind === 'appt'), nowMs = Date.now();
  const next = ap.find(k => !k.done && k.time && apptTime(db.items.find(i => i.id === k.id)) > nowMs);
  $('#todayLabel').textContent = now.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }) + (next ? '، وعندك موعد الساعة ' + timeStr(next.time) : '');
  // the open paper, and on phones the rest of the wallet under it
  const box = $('#wallet');
  if (!h) { box.innerHTML = emptyBox('لسه مفيش حاجة متسجلة', 'اكتب أول مستند أو موعد، أو ارفع ملف إكسل فيه كل حاجة مرة واحدة', true); lastHero = ''; }
  else if (!m) box.innerHTML = heroCard(h);
  else {
    const all = papers(), list = all.filter(i => !isSnoozed(i)).concat(all.filter(isSnoozed));
    if (!list.some(i => i.id === h.id)) list.unshift(h);
    let cut = list.slice(0, 8); if (!cut.includes(h)) cut = cut.slice(0, 7).concat(h);
    box.innerHTML = cut.map(i => i.id === h.id ? heroCard(i) :
      '<button type="button" class="strip ' + whenCls(i.date) + '" data-top data-id="' + esc(i.id) + '"><b>' + esc(i.name) + '</b><span><b>' + esc(dayNum(daysLeft(i.date))) + '</b> ' + esc(isSnoozed(i) ? 'متأجلة' : dayUnit(daysLeft(i.date))) + '</span></button>').join('') +
      (all.length > cut.length ? '<a class="more" href="#papers">كل الورق (' + ar(all.length) + ')</a>' : '');
  }
  // time board
  $('#board').hidden = m || !papers().length;
  if (!m) $('#lanes').innerHTML = LANES.map(([k, l]) => laneHtml(k, l, papers().filter(i => WHEN[k](daysLeft(i.date))), 'top', 4)).join('');
  // the day
  const doneN = tt.filter(k => k.done).length;
  $('#planTxt').textContent = tt.length ? 'خطة النهارده ' + ar(doneN) + ' من ' + ar(tt.length) : 'خطة النهارده';
  const nextTm = sorted(active().filter(i => i.type === 'appt' && i.date === addDays(todayIso(), 1)))[0];
  $('#appts').innerHTML = (ap.length ? '<ol class="day">' + ap.map(k => '<li class="dl' + (k.done ? ' done' : '') + (next && k.id === next.id ? ' next' : '') + '"><span class="tm">' + esc(k.label) + '</span><i aria-hidden="true"></i><button type="button" data-id="' + esc(k.id) + '" data-edit><b>' + esc(k.title) + '</b><small>' + (k.done ? 'اتعملت' : next && k.id === next.id ? 'الجاي' + (k.note ? '، ' + esc(k.note.slice(0, 60)) : '') : esc(k.note.slice(0, 60))) + '</small></button></li>').join('') + '</ol>'
    : '<p class="muted">مفيش مواعيد النهارده</p>') +
    (nextTm ? '<p class="tomorrow">بكرة ' + (nextTm.time ? timeStr(nextTm.time) + ' ' : '') + esc(nextTm.name) + '</p>' : '') +
    bdays().filter(i => !isSnoozed(i) && daysLeft(i.date) <= 1).map(i => '<div class="bd-day" data-id="' + esc(i.id) + '"><span class="bd-ic">' + svg(TYPES.bday.d) + '</span><button type="button" data-edit><b>' + (i.date === todayIso() ? 'النهارده' : 'بكرة') + ' عيد ميلاد ' + esc(i.name) + '</b>' + (bdAge(i) ? '<small>' + (i.date === todayIso() ? 'كمّل ' : 'هيكمّل ') + ar(bdAge(i)) + ' سنة</small>' : '') + '</button><a class="bd-wa sm" href="' + esc(bdLink(i)) + '" target="_blank" rel="noopener">' + svg(WA_ICO) + '<span>ابعت تهنئة</span></a></div>').join('');
}
const cycleLabel = m => ({ 1: 'شهر', 2: 'شهرين', 3: '٣ شهور', 6: '٦ شهور', 12: 'سنة', 24: 'سنتين' })[m] || (m % 12 === 0 ? ar(m / 12) + ' ' + (m / 12 <= 10 ? 'سنين' : 'سنة') : ar(m) + ' شهور');

/* ---------- render: all papers / appointments ---------- */
function renderList() {
  const appts = current === 'appts', bd = current === 'bdays', q = normName(query);
  $('#listTitle').textContent = appts ? 'المواعيد' : bd ? 'أعياد الميلاد' : 'كل الورق';
  const all = papers(), counts = {}; all.forEach(i => { counts[i.type] = (counts[i.type] || 0) + 1; });
  $('#chips').hidden = !!q;
  // appointments and birthdays share one screen with two tabs; papers filter by kind
  $('#chips').innerHTML = appts || bd
    ? [['#appts', 'المواعيد', 'appt', comingAppts().length], ['#bdays', 'أعياد الميلاد', 'bday', bdays().length]].map(([href, l, k, n]) => '<a class="chip' + (current === href.slice(1) ? ' on' : '') + '" href="' + href + '"' + (current === href.slice(1) ? ' aria-current="page"' : '') + ' style="--c:' + KC[k] + '">' + l + ' <em>' + ar(n) + '</em></a>').join('')
    : [['all', 'الكل'], ['license', 'التراخيص'], ['card', 'الكروت'], ['doc', 'المستندات']]
    .map(([k, l]) => '<button type="button" class="chip' + (filter === k ? ' on' : '') + '" aria-pressed="' + (filter === k) + '" data-filter="' + k + '" style="--c:' + (KC[k] || 'var(--ink)') + '">' + l + ' <em>' + ar(k === 'all' ? all.length : counts[k] || 0) + '</em></button>').join('');
  const box = $('#listBody');
  if (q) {
    const hit = all.concat(comingAppts()).filter(i => normName(i.name + ' ' + (i.notes || '')).includes(q));
    const hitB = bdays().filter(i => normName(i.name + ' ' + (i.notes || '')).includes(q));
    if (hitB.length) { box.className = 'found'; box.innerHTML = hit.map(i => paperCard(i, 'edit')).join('') + hitB.map(bdayRow).join(''); return; }
    box.className = 'found'; box.innerHTML = hit.length ? hit.map(i => paperCard(i, 'edit')).join('') : emptyBox('مفيش نتيجة', 'جرّب كلمة تانية من الاسم أو الملاحظات');
    return;
  }
  box.className = 'lanes';
  if (bd) {
    const list = bdays();
    box.className = 'bdlist';
    box.innerHTML = list.length ? list.map(bdayRow).join('') : emptyBox('لسه مفيش أعياد ميلاد', 'ضيف اسم الشخص وتاريخ ميلاده ورقم موبايله، وهفكّرك في يومه وتبعتله تهنئة على الواتساب بضغطة', true);
    return;
  }
  if (appts) {
    const up = comingAppts(), g = [['week', 'النهارده', d => d === 0], ['week', 'بكرة', d => d === 1], ['week', 'خلال أسبوع', d => d > 1 && d <= 7], ['month', 'بعد كده', d => d > 7]];
    box.innerHTML = up.length ? g.map(([k, l, f]) => laneHtml(k, l, up.filter(i => f(daysLeft(i.date))), 'edit')).join('') : emptyBox('مفيش مواعيد جاية', 'اكتبها زي ما بتقولها: معاد الدكتور بكرة الساعة ٦', true);
    return;
  }
  const list = all.filter(i => filter === 'all' || i.type === filter);
  box.innerHTML = list.length ? LANES.map(([k, l]) => laneHtml(k, l, list.filter(i => WHEN[k](daysLeft(i.date))), 'edit')).join('') : emptyBox('مفيش حاجة هنا', 'ضيف أول واحدة', true);
}
$('#search').addEventListener('input', e => { query = e.target.value; renderList(); });
function bdayRow(i) {
  const d = daysLeft(bdDate(i)), age = bdAge(i);
  const num = d === 0 ? '🎂' : d === 1 ? 'بكرة' : ar(d), un = d === 0 ? 'النهارده' : d === 1 ? '' : unit(d);
  return '<div class="bd' + (d === 0 ? ' now' : d <= 7 ? ' soon' : '') + '" data-id="' + esc(i.id) + '">' +
    '<button type="button" class="bd-main" data-edit><span class="bd-ic">' + svg(TYPES.bday.d) + '</span>' +
    '<span class="bd-tx"><b>' + esc(i.name) + '</b><small>' + bdDay(bdDate(i)) + (age ? ' · ' + (d === 0 ? 'كمّل ' : 'هيكمّل ') + ar(age) + ' سنة' : '') + (i.phone ? '' : ' · مفيش رقم') + '</small></span>' +
    '<span class="bd-n' + (num.length > 3 ? ' long' : '') + '"><b>' + num + '</b><small>' + un + '</small></span></button>' +
    '<a class="bd-wa" href="' + esc(bdLink(i)) + '" target="_blank" rel="noopener" aria-label="ابعت تهنئة لـ ' + esc(i.name) + ' على الواتساب" title="ابعت تهنئة على الواتساب">' + svg(WA_ICO) + '<span>تهنئة</span></a></div>';
}

/* ---------- quick add: read a sentence such as "رخصة المحل ٨ يناير كل سنة". Everything happens on this device. ---------- */
const MON = [['يناير'], ['فبراير'], ['مارس'], ['ابريل'], ['مايو'], ['يونيو', 'يونيه'], ['يوليو', 'يوليه'], ['اغسطس'], ['سبتمبر'], ['اكتوبر'], ['نوفمبر'], ['ديسمبر']];
const WDAY = [['الاحد', 'الحد'], ['الاتنين', 'الاثنين'], ['التلات', 'الثلاثاء', 'التلاتاء'], ['الاربع', 'الاربعاء'], ['الخميس'], ['الجمعه'], ['السبت']];
function parseQuick(text) {
  // words are matched on a normalised copy; the name keeps the person's own spelling
  const words = latin(String(text || '').slice(0, 200)).replace(/[،,]/g, ' ').trim().split(/\s+/).filter(Boolean), n = words.map(normName);
  const used = new Array(words.length).fill(false), r = { name: '', type: '', date: '', time: '', cycle: 0 };
  const use = (a, k) => { for (let j = a; j < a + k; j++) used[j] = true; };
  const t0 = todayIso(), num = w => /^\d{1,4}$/.test(w || '') ? +w : NaN;
  const U = { يوم: 'd', ايام: 'd', اسبوع: 'w', اسابيع: 'w', شهر: 'm', شهور: 'm', اشهر: 'm', سنه: 'y', سنين: 'y', سنوات: 'y' }, TWO = { يومين: [2, 'd'], اسبوعين: [2, 'w'], شهرين: [2, 'm'], سنتين: [2, 'y'] };
  const span = k => TWO[n[k]] ? [...TWO[n[k]], 1] : U[n[k]] ? [1, U[n[k]], 1] : num(n[k]) > 0 && num(n[k]) <= 999 && U[n[k + 1]] ? [num(n[k]), U[n[k + 1]], 2] : null;
  for (let k = 0; k < n.length; k++) {
    if (used[k]) continue;
    const w = n[k];
    if (w === 'كل' && !r.cycle) { const s = span(k + 1); if (s && (s[1] === 'm' || s[1] === 'y')) { r.cycle = Math.min(s[1] === 'y' ? s[0] * 12 : s[0], 600); use(k, s[2] + 1); continue; } }
    if (w === 'سنوي' || w === 'سنويا') { r.cycle = 12; use(k, 1); continue; }
    if (w === 'الساعه' && !r.time) {
      const m = (n[k + 1] || '').match(/^(\d{1,2})(?::(\d{2}))?(ص|م)?$/);
      if (m && +m[1] < 24 && +(m[2] || 0) < 60) {
        let h = +m[1], mi = +(m[2] || 0), len = 2;
        const half = { ونص: 30, وربع: 15, وتلت: 20 }[n[k + len]]; if (half && !mi) { mi = half; len++; }
        let ap = m[3] || ''; const nx = n[k + len];
        if (!ap && /^(ص|صباحا|الصبح)$/.test(nx || '')) { ap = 'ص'; len++; } else if (!ap && /^(م|مساء|بالليل|العصر|الضهر|المغرب)$/.test(nx || '')) { ap = 'م'; len++; }
        if (!ap && h >= 1 && h <= 7) ap = 'م';      // "الساعة ٦" is almost always the evening; the preview shows it
        if (ap === 'م' && h < 12) h += 12; if (ap === 'ص' && h === 12) h = 0;
        r.time = pad(h) + ':' + pad(mi); use(k, len); continue;
      }
    }
    if (r.date) continue;
    const back = () => { if (k && /^(يوم|لحد|بتخلص|بتنتهي|هتخلص|بيخلص|ينتهي|تاريخ|في)$/.test(n[k - 1])) used[k - 1] = true; };
    const mo = MON.findIndex(a => a.includes(n[k + 1]));
    if (num(w) >= 1 && num(w) <= 31 && mo >= 0) {
      const y = /^\d{4}$/.test(n[k + 2] || '') ? +n[k + 2] : 0, ny = +t0.slice(0, 4);
      let v = validYmd(y || ny, mo + 1, num(w)); if (!y && (!v || v < t0)) v = validYmd(ny + 1, mo + 1, num(w)) || v;
      if (v) { r.date = v; back(); use(k, y ? 3 : 2); continue; }
    }
    if (/^\d{1,4}[/.-]\d{1,2}[/.-]\d{1,4}$/.test(w)) { const p = parseDateCell(w); if (p.v) { r.date = p.v; back(); use(k, 1); continue; } }
    if (w === 'بعد' && n[k + 1] === 'بكره') { r.date = addDays(t0, 2); use(k, 2); continue; }
    if (w === 'بعد' || w === 'كمان') { const s = span(k + 1); if (s) { r.date = s[1] === 'd' ? addDays(t0, s[0]) : s[1] === 'w' ? addDays(t0, s[0] * 7) : addMonths(t0, s[1] === 'y' ? s[0] * 12 : s[0]); use(k, s[2] + 1); continue; } }
    if (w === 'بكره') { r.date = addDays(t0, 1); use(k, 1); continue; }
    if (w === 'النهارده' || w === 'انهارده') { r.date = t0; use(k, 1); continue; }
    const wd = WDAY.findIndex(a => a.includes(w));
    if (wd >= 0) { r.date = addDays(t0, ((wd - parse(t0).getDay() + 7) % 7) || 7); back(); use(k, n[k + 1] === 'الجاي' ? 2 : 1); continue; }
  }
  r.name = words.filter((_, k) => !used[k]).join(' ').slice(0, 120);
  const nm = normName(r.name);
  r.type = r.time ? 'appt' : /جواز|باسبور/.test(nm) ? 'card' : /تامين|ضريب|اشتراك|فاتور|ضمان|بطاقه ضريبيه/.test(nm) ? 'doc' : /معاد|كشف|مكالم/.test(nm) ? 'appt' : parseType(r.name, r.cycle ? 'doc' : 'appt');
  if (r.type === 'appt' && !r.time && r.cycle) r.type = 'doc';
  if (r.type === 'appt') r.cycle = 0;
  if (r.time && !r.date) r.date = t0;
  return r;
}
let qkOffs = null;
const quickOffs = r => r.type === 'appt' ? [1] : qkOffs || [...db.settings.offs];
function quickSave(r) {     // returns false when something is missing or the name exists: the full form takes over
  if (!r.name || !r.date) return false;
  if (findSame(r.name)) { openEditor(null, r.type, r); $('#itemForm').requestSubmit(); return true; }
  snapshot();
  const it = { id: uid(), type: r.type, name: r.name, date: r.date, time: r.time, cycle: r.cycle, offs: quickOffs(r), notes: '' };
  db.items.push(it); top0 = it.type === 'appt' ? top0 : it.id; save(); render();
  toast('اتضاف «' + it.name + '» ' + (it.type === 'appt' ? fmtDayMonth(it.date) + (it.time ? ' ' + timeStr(it.time) : '') : 'لحد ' + fmtDate(it.date)), 'تراجع', undo);
  askNotifSoft(); return true;
}
const quickDlg = $('#quickDlg');
function openQuick(text) {
  qkOffs = null; $('#qkText').value = text || ''; renderQuick();
  $('#fabPanel').hidden = true; $('#fab').setAttribute('aria-expanded', 'false');
  if (!quickDlg.open) quickDlg.showModal(); setTimeout(() => $('#qkText').focus(), 50);
}
function renderQuick() {
  const r = parseQuick($('#qkText').value), appt = r.type === 'appt', d = r.date ? daysLeft(r.date) : 0;
  $('#qkCard').className = 'qk-card ' + (r.date ? whenCls(r.date) : 't-month');
  $('#qkCard').innerHTML = '<div class="qk-top"><div><span>' + TYPES[r.type].label + '</span><h3>' + (esc(r.name) || 'الاسم') + '</h3></div><div class="hero-n' + (r.date && d === 0 ? ' long' : '') + '"><b>' + (r.date ? dayNum(d) : '؟') + '</b><span>' + (r.date ? dayUnit(d) : 'ناقص التاريخ') + '</span></div></div>' +
    '<dl><div><dt>' + (appt ? 'الموعد' : 'بتخلص') + '</dt><dd>' + (r.date ? fmtDate(r.date) : 'زوّد يوم وشهر') + '</dd></div><div><dt>' + (appt ? 'الساعة' : 'بتتجدد') + '</dt><dd>' + (appt ? (r.time ? timeStr(r.time) : 'طول اليوم') : r.cycle ? 'كل ' + cycleLabel(r.cycle) : 'مرة واحدة') + '</dd></div></dl>';
  const on = quickOffs(r);
  $('#qkOffsWrap').hidden = appt;
  $('#qkOffs').innerHTML = [[30, 'شهر'], [14, 'أسبوعين'], [7, 'أسبوع'], [1, 'يوم']].map(([o, l]) => '<button type="button" class="off' + (on.includes(o) ? ' on' : '') + '" aria-pressed="' + on.includes(o) + '" data-qoff="' + o + '">' + l + '</button>').join('');
}
$('#qkText').addEventListener('input', renderQuick);
$('#qkOffs').addEventListener('click', e => { const b = e.target.closest('[data-qoff]'); if (!b) return; const o = +b.dataset.qoff, on = quickOffs(parseQuick($('#qkText').value)); qkOffs = on.includes(o) ? on.filter(x => x !== o) : [...on, o].sort((a, c) => c - a); renderQuick(); });
$('#quickForm').addEventListener('click', e => { const b = e.target.closest('[data-try]'); if (b) { $('#qkText').value = b.textContent; renderQuick(); } });
$('#quickForm').addEventListener('submit', e => {
  e.preventDefault(); const r = parseQuick($('#qkText').value);
  if (!r.name || !r.date) { toast(!r.name ? 'اكتب الاسم' : 'اكتب التاريخ، مثلاً ٨ يناير'); $('#qkText').focus(); return; }
  quickDlg.close(); quickSave(r);
});
const quickFull = photo => { const r = parseQuick($('#qkText').value), off = quickOffs(r); quickDlg.close(); openEditor(null, r.type, { ...r, offs: off }); if (photo) $('#fPhoto').click(); };
$('#qkFull').addEventListener('click', () => quickFull(false));
$('#qkPhoto').addEventListener('click', () => quickFull(true));
/* the same thing from the bar on the home screen */
const barHint = () => { const v = $('#barText').value, r = parseQuick(v), el = $('#barHint'); el.hidden = !v.trim(); if (el.hidden) return;
  el.textContent = TYPES[r.type].label + ': ' + (r.name || 'اكتب الاسم') + '، ' + (r.date ? fmtDate(r.date) : 'ناقص التاريخ') + (r.time ? '، ' + timeStr(r.time) : '') + (r.type === 'appt' ? '' : r.cycle ? '، بتتجدد كل ' + cycleLabel(r.cycle) : '، مرة واحدة'); };
$('#barText').addEventListener('input', barHint);
$('#barForm').addEventListener('submit', e => { e.preventDefault(); const v = $('#barText').value; qkOffs = null; if (!quickSave(parseQuick(v))) openQuick(v); $('#barText').value = ''; barHint(); });

/* ---------- FAB + attention ---------- */
function renderFab() {
  const att = attention();
  const b = $('#fabBadge'); b.hidden = !att.length; b.textContent = ar(att.length);
  document.title = (att.length ? '(' + ar(att.length) + ') ' : '') + 'فكّرني';
  if (navigator.setAppBadge) (att.length ? navigator.setAppBadge(att.length) : navigator.clearAppBadge()).catch(() => {});
  $('#fabTime').textContent = 'النهارده ' + timeStr(pad(new Date().getHours()) + ':' + pad(new Date().getMinutes()));
  $('#fabList').innerHTML = att.length ? att.slice(0, 6).map(attRow).join('') : '<p class="muted" style="margin:6px 4px">مفيش حاجة مستعجلة، كله تمام</p>';
  renderPip();
}
const attRow = i => '<button type="button" class="att" style="--c:' + colorOf(i) + '" data-id="' + esc(i.id) + '" data-edit><span class="dot"></span><span class="tx"><b>' + esc(i.name) + '</b><small>' + (i.type === 'appt' ? fmtDayMonth(i.date) : fmtDayMonth(i.date)) + '</small></span><span class="lf">' + esc(leftText(i)) + '</span></button>';
const toggleFab = open => { $('#fabPanel').hidden = !open; $('#fab').setAttribute('aria-expanded', open); const b = $('[data-bell]'); if (b) b.setAttribute('aria-expanded', open); };
$('#fab').addEventListener('click', () => toggleFab($('#fabPanel').hidden));

/* Floating window above all apps (Document Picture-in-Picture, Chrome/Edge desktop) */
let pip = null;
async function popFloat() {
  if (!('documentPictureInPicture' in window)) { toast('المتصفح ده مش بيدعم الزرار العائم برّه البرنامج. جرّب Chrome أو Edge على الكمبيوتر'); return; }
  try {
    pip = await documentPictureInPicture.requestWindow({ width: 340, height: 420 });
    $$('link[rel=stylesheet],style').forEach(n => pip.document.head.appendChild(n.cloneNode(true)));
    pip.document.documentElement.lang = 'ar'; pip.document.documentElement.dir = 'rtl';
    pip.document.documentElement.dataset.theme = document.documentElement.dataset.theme;
    pip.document.body.style.cssText = 'margin:0;padding:12px;background:var(--card)';
    pip.document.body.addEventListener('click', e => {
      const b = e.target.closest('[data-id]'); if (b) { window.focus(); openEditor(b.dataset.id); }
      if (e.target.closest('[data-open]')) window.focus();
    });
    pip.addEventListener('pagehide', () => { pip = null; });
    renderPip();
  } catch (e) { toast('مقدرناش نطلّع الزرار العائم'); }
}
function renderPip() {
  if (!pip) return;
  const att = attention();
  pip.document.body.innerHTML = '<div class="row-between" style="margin-bottom:6px"><b class="display" style="font-size:17px">فكّرني · ' + (att.length ? ar(att.length) + ' محتاجين انتباهك' : 'كله تمام') + '</b></div>' +
    (att.length ? att.slice(0, 8).map(attRow).join('') : '<p class="muted">مفيش حاجة مستعجلة</p>') +
    '<button type="button" class="btn primary" data-open style="width:100%;margin-top:8px">افتح البرنامج</button>';
}

/* ---------- editor ---------- */
const ed = $('#editor');
let edItem = null, edPhoto = undefined;
function openEditor(id, preset, pre) {
  const it = id ? db.items.find(i => i.id === id) : null;
  edItem = it ? { ...it, offs: [...(it.offs || [])] } : { id: uid(), type: preset || 'license', name: '', date: '', time: '', cycle: preset === 'bday' ? 0 : 12, offs: preset === 'bday' ? [1] : [...db.settings.offs], notes: '' };
  if (!it && pre) Object.assign(edItem, { name: pre.name, date: pre.date, time: pre.time, cycle: pre.cycle, offs: pre.offs || (pre.type === 'appt' ? [1] : edItem.offs) });
  edPhoto = undefined;
  $('#editorTitle').textContent = it ? 'تعديل' : 'إضافة جديدة';
  $('#fName').value = edItem.name; $('#fDate').value = edItem.type === 'bday' ? edItem.born || edItem.date : edItem.date; $('#fTime').value = edItem.time || ''; $('#fPhone').value = edItem.phone || '';
  $$('#fCycle [data-extra]').forEach(o => o.remove());
  if (edItem.cycle && !$('#fCycle option[value="' + (+edItem.cycle) + '"]')) { const o = new Option(cycleLabel(+edItem.cycle), String(+edItem.cycle)); o.dataset.extra = '1'; $('#fCycle').add(o); }
  $('#fCycle').value = String(edItem.cycle || 0); $('#fNotes').value = edItem.notes || '';
  $('#fDelete').hidden = !it; $('#fDup').hidden = true; edDupOk = false;
  $('#fPhotoPrev').hidden = true; $('#fPhotoDel').hidden = true; $('#fPhotoTxt').textContent = 'صوّر أو ارفع صورة';
  if (it && it.photo) idb.get(it.id).then(b => { if (b) showPhoto(b); });
  edType(edItem.type, true);
  if (!ed.open) ed.showModal();
  $('#fabPanel').hidden = true; $('#fab').setAttribute('aria-expanded', 'false');
  setTimeout(() => $('#fName').focus(), 50);
}
function edType(t, keepOffs) {
  edItem.type = t;
  $('#fType').innerHTML = Object.entries({ appt: 'موعد', doc: 'مستند', card: 'كارت', license: 'رخصة', bday: 'عيد ميلاد' })
    .map(([k, l]) => '<button type="button" role="radio" aria-checked="' + (k === t) + '" class="' + (k === t ? 'on' : '') + '" data-type="' + k + '">' + l + '</button>').join('');
  const appt = t === 'appt', bd = t === 'bday';
  $('#fTimeWrap').hidden = !appt; $('#fCycleWrap').hidden = appt || bd;
  $('#fPhoneWrap').hidden = !bd; $('#fPhotoWrap').hidden = bd;
  $('#fDateLabel').textContent = appt ? 'التاريخ' : bd ? 'تاريخ الميلاد' : 'تاريخ الانتهاء';
  $('#fName').placeholder = bd ? 'مثلاً: سارة أحمد' : appt ? 'مثلاً: معاد الدكتور' : 'مثلاً: رخصة المحل التجاري';
  if (!keepOffs) edItem.offs = appt || bd ? [1] : [...db.settings.offs];
  edOffs(); edLeft();
}
const OFFS = [90, 60, 30, 14, 7, 3, 1];
function edOffs() {
  $('#fOffs').innerHTML = OFFS.map(o => '<button type="button" class="off ' + (edItem.offs.includes(o) ? 'on' : '') + '" data-off="' + o + '" aria-pressed="' + edItem.offs.includes(o) + '">' + (edItem.offs.includes(o) ? '✓ ' : '') + (o === 1 ? 'يوم' : o === 7 ? 'أسبوع' : o === 30 ? 'شهر' : o === 60 ? 'شهرين' : o === 90 ? '٣ شهور' : ar(o) + ' ' + unit(o)) + '</button>').join('');
}
function edLeft() {
  const v = $('#fDate').value, el = $('#fLeft');
  if (!v) { el.textContent = ''; return; }
  const fake = edItem.type === 'bday' ? { type: 'bday', born: v, date: nextBday(v) } : { type: edItem.type, date: v };
  el.style.color = colorOf(fake);
  el.textContent = edItem.type === 'appt' ? fmtDayMonth(v) : edItem.type === 'bday' ? 'عيد ميلاده الجاي ' + fmtDayMonth(fake.date) + ' · ' + leftText(fake) + (bdAge(fake) ? ' · هيكمّل ' + ar(bdAge(fake)) + ' سنة' : '') : leftText(fake);
}
$('#fType').addEventListener('click', e => { const b = e.target.closest('[data-type]'); if (b) edType(b.dataset.type); });
$('#fOffs').addEventListener('click', e => {
  const b = e.target.closest('[data-off]'); if (!b) return; const o = +b.dataset.off;
  edItem.offs = edItem.offs.includes(o) ? edItem.offs.filter(x => x !== o) : [...edItem.offs, o].sort((a, b2) => b2 - a);
  edOffs();
});
$('#fDate').addEventListener('input', edLeft);
function showPhoto(blob) {
  const im = $('#fPhotoPrev'); if (im.src.startsWith('blob:')) URL.revokeObjectURL(im.src);
  im.src = URL.createObjectURL(blob); im.hidden = false; $('#fPhotoDel').hidden = false; $('#fPhotoTxt').textContent = 'غيّر الصورة';
}
$('#fPhoto').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { edPhoto = await shrink(f); showPhoto(edPhoto); } catch (err) { toast('مقدرناش نقرا الصورة دي'); }
});
$('#fPhotoDel').addEventListener('click', () => { edPhoto = null; $('#fPhotoPrev').hidden = true; $('#fPhotoDel').hidden = true; $('#fPhotoTxt').textContent = 'صوّر أو ارفع صورة'; });
$('#fPhotoPrev').addEventListener('click', () => { const s = $('#fPhotoPrev').src; if (s) window.open(s, '_blank'); });
function shrink(file) {
  return new Promise((res, rej) => {
    const img = new Image(); img.onload = () => {
      const k = Math.min(1, 1280 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src);
      const tryQ = q => c.toBlob(b => !b ? rej() : (b.size > 640000 && q > .35 ? tryQ(q - .12) : res(b)), 'image/jpeg', q);
      tryQ(.78);
    }; img.onerror = rej; img.src = URL.createObjectURL(file);
  });
}
let edDupOk = false;
$('#fName').addEventListener('input', () => { $('#fDup').hidden = true; edDupOk = false; });
$('#fDup').addEventListener('click', e => {
  const b = e.target.closest('[data-dup]'); if (!b) return;
  const same = findSame($('#fName').value, edItem.id);
  if (b.dataset.dup === 'open') { if (same) openEditor(same.id); return; }
  if (b.dataset.dup === 'new' || !same) { edDupOk = true; $('#itemForm').requestSubmit(); return; }
  const date = $('#fDate').value; if (!date) { toast('اكتب التاريخ الجديد الأول'); $('#fDate').focus(); return; }
  snapshot(); if (same.type === 'bday') { same.born = date; same.date = nextBday(date); } else same.date = date; if (edItem.type === 'appt' && $('#fTime').value) same.time = $('#fTime').value; delete same.snooze;
  save(); ed.close(); render(); toast('اتحدّث ميعاد «' + same.name + '»', 'تراجع', undo);
});
$('#itemForm').addEventListener('submit', async e => {
  e.preventDefault();
  const name = $('#fName').value.trim(), date = $('#fDate').value;
  if (!name || !date) { toast('اكتب الاسم والتاريخ'); return; }
  const isNew = !db.items.some(i => i.id === edItem.id), same = isNew && !edDupOk ? findSame(name, edItem.id) : null;
  if (same) {
    $('#fDupTx').innerHTML = '«' + esc(same.name) + '» موجود قبل كده · ' + (same.type === 'appt' ? 'ميعاده ' : 'ينتهي ') + fmtDate(same.date);
    $('#fDup').hidden = false; $('#fDup').scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }); return;
  }
  snapshot();
  const it = { ...edItem, name, date, notes: $('#fNotes').value.trim(), time: edItem.type === 'appt' ? $('#fTime').value : '', cycle: edItem.type === 'appt' ? 0 : +$('#fCycle').value };
  if (it.type === 'bday') { it.born = date; it.date = nextBday(date); it.cycle = 0; it.phone = $('#fPhone').value.trim().slice(0, 30); }
  else { delete it.born; delete it.phone; }
  try {
    if (edPhoto) { await idb.set(it.id, edPhoto); it.photo = true; }
    if (edPhoto === null) { await idb.del(it.id); it.photo = false; }
  } catch (err) { toast('الصورة كبيرة أو النت فاصل، اتحفظ من غير صورة'); }
  const idx = db.items.findIndex(i => i.id === it.id);
  if (idx >= 0) db.items[idx] = it; else db.items.push(it);
  delete it.snooze;
  save(); ed.close(); render(); toast(idx >= 0 ? 'اتعدّل' : 'اتضاف وهيفكّرك في ميعاده', 'تراجع', undo);
  askNotifSoft();
});
$('#fDelete').addEventListener('click', () => {
  snapshot(); db.items = db.items.filter(i => i.id !== edItem.id); save(); if (edItem.photo) { const pid = edItem.id; setTimeout(() => { if (!db.items.some(i => i.id === pid)) idb.del(pid); }, 9000); } ed.close(); render(); toast('اتمسح', 'تراجع', undo);
});

/* ---------- actions ---------- */
function markDone(id) {
  const it = db.items.find(i => i.id === id); if (!it) return;
  if (it.type !== 'appt' && it.cycle) { openRenew(it); return; }   // let them confirm or type the new expiry date
  snapshot(); it.archived = true; toast('تمام، خلصت', 'تراجع', undo);
  save(); render();
}
/* Renew dialog: suggests the next date from the renewal cycle, and the person can change it */
let rnItem = null;
const isYmd = v => /^\d{4}-\d{2}-\d{2}$/.test(v);
const nextDate = (from, months) => { let nd = addMonths(from, months); while (nd < todayIso()) nd = addMonths(nd, months); return nd; };
function openRenew(it) {
  rnItem = it;
  $('#rnWhat').textContent = it.name + ' · كان بينتهي ' + fmtDate(it.date);
  $('#rnDate').value = nextDate(it.date, it.cycle);
  $('#rnDate').min = addDays(todayIso(), 1);
  $('#rnQuick').innerHTML = [[it.cycle, 'كل ' + cycleLabel(it.cycle) + ' (المعتاد)'], ...[6, 12, 36, 60].filter(m => m !== it.cycle).map(m => [m, '+ ' + cycleLabel(m)])]
    .map(([m, l]) => '<button type="button" class="off" data-m="' + m + '">' + l + '</button>').join('');
  $('#rnCycle').checked = false; rnLeft();
  const dlg = $('#renewDlg'); if (!dlg.open) dlg.showModal();
}
function rnLeft() {
  const v = $('#rnDate').value, ok = isYmd(v), d = ok ? daysLeft(v) : 0;
  $('#rnLeft').textContent = !ok ? 'اكتب التاريخ الجديد' : d <= 0 ? 'التاريخ ده عدّى، اختار تاريخ جاي' : 'هيفكّرك قبل ' + fmtDate(v) + ' · باقي ' + nWithUnit(d);
  $('#rnLeft').style.color = ok && d > 0 ? '' : 'var(--red)';
  // offer to remember a new cycle when the new date does not follow the usual one
  const months = ok ? Math.round((parse(v) - parse(rnItem.date)) / (864e5 * 30.44)) : 0;
  const box = $('#rnCycle').closest('label');
  const nice = [1, 2, 3, 6].includes(months) || (months > 0 && months % 12 === 0);
  box.hidden = !(ok && d > 0 && nice && months !== rnItem.cycle && v !== nextDate(rnItem.date, rnItem.cycle));
  $('#rnCycleTxt').textContent = 'خلّي التجديد بعد كده كل ' + cycleLabel(months || 1);
  $('#rnCycle').dataset.m = months;
  $$('#rnQuick .off').forEach(b => b.classList.toggle('on', ok && v === nextDate(rnItem.date, +b.dataset.m)));
}
$('#rnDate').addEventListener('input', rnLeft);
$('#rnQuick').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; $('#rnDate').value = nextDate(rnItem.date, +b.dataset.m); rnLeft(); });
$('#renewForm').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('#rnDate').value, it = rnItem;
  if (!it || !isYmd(v) || daysLeft(v) <= 0) { rnLeft(); return; }
  snapshot();
  top0 = '';
  (it.history ||= []).push({ renewed: todayIso(), from: it.date });
  it.date = v; delete it.snooze;
  if ($('#rnCycle').checked && !$('#rnCycle').closest('label').hidden) it.cycle = +$('#rnCycle').dataset.m;
  $('#renewDlg').close(); save(); render();
  toast('اتجدد لحد ' + fmtDate(v), 'تراجع', undo);
});
$('#rnStop').addEventListener('click', () => {
  const it = rnItem; if (!it) return;
  snapshot(); it.archived = true; $('#renewDlg').close(); save(); render(); toast('شيلناه من القايمة', 'تراجع', undo);
});
function snooze(id) {
  const it = db.items.find(i => i.id === id); if (!it) return;
  top0 = ''; snapshot(); it.snooze = addDays(todayIso(), 1); save(); render(); toast('هفكّرك بيها بكرة', 'تراجع', undo);
}
document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('[data-add]')) { if (current === 'bdays') openEditor(null, 'bday'); else openQuick(''); return; }
  if (t.closest('[data-bell]')) { toggleFab($('#fabPanel').hidden); return; }
  if (!t.closest('.fab-wrap') && !$('#fabPanel').hidden) toggleFab(false);
  if (t.closest('[data-close]')) { t.closest('dialog').close(); return; }
  const f = t.closest('[data-filter]'); if (f) { filter = f.dataset.filter; render(); const b = $('#chips .on'); if (b) b.focus(); return; }
  const host = t.closest('[data-id]'); if (!host) return;
  if (t.closest('[data-done]')) markDone(host.dataset.id);
  else if (t.closest('[data-snooze]')) snooze(host.dataset.id);
  else if (t.closest('[data-top]')) { top0 = host.dataset.id; renderHome(); const n = $('.hero .done'); if (n) { n.focus({ preventScroll: true }); $('.hero').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); } }
  else if (t.closest('[data-edit]')) openEditor(host.dataset.id);
});
$('#planBtn').addEventListener('click', openToday);
$('#findBtn').addEventListener('click', () => { location.hash = '#papers'; setTimeout(() => $('#search').focus(), 60); });

/* ---------- today / morning screen ---------- */
function todayTasks() {
  const t = todayIso(), done = db.doneDays[t] || {}, offs = new Set(db.settings.offs);
  const out = [];
  for (const i of active()) {
    if (isSnoozed(i)) continue;
    if (i.type === 'appt') { if (i.date === t) out.push({ id: i.id, time: i.time, label: i.time ? timeStr(i.time) : 'طول اليوم', title: i.name, note: i.notes || '', kind: 'appt' }); continue; }
    if (i.type === 'bday') { if (i.date === t) out.push({ id: i.id, label: '🎂 عيد ميلاد', title: 'ابعت تهنئة لـ ' + i.name, note: bdAge(i) ? 'كمّل ' + ar(bdAge(i)) + ' سنة' : 'عيد ميلاده النهارده', kind: 'bday' }); continue; }
    const d = daysLeft(i.date);
    if (d < 0) out.push({ id: i.id, label: 'متأخر', title: 'تجديد ' + i.name, note: 'خلص ' + fmtDate(i.date) + (i.notes ? ' · ' + i.notes : ''), kind: 'late' });
    else if (d <= 7 || (i.offs || []).includes(d) || offs.has(d)) out.push({ id: i.id, label: 'طول اليوم', title: i.name + (d === 0 ? ': آخر يوم النهارده' : ': باقي ' + nWithUnit(d)), note: i.notes || 'ابدأ جهّز ورق التجديد', kind: d <= 7 ? 'due' : 'soon' });
  }
  const rank = { late: 0, appt: 1, bday: 1, due: 2, soon: 3 };
  out.sort((a, b) => rank[a.kind] - rank[b.kind] || (a.time || '').localeCompare(b.time || ''));
  out.forEach(k => { k.done = !!done[k.id]; });
  return out;
}
function openToday() {
  renderToday();
  const dlg = $('#todayDlg'); if (!dlg.open) dlg.showModal();
}
function renderToday() {
  const tasks = todayTasks(), now = new Date();
  $('#tdDate').textContent = now.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
  const n = tasks.length;
  $('#tdHead').textContent = (now.getHours() < 12 ? 'صباح الخير' : 'مساء الخير') + '، ' + (n === 0 ? 'النهارده فاضي' : 'النهارده عندك ' + (n === 1 ? 'حاجة واحدة' : n === 2 ? 'حاجتين' : ar(n) + (n <= 10 ? ' حاجات' : ' حاجة')));
  const doneN = tasks.filter(k => k.done).length;
  $('#tdCount').textContent = n ? ar(doneN) + ' من ' + ar(n) : '٠';
  const late = tasks.filter(k => k.kind === 'late');
  $('#tdLate').innerHTML = late.length ? '<div class="late-box">' + (late.length === 1 ? esc(late[0].title.replace('تجديد ', '')) + ' متأخر، حطّيناه في أول القايمة' : ar(late.length) + ' حاجات متأخرة، حطّيناهم في أول القايمة') + '</div>' : '';
  $('#tdLeadTxt').textContent = 'هيوصلك تنبيه قبل كل موعد بـ ' + ar(db.settings.lead) + ' دقيقة';
  const nowMs = Date.now();
  const nextId = (tasks.find(k => k.kind === 'appt' && !k.done && k.time && apptTime(db.items.find(i => i.id === k.id)) > nowMs) || {}).id;
  $('#tdTasks').innerHTML = n ? tasks.map(k => {
    const col = k.kind === 'late' || k.kind === 'due' ? 'var(--red)' : k.kind === 'soon' ? 'var(--amber)' : k.id === nextId ? 'var(--accent)' : 'var(--ink)';
    return '<label class="task ' + (k.done ? 'done ' : '') + (k.id === nextId ? 'next' : '') + '"><span class="t" style="color:' + (k.done ? 'var(--sub)' : col) + '">' + esc(k.label) + '</span><input type="checkbox" data-task="' + esc(k.id) + '" ' + (k.done ? 'checked' : '') + '><span><span class="ti">' + esc(k.title) + '</span><br><small' + (k.id === nextId ? ' style="color:var(--accent)"' : '') + '>' + esc(k.id === nextId ? 'الجاي · ' + (k.note || '') : k.note) + '</small></span></label>';
  }).join('') : '<p class="muted">مفيش مواعيد ولا تجديدات النهارده. يوم هادي!</p>';
  tasks.filter(k => k.kind === 'bday').forEach(k => {   // the greeting button next to today's birthdays
    const it = db.items.find(i => i.id === k.id), box = $('#tdTasks [data-task="' + k.id + '"]');
    if (!it || !box) return;
    const a = document.createElement('a'); a.className = 'bd-wa sm'; a.href = bdLink(it); a.target = '_blank'; a.rel = 'noopener';
    a.innerHTML = svg(WA_ICO) + '<span>تهنئة</span>'; a.addEventListener('click', () => { box.checked = true; box.dispatchEvent(new Event('change', { bubbles: true })); });
    box.closest('label').appendChild(a);
  });
  $('#tdDaily').checked = db.settings.dailyScreen;
  $('#tdDailyTxt').textContent = 'اعرض الشاشة دي كل يوم الساعة ' + timeStr(db.settings.morning);
  // day arc 8am -> 8pm, right to left
  const cx = 157, cy = 172, r = 145;
  const pt = h => { const a = Math.PI * Math.min(Math.max(h - 8, 0), 12) / 12; return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; };
  const arc = h => { const p = pt(h); return 'M ' + (cx + r) + ' ' + cy + ' A ' + r + ' ' + r + ' 0 0 0 ' + p[0].toFixed(1) + ' ' + p[1].toFixed(1); };
  const hNow = now.getHours() + now.getMinutes() / 60;
  let s = '<path d="' + arc(20) + '" stroke="var(--line)" stroke-width="6"/>';
  if (hNow > 8) s += '<path d="' + arc(hNow) + '" stroke="var(--accent)" stroke-width="6"/>';
  tasks.filter(k => k.kind === 'appt' && k.time).forEach(k => {
    const [h, m] = k.time.split(':').map(Number), p = pt(h + m / 60), past = h + m / 60 < hNow || k.done;
    s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="9" fill="' + (past ? 'var(--accent)' : 'var(--card)') + '" stroke="' + (past ? 'var(--accent)' : 'var(--sub)') + '" stroke-width="3"/>';
  });
  const sp = pt(hNow);
  s += '<circle cx="' + sp[0].toFixed(1) + '" cy="' + sp[1].toFixed(1) + '" r="16" fill="color-mix(in srgb,var(--amber) 30%,transparent)" stroke="none"/><circle cx="' + sp[0].toFixed(1) + '" cy="' + sp[1].toFixed(1) + '" r="9" fill="var(--amber)" stroke="none"/>';
  $('#tdArc').innerHTML = s;
}
$('#tdTasks').addEventListener('change', e => {
  const id = e.target.dataset.task; if (!id) return;
  const t = todayIso(); (db.doneDays[t] ||= {})[id] = e.target.checked; save(); renderToday(); renderNav(); if (current === "home") renderHome();
});
$('#tdDaily').addEventListener('change', e => { db.settings.dailyScreen = e.target.checked; save(); });
$('#tdLater').addEventListener('click', () => { db.morningSnooze = Date.now() + 2 * 3600e3; db.lastMorning = ''; save(); $('#todayDlg').close(); toast('هفتحلك الشاشة دي تاني بعد ساعتين'); });
function maybeMorning() {
  const s = db.settings, now = new Date(), t = todayIso();
  const [h, m] = s.morning.split(':').map(Number);
  const due = now.getHours() * 60 + now.getMinutes() >= h * 60 + m;
  if (db.morningSnooze && Date.now() >= db.morningSnooze) { db.morningSnooze = 0; save(); openToday(); return; }
  if (!s.dailyScreen || db.lastMorning === t || !due || db.morningSnooze) return;
  db.lastMorning = t; save();
  if (!db.items.length) return;
  openToday();
  const n = todayTasks().length;
  if (document.hidden) notify('morning:' + t, 'صباح الخير، خطة النهارده جاهزة', n ? 'عندك ' + ar(n) + ' حاجات النهارده. اضغط تشوفهم.' : 'النهارده فاضي، مفيش حاجة مستعجلة.', {});
}

/* ---------- notifications ---------- */
let swReg = null;
async function notify(key, title, body, opt) {
  $('#fab').classList.remove('ping'); void $('#fab').offsetWidth; $('#fab').classList.add('ping');
  if (!('Notification' in window) || Notification.permission !== 'granted') { toast(title); return; }
  // this device gets reminders from the server (even with the app closed): don't show them twice
  if (pushOn && !/^test:/.test(key)) { if (!document.hidden) toast(title); return; }
  const o = { body, tag: key, dir: 'rtl', lang: 'ar', icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', data: { id: opt.id || null }, requireInteraction: !!opt.urgent };
  try {
    if (swReg) await swReg.showNotification(title, { ...o, actions: opt.bday ? [{ action: 'wish', title: 'ابعت تهنئة 🎉' }] : opt.id ? [{ action: 'done', title: opt.appt ? 'تمام' : 'اتجددت' }, { action: 'snooze', title: 'فكّرني بكرة' }] : [] });
    else new Notification(title, o);
  } catch (e) { try { new Notification(title, o); } catch (e2) { toast(title); } }
}
function tick() {
  const now = Date.now(), s = db.settings, t = todayIso();
  const [ah, am] = s.alertTime.split(':').map(Number);
  const at = d => { const x = parse(d); x.setHours(ah, am, 0, 0); return x.getTime(); };
  const fire = (key, when, window, title, body, opt) => {
    if (db.fired[key] || now < when || now > when + window) return;
    db.fired[key] = now; notify(key, title, body, opt);
  };
  if (rollBdays()) save();
  for (const i of active()) {
    if (isSnoozed(i)) continue;
    if (i.type === 'bday') {
      for (const o of [...new Set([...(i.offs || []), 0])]) fire(i.id + ':' + i.date + ':o' + o, at(addDays(i.date, -o)), 18 * 3600e3,
        o === 0 ? '🎂 النهارده عيد ميلاد ' + i.name : (o === 1 ? 'بكرة' : 'بعد ' + nWithUnit(o)) + ' عيد ميلاد ' + i.name,
        o === 0 ? 'ابعتله تهنئة على الواتساب بضغطة' : fmtDayMonth(i.date), { id: i.id, bday: true, urgent: o === 0 });
      continue;
    }
    if (i.type === 'appt') {
      if (i.time) {
        const tt = apptTime(i);
        fire(i.id + ':' + i.date + ':' + i.time + ':lead', tt - s.lead * 60e3, s.lead * 60e3 + 30 * 60e3,
          i.name + ' الساعة ' + timeStr(i.time), (tt - now > 60e3 ? 'كمان ' + ar(Math.max(1, Math.round((tt - now) / 60e3))) + ' دقيقة' : 'دلوقتي') + (i.notes ? ' · ' + i.notes : ''), { id: i.id, appt: true, urgent: true });
      }
      for (const o of i.offs || []) fire(i.id + ':' + i.date + ':o' + o, at(addDays(i.date, -o)), 18 * 3600e3,
        'فكّرني: ' + i.name + (o === 1 ? ' بكرة' : ' بعد ' + nWithUnit(o)), fmtDayMonth(i.date) + (i.time ? ' الساعة ' + timeStr(i.time) : ''), { id: i.id, appt: true });
      continue;
    }
    const d = daysLeft(i.date);
    if (d < 0) { fire(i.id + ':' + i.date + ':late:' + t, at(t), 18 * 3600e3, i.name + ' متأخر ' + nWithUnit(-d), 'خلص ' + fmtDate(i.date) + '. جدّده في أقرب وقت.', { id: i.id, urgent: true }); continue; }
    for (const o of [...(i.offs || []), 0]) fire(i.id + ':' + i.date + ':o' + o, at(addDays(i.date, -o)), 18 * 3600e3,
      i.name + (o === 0 ? ': آخر يوم النهارده' : ' هيخلص بعد ' + nWithUnit(o)), 'آخر يوم ' + fmtDayMonth(i.date) + '.' + (i.notes ? ' ' + i.notes : ''), { id: i.id, urgent: o <= 7 });
  }
  // prune old fired keys (60 days)
  for (const k in db.fired) if (now - db.fired[k] > 60 * 864e5) delete db.fired[k];
  for (const k in db.doneDays) if (k < addDays(t, -30)) delete db.doneDays[k];
  save();
  maybeMorning();
  renderFab();
}
function notifUi() {
  const ok = 'Notification' in window && Notification.permission === 'granted';
  $('#notifCard').hidden = ok;      // on the home screen only until reminders are switched on
  $('#notifSwitch').classList.toggle('on', ok);
  $('#notifState').textContent = !('Notification' in window) ? (isIOS && !standalone() ? 'على الآيفون: ثبّت البرنامج على الشاشة الرئيسية الأول' : 'المتصفح ده مش بيدعمها')
    : ok ? (pushOn ? 'شغّالة حتى والبرنامج مقفول · ملخص الصبح ' : isIOS && !standalone() && window.FAKKARNI_VAPID ? 'شغّالة والبرنامج مفتوح بس. ثبّته على الشاشة الرئيسية علشان توصلك وهو مقفول · ' : 'شغّالة · ملخص الصبح ') + timeStr(db.settings.morning)
    : Notification.permission === 'denied' ? 'مقفولة من إعدادات المتصفح' : 'دوس عشان تفعّلها';
}

/* ---------- reminders while the app is closed (push from the server) ---------- */
// This device registers with Firebase Cloud Messaging (users/{uid}/devices), and the app keeps pushq/{uid}:
// the coming weeks' reminders with their exact times. A Cloudflare Worker checks every minute and pushes what is due.
let pushOn = false, pushToken = '', pushQT = 0;
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
const devId = async t => { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].slice(0, 16).map(x => x.toString(16).padStart(2, '0')).join(''); };
async function pushSetup() {
  try {
    if (!me || !userRef || !window.FAKKARNI_VAPID || !window.firebase || !firebase.messaging) return;
    if (!('Notification' in window) || Notification.permission !== 'granted' || !('serviceWorker' in navigator)) return;
    if (!(await firebase.messaging.isSupported())) return;
    const reg = await navigator.serviceWorker.ready;
    const token = await firebase.messaging().getToken({ vapidKey: window.FAKKARNI_VAPID, serviceWorkerRegistration: reg });
    if (!token || !me) return;
    const k = 'fakkarni.push.' + me.uid; let prev = {}; try { prev = JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { /* ignore */ }
    if (prev.t !== token || Date.now() - (prev.at || 0) > 7 * 864e5) {
      await userRef.collection('devices').doc(await devId(token)).set({ token, tz: (Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Cairo').slice(0, 59), ua: navigator.userAgent.slice(0, 200), at: Date.now() });
      localStorage.setItem(k, JSON.stringify({ t: token, at: Date.now() }));
    }
    pushToken = token; pushOn = true; notifUi(); pushQueueNow();
  } catch (e) { console.warn('push', e); }
}
async function pushForget() { // on sign-out this device stops getting this person's reminders
  try { if (pushToken && userRef) await userRef.collection('devices').doc(await devId(pushToken)).delete(); if (me) localStorage.removeItem('fakkarni.push.' + me.uid); } catch (e) { /* offline */ }
  pushOn = false; pushToken = '';
}
// the reminders tick() would show, with their exact times, for (from, to]
function upcoming(from, to) {
  const s = db.settings, out = [];
  const [ah, am] = s.alertTime.split(':').map(Number), [mh, mm] = s.morning.split(':').map(Number);
  const at = (d, h, m) => { const x = parse(d); x.setHours(h, m, 0, 0); return x.getTime(); };
  const add = (key, when, title, body, opt) => { if (when > from && when <= to) out.push({ key, when, title, body, id: opt.id || '', appt: opt.bday ? 2 : opt.appt ? 1 : 0, urgent: opt.urgent ? 1 : 0 }); };
  const live = active().filter(i => i.date), t0 = iso(new Date(from)), tEnd = iso(new Date(to)), lateEnd = addDays(t0, 7);
  if (live.length && s.dailyScreen) for (let t = t0; t <= tEnd; t = addDays(t, 1)) add('morning:' + t, at(t, mh, mm), 'صباح الخير، خطة النهارده جاهزة', 'اضغط تشوف حاجات النهارده.', {});
  for (const i of live) {
    const snoozed = t => i.snooze && i.snooze > t;
    if (i.type === 'bday') {   // this year's and next year's, so the queue never runs dry
      for (const date of [bdDate(i), nextBday(i.born || i.date, addDays(bdDate(i), 1))]) for (const o of [...new Set([...(i.offs || []), 0])]) {
        const t = addDays(date, -o);
        if (!snoozed(t)) add(i.id + ':' + date + ':o' + o, at(t, ah, am), o === 0 ? '🎂 النهارده عيد ميلاد ' + i.name : (o === 1 ? 'بكرة' : 'بعد ' + nWithUnit(o)) + ' عيد ميلاد ' + i.name, o === 0 ? 'ابعتله تهنئة على الواتساب بضغطة' : fmtDayMonth(date), { id: i.id, bday: true, urgent: o === 0 });
      }
      continue;
    }
    if (i.type === 'appt') {
      if (i.time && !snoozed(i.date)) add(i.id + ':' + i.date + ':' + i.time + ':lead', apptTime(i) - s.lead * 60e3, i.name + ' الساعة ' + timeStr(i.time), (s.lead > 0 ? 'كمان ' + ar(s.lead) + ' دقيقة' : 'دلوقتي') + (i.notes ? ' · ' + i.notes : ''), { id: i.id, appt: true, urgent: true });
      for (const o of i.offs || []) { const t = addDays(i.date, -o); if (!snoozed(t)) add(i.id + ':' + i.date + ':o' + o, at(t, ah, am), 'فكّرني: ' + i.name + (o === 1 ? ' بكرة' : ' بعد ' + nWithUnit(o)), fmtDayMonth(i.date) + (i.time ? ' الساعة ' + timeStr(i.time) : ''), { id: i.id, appt: true }); }
      continue;
    }
    for (const o of [...(i.offs || []), 0]) { const t = addDays(i.date, -o); if (!snoozed(t)) add(i.id + ':' + i.date + ':o' + o, at(t, ah, am), i.name + (o === 0 ? ': آخر يوم النهارده' : ' هيخلص بعد ' + nWithUnit(o)), 'آخر يوم ' + fmtDayMonth(i.date) + '.' + (i.notes ? ' ' + i.notes : ''), { id: i.id, urgent: o <= 7 }); }
    // overdue: a reminder every day, for the next week (the list is refreshed whenever the app opens)
    const first = addDays(i.date, 1);
    for (let t = first > t0 ? first : t0; t <= tEnd && t <= lateEnd; t = addDays(t, 1)) if (!snoozed(t)) {
      const late = Math.round((parse(t) - parse(i.date)) / 864e5);
      add(i.id + ':' + i.date + ':late:' + t, at(t, ah, am), i.name + ' متأخر ' + nWithUnit(late), 'خلص ' + fmtDate(i.date) + '. جدّده في أقرب وقت.', { id: i.id, urgent: true });
    }
  }
  return out.sort((x, y) => x.when - y.when).slice(0, 400);
}
const pushQueue = () => { clearTimeout(pushQT); pushQT = setTimeout(pushQueueNow, 1500); };
async function pushQueueNow() {
  if (!pushOn || !me || !fs) return;
  const now = Date.now(), ev = upcoming(now, now + 35 * 864e5), js = JSON.stringify(ev), k = 'fakkarni.pushq.' + me.uid;
  let last = null; try { last = JSON.parse(localStorage.getItem(k)); } catch (e) { /* ignore */ }
  // rewrite when something changed (past reminders dropping off doesn't count), or daily so the weeks ahead stay filled
  if (last && now - last.at < 20 * 3600e3 && JSON.stringify((last.ev || []).filter(e => e.when > now)) === js) return;
  try {
    await fs.collection('pushq').doc(me.uid).set({ next: ev.length ? ev[0].when : 9e15, events: ev, at: now });
    localStorage.setItem(k, JSON.stringify({ at: now, ev }));
  } catch (e) { console.warn('pushq', e); }
}
async function askNotif() {
  if (!('Notification' in window)) { toast('المتصفح ده مش بيدعم الإشعارات'); return; }
  if (Notification.permission === 'denied') { toast('الإشعارات مقفولة. افتحها من القفل اللي جنب العنوان في المتصفح'); return; }
  const p = await Notification.requestPermission(); notifUi();
  if (p === 'granted') { toast('الإشعارات اشتغلت'); pushSetup(); }
}
let askedSoft = false;
function askNotifSoft() { if (!askedSoft && 'Notification' in window && Notification.permission === 'default') { askedSoft = true; toast('عايز التنبيهات توصلك على سطح المكتب؟', 'فعّلها', askNotif); } }
$('#notifCard').addEventListener('click', askNotif);
$('#askNotif').addEventListener('click', askNotif);
$('#testNotif').addEventListener('click', async () => {
  if (!pushOn || !window.FAKKARNI_RESET_API) { notify('test:' + Date.now(), 'كده الإشعارات شغالة', 'هيوصلك تنبيه زي ده قبل كل ميعاد.', {}); return; }
  // from the server: proves reminders arrive with the app closed
  try {
    const r = await fetch(window.FAKKARNI_RESET_API, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await auth.currentUser.getIdToken() }, body: JSON.stringify({ action: 'test-push' }) });
    if (!r.ok) throw new Error(r.status);
    toast('اقفل البرنامج دلوقتي. هيوصلك إشعار تجريبي من السيرفر بعد ١٥ ثانية');
  } catch (e) { notify('test:' + Date.now(), 'كده الإشعارات شغالة', 'هيوصلك تنبيه زي ده قبل كل ميعاد.', {}); }
});
$('#popFloat').addEventListener('click', popFloat);
if (!('documentPictureInPicture' in window)) $('#popFloat').hidden = true;

/* ---------- settings ---------- */
function renderSettings() {
  const s = db.settings;
  $('#setMorning').value = s.morning; $('#setLead').value = s.lead; $('#setAlertTime').value = s.alertTime;
  if (document.activeElement !== $('#setBdayMsg')) $('#setBdayMsg').value = String(s.bdayMsg || '').trim() || BD_MSG;
  $('#setBdayPrev').textContent = bdText({ name: 'سارة أحمد' });
  $('#setOffs').innerHTML = OFFS.map(o => '<button type="button" class="off ' + (s.offs.includes(o) ? 'on' : '') + '" data-soff="' + o + '">' + (s.offs.includes(o) ? '✓ ' : '') + (o === 1 ? 'يوم' : o === 7 ? 'أسبوع' : o === 30 ? 'شهر' : o === 60 ? 'شهرين' : o === 90 ? '٣ شهور' : ar(o) + ' ' + unit(o)) + '</button>').join('');
  $$('#setTheme button').forEach(b => b.classList.toggle('on', b.dataset.v === s.theme));
  $('#usersLink').hidden = !(me && me.role === 'superadmin');
  renderBio();
}
$('#setOffs').addEventListener('click', e => { const b = e.target.closest('[data-soff]'); if (!b) return; const o = +b.dataset.soff, s = db.settings; s.offs = s.offs.includes(o) ? s.offs.filter(x => x !== o) : [...s.offs, o].sort((a, c) => c - a); save(); renderSettings(); });
$('#setTheme').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; db.settings.theme = b.dataset.v; save(); applyTheme(); renderSettings(); });
$('#settingsForm').addEventListener('change', e => {
  const s = db.settings;
  if (e.target.id === 'setMorning' && e.target.value) { s.morning = e.target.value; db.lastMorning = db.lastMorning === todayIso() ? todayIso() : ''; }
  if (e.target.id === 'setLead') s.lead = Math.max(0, Math.min(240, +e.target.value || 0));
  if (e.target.id === 'setAlertTime' && e.target.value) s.alertTime = e.target.value;
  if (e.target.id === 'setBdayMsg') { const v = e.target.value.trim().slice(0, 500); s.bdayMsg = v === BD_MSG ? '' : v; }
  save(); notifUi(); toast('اتحفظ');
});
$('#settingsForm').addEventListener('submit', e => e.preventDefault());
$('#setBdayMsg').addEventListener('input', e => { $('#setBdayPrev').textContent = (e.target.value.trim() || BD_MSG).replace(/\{(الاسم|اسم|name)\}/g, 'سارة'); });
$('#setBdayReset').addEventListener('click', () => { db.settings.bdayMsg = ''; $('#setBdayMsg').value = BD_MSG; save(); renderSettings(); toast('رجعت للتهنئة الأصلية'); });
const download = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
$('#exportJson').addEventListener('click', () => download(new Blob([JSON.stringify({ app: 'fakkarni', exported: new Date().toISOString(), items: db.items, settings: db.settings }, null, 1)], { type: 'application/json' }), 'فكرني-نسخة-' + todayIso() + '.json'));
$('#importJson').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const d = JSON.parse(await f.text()); if (!Array.isArray(d.items)) throw 0;
    snapshot();
    const ids = new Set(db.items.map(i => i.id));
    const clean = d.items.filter(i => i && typeof i.name === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(i.date) && TYPES[i.type]).map(i => ({ ...i, id: ids.has(i.id) ? uid() : String(i.id || uid()), photo: false }));
    db.items.push(...clean); save(); render(); toast('اترجّع ' + ar(clean.length) + ' عنصر', 'تراجع', undo);
  } catch (err) { toast('الملف ده مش نسخة من فكّرني'); }
});
$('#exportXlsx').addEventListener('click', async () => {
  try {
    const X = await loadXLSX();
    const rows = [['الاسم', 'النوع', 'تاريخ الانتهاء', 'الساعة', 'مدة التجديد (شهور)', 'ملاحظات']].concat(sorted(db.items).map(i => [i.name, TYPES[i.type].label, i.date, i.time || '', i.cycle || '', i.notes || '']));
    const wb = X.utils.book_new(); const ws = X.utils.aoa_to_sheet(rows); ws['!cols'] = [{ wch: 28 }, { wch: 10 }, { wch: 14 }, { wch: 8 }, { wch: 16 }, { wch: 40 }];
    X.utils.book_append_sheet(wb, ws, 'فكرني'); X.writeFile(wb, 'فكرني-' + todayIso() + '.xlsx');
  } catch (e) { toast('محتاج إنترنت أول مرة عشان نجهّز ملفات الإكسل'); }
});

/* ---------- Excel import ---------- */
let xlsxP = null;
function loadXLSX() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  return xlsxP ||= new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
    s.onload = () => res(window.XLSX); s.onerror = () => { xlsxP = null; rej(new Error('load')); }; document.head.appendChild(s);
  });
}
const FIELDS = [
  ['name', 'الاسم', /اسم|البيان|المستند|الوصف|العنصر|name|title|item|document/i, true],
  ['type', 'القسم', /نوع|قسم|تصنيف|type|category|kind/i],
  ['date', 'تاريخ الانتهاء', /انتهاء|تاريخ|ميعاد|موعد|ميلاد|expir|date|due|end|birth/i, true],
  ['time', 'الساعة', /ساعة|الوقت|وقت|time|hour/i],
  ['cycle', 'دورة التجديد', /تجديد|مدة|دورة|cycle|renew|period|every/i],
  ['notes', 'ملاحظات', /ملاحظ|مسؤول|مسئول|تفاصيل|note|comment|owner|remark/i],
  ['phone', 'رقم الموبايل (لأعياد الميلاد)', /موبايل|موبيل|محمول|تليفون|هاتف|واتس|phone|mobile|whats|tel/i]
];
let imp = { step: 1 };
const latin = s => String(s).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c));
function validYmd(y, m, d) { if (y < 100) y += 2000; const x = new Date(y, m - 1, d); return x.getFullYear() === y && x.getMonth() === m - 1 && x.getDate() === d && y > 1900 && y < 2200 ? iso(x) : null; }
function parseDateCell(v) {
  if (v === '' || v == null) return { err: 'مفيش تاريخ' };
  if (v instanceof Date) return { v: iso(v) };
  if (typeof v === 'number') { const p = window.XLSX && XLSX.SSF.parse_date_code(v); const r = p && validYmd(p.y, p.m, p.d); return r ? { v: r } : { err: 'تاريخ مش مفهوم' }; }
  const s = latin(v).trim().replace(/[.\\]/g, '/');
  let m = s.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})/);
  if (m) { const r = validYmd(+m[1], +m[2], +m[3]); return r ? { v: r } : { err: 'التاريخ ده مش موجود' }; }
  m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
  if (m) { const r = validYmd(+m[3], +m[2], +m[1]); return r ? { v: r } : { err: 'التاريخ ده مش موجود' }; }
  return { err: 'تاريخ مش مفهوم' };
}
function parseTimeCell(v) {
  if (v === '' || v == null) return '';
  if (typeof v === 'number') { const mins = Math.round((v % 1) * 1440); return pad(Math.floor(mins / 60) % 24) + ':' + pad(mins % 60); }
  const s = latin(v).trim(); const m = s.match(/(\d{1,2})(?::(\d{2}))?\s*(ص|م|am|pm|a\.m|p\.m)?/i);
  if (!m) return ''; let h = +m[1]; const mi = +(m[2] || 0);
  if (m[3] && /م|pm|p\.m/i.test(m[3]) && h < 12) h += 12; if (m[3] && /ص|am|a\.m/i.test(m[3]) && h === 12) h = 0;
  return h < 24 && mi < 60 ? pad(h) + ':' + pad(mi) : '';
}
function parseType(v, dflt) {
  const s = String(v || '');
  if (/ميلاد|birth/i.test(s)) return 'bday';
  if (/رخص|ترخيص|تصريح|licen|permit/i.test(s)) return 'license';
  if (/كارت|بطاق|كارنيه|كارنية|card|\bid\b/i.test(s)) return 'card';
  if (/موعد|ميعاد|اجتماع|مقابلة|زيارة|appoint|meeting/i.test(s)) return 'appt';
  if (/مستند|ورق|عقد|شهاد|سجل|doc|contract|certif/i.test(s)) return 'doc';
  return dflt;
}
function parseCycle(v) {
  if (v === '' || v == null) return null;
  if (typeof v === 'number') return v > 0 ? Math.round(v * 12) : 0;
  const s = latin(v).trim();
  if (/مش|لا|بدون|none|no/i.test(s) && !/\d/.test(s)) return 0;
  const n = parseFloat(s) || (/سنتين|شهرين/.test(s) ? 2 : 1);
  if (/شهر|اشهر|أشهر|شهور|month/i.test(s)) return Math.round(n);
  if (/سن|عام|year|سنوي/i.test(s)) return Math.round(n * 12);
  if (/^\d+(\.\d+)?$/.test(s)) return Math.round(parseFloat(s) * 12);
  return null;
}
async function readFile(file) {
  imp = { step: 1, loading: true }; renderImport();
  try {
    const X = await loadXLSX();
    const wb = X.read(await file.arrayBuffer(), { cellDates: false });
    imp = { step: 2, file: { name: file.name, size: file.size }, wb, sheet: wb.SheetNames[0], offs: [...db.settings.offs], dtype: 'doc', sync: true };
    loadSheet();
  } catch (e) {
    imp = { step: 1, error: e && e.message === 'load' ? 'محتاج إنترنت أول مرة عشان نقرا ملفات الإكسل' : 'مقدرناش نقرا الملف ده. اتأكد إنه ملف إكسل (xlsx أو xls أو csv)' };
  }
  renderImport();
}
function loadSheet() {
  const ws = imp.wb.Sheets[imp.sheet];
  const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' });
  let hi = aoa.findIndex(r => r.filter(c => String(c).trim() !== '').length >= 2); if (hi < 0) hi = 0;
  imp.headers = (aoa[hi] || []).map((h, k) => String(h).trim() || 'عمود ' + ar(k + 1));
  imp.rows = aoa.slice(hi + 1).filter(r => r.some(c => String(c).trim() !== ''));
  imp.map = {}; imp.fix = {}; const used = new Set();
  for (const [key, , re] of FIELDS) {
    let k = imp.headers.findIndex((h, j) => !used.has(j) && re.test(h));
    if (key === 'date') { const cands = imp.headers.map((h, j) => j).filter(j => !used.has(j) && re.test(imp.headers[j])); k = cands.find(j => imp.rows.slice(0, 10).filter(r => !parseDateCell(r[j]).err).length >= 1) ?? k; }
    if (k >= 0) { imp.map[key] = k; used.add(k); imp.auto = (imp.auto || 0) + 1; }
  }
}
const normName = s => String(s || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim().toLowerCase();
const findSame = (name, exceptId) => { const n = normName(name); return n ? active().find(i => i.id !== exceptId && normName(i.name) === n) : null; };
function buildRows() {
  const m = imp.map, existing = new Set(db.items.map(i => normName(i.name) + '|' + i.date)), seen = new Set(), byName = new Map();
  active().forEach(i => byName.set(normName(i.name), i));
  const fix = imp.fix || {};
  return imp.rows.map((r, k) => {
    const f = fix[k] || {};
    const name = f.name != null ? f.name.trim() : m.name != null ? String(r[m.name] ?? '').trim() : '';
    const dt = f.date ? { v: f.date } : m.date != null ? parseDateCell(r[m.date]) : { err: 'اختار عمود التاريخ' };
    const type = m.type != null ? parseType(r[m.type], imp.dtype) : imp.dtype;
    const cy = m.cycle != null ? parseCycle(r[m.cycle]) : null;
    const err = f.skip ? 'هيتساب' : !name ? 'مفيش اسم' : dt.err || null;
    return { k, skip: !!f.skip, name, date: dt.v, type, cycle: type === 'appt' || type === 'bday' ? 0 : (cy == null ? 12 : cy), time: type === 'appt' && m.time != null ? parseTimeCell(r[m.time]) : '', notes: m.notes != null ? String(r[m.notes]).trim() : '', phone: type === 'bday' && m.phone != null ? String(r[m.phone] ?? '').trim().slice(0, 30) : '', born: type === 'bday' ? dt.v : '', err };
  }).map(r => {
    const key = normName(r.name) + '|' + r.date;
    r.dup = !r.err && (existing.has(key) ? 'موجود قبل كده' : seen.has(key) ? 'مكرر في الملف' : false);
    if (!r.err) seen.add(key);
    r.same = !r.err && !r.dup ? byName.get(normName(r.name)) || null : null;
    r.act = r.same ? ((imp.same || {})[r.k] || 'update') : 'new';
    return r;
  });
}
function renderImport() {
  const st = imp.step;
  $('#steps').innerHTML = ['رفع الملف', 'ربط الأعمدة', 'التنبيهات', 'مراجعة وحفظ'].map((l, k) => {
    const n = k + 1, cls = st === 4 || n < st || (st >= 2 && n === 1) ? 'ok' : (st === 2 && n <= 4 ? 'on' : '');
    return '<li class="' + cls + '">' + (cls === 'ok' ? svg('M5 12l5 5 9-10') : ar(n)) + ' ' + l + '</li>';
  }).join('');
  const body = $('#importBody');
  if (st === 1) {
    body.innerHTML = '<label class="drop" id="drop"><input type="file" id="xfile" accept=".xlsx,.xls,.csv,.ods" hidden>' + svg(ICO.xls) +
      '<b>' + (imp.loading ? 'بنقرا الملف…' : 'اسحب ملف الإكسل هنا أو دوس تختاره') + '</b><span class="muted">xlsx أو xls أو csv. أول صف فيه أسماء الأعمدة، زي: الاسم، النوع، تاريخ الانتهاء، مدة التجديد، ملاحظات</span>' +
      (imp.error ? '<span style="color:var(--red);font-weight:600">' + esc(imp.error) + '</span>' : '') + '</label>' +
      '<div class="actions"><button type="button" class="btn ghost" id="tpl">' + svg('M12 3v12M7 10l5 5 5-5M4 21h16') + 'نزّل قالب إكسل جاهز</button></div>';
    const drop = $('#drop');
    $('#xfile').addEventListener('change', e => { const f = e.target.files[0]; if (f) readFile(f); });
    drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('over'));
    drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) readFile(f); });
    $('#tpl').addEventListener('click', template);
    return;
  }
  if (st === 4) {
    body.innerHTML = '<div class="panel" style="text-align:center;padding:40px 20px"><h2 class="display" style="font-size:28px">اتضاف ' + ar(imp.added) + ' عنصر' + (imp.updated ? ' واتحدّث ' + ar(imp.updated) : '') + '</h2><p class="muted">' +
      (imp.skipped ? 'سيبنا ' + ar(imp.skipped) + ' صف فيهم غلط أو موجودين قبل كده. ' : '') + 'التنبيهات اتفعّلت، وكل حاجة هتظهر في شاشة الصبح يوم ميعادها.</p><div class="actions" style="justify-content:center"><a class="btn primary" href="#home">روح للرئيسية</a><button type="button" class="btn ghost" id="again">ارفع ملف تاني</button></div></div>';
    $('#again').addEventListener('click', () => { imp = { step: 1 }; renderImport(); });
    return;
  }
  const rows = buildRows(), good = rows.filter(r => !r.err && !r.dup && r.act !== 'skip'), sameRows = rows.filter(r => r.same), upd = good.filter(r => r.act === 'update'), bad = rows.filter(r => r.err && !r.skip), dups = rows.filter(r => r.dup), skipped = rows.filter(r => r.skip);
  const fixList = imp.map.date != null ? rows.filter(r => (r.err && r.err !== 'اختار عمود التاريخ') || (imp.fix && imp.fix[r.k])).slice(0, 200) : [];
  const hOpts = sel => '<option value="">ما تستخدمش</option>' + imp.headers.map((h, j) => '<option value="' + j + '"' + (sel === j ? ' selected' : '') + '>' + esc(h) + '</option>').join('');
  const sample = j => { const r = imp.rows.find(r => String(r[j] ?? '').trim() !== ''); if (!r) return ''; const v = r[j]; return typeof v === 'number' && imp.map.date === j ? (parseDateCell(v).v ? fmtDate(parseDateCell(v).v) : v) : String(v).slice(0, 40); };
  const soon = good.filter(r => r.type !== 'appt' && r.type !== 'bday' && daysLeft(r.date) <= 30).length;
  const pv = rows.slice(0, 8);
  body.innerHTML = '<div class="imp"><div class="imp-main">' +
    '<div class="row-between"><h2>كل حاجة في الملف تروح فين؟</h2><small>' + (imp.auto ? 'اتعرّفنا على ' + ar(imp.auto) + ' أعمدة لوحدنا، راجعهم بس' : 'اختار لكل خانة العمود بتاعها') + '</small></div>' +
    '<div class="scroll"><table class="t map"><thead><tr><th scope="col" style="width:30%">الخانة في فكّرني</th><th scope="col" style="width:36%">عمود الإكسل</th><th scope="col" style="width:34%">مثال من الملف</th></tr></thead><tbody>' +
    FIELDS.map(([k, l, , req]) => '<tr><td><b>' + l + '</b>' + (req ? ' <small style="color:var(--red)">مطلوب</small>' : '') + '</td><td><select data-map="' + k + '" aria-label="' + l + '">' + hOpts(imp.map[k]) + '</select></td><td class="muted">' + esc(imp.map[k] != null ? sample(imp.map[k]) : '') + '</td></tr>').join('') +
    '</tbody></table></div>' +
    '<div class="row-between" style="margin-top:10px"><h2>معاينة أول ' + ar(pv.length) + ' صفوف من ' + ar(rows.length) + '</h2>' + (bad.length ? '<small style="color:var(--red);font-weight:600">' + ar(bad.length) + ' صف محتاج تصليح، تقدر تصلّحه تحت</small>' : '<small style="color:var(--green);font-weight:600">كل الصفوف سليمة</small>') + '</div>' +
    '<div class="scroll"><table class="t"><thead><tr><th scope="col">الاسم</th><th scope="col">القسم</th><th scope="col">التاريخ</th><th scope="col">التجديد</th><th scope="col">الحالة</th></tr></thead><tbody>' +
    pv.map(r => {
      const c = r.err ? 'var(--red)' : r.dup ? 'var(--sub)' : colorOf(r);
      return '<tr class="' + (r.err ? 'bad' : '') + '"><td><b>' + esc(r.name || '—') + '</b></td><td>' + TYPES[r.type].label + '</td><td style="white-space:nowrap">' + (r.date ? fmtDate(r.date) + (r.time ? ' ' + timeStr(r.time) : '') : '—') + '</td><td>' + (r.type === 'appt' || r.type === 'bday' ? '—' : r.cycle ? 'كل ' + cycleLabel(r.cycle) : 'مش بيتجدد') + '</td><td><span class="pill" style="--c:' + c + '">' + esc(r.err || r.dup || (r.same ? (r.act === 'update' ? 'هيحدّث القديم' : r.act === 'skip' ? 'هيتساب' : 'اسم مكرر') : leftText(r))) + '</span></td></tr>';
    }).join('') + '</tbody></table></div>' +
    (fixList.length ? '<section class="panel fixp" id="fixp"><div class="row-between"><h2>صلّح الصفوف اللي فيها مشكلة</h2><small style="font-weight:600;color:' + (bad.length ? 'var(--red)' : 'var(--green)') + '">' + (bad.length ? ar(bad.length) + ' لسه محتاجين تصليح' : 'كله اتصلّح') + '</small></div>' +
      '<p class="hint">اكتب الاسم أو التاريخ الصح هنا، والصف هيتضاف مع الباقي. أو دوس «سيبه» لو مش عايزه.</p>' +
      fixList.map(r => { const raw = imp.rows[r.k], st = r.skip ? ['var(--sub)', 'هيتساب'] : r.err ? ['var(--red)', r.err] : r.dup ? ['var(--sub)', r.dup] : ['var(--green)', 'اتصلّح ✓'];
        const rawDate = imp.map.date != null ? String(raw[imp.map.date] ?? '').trim() : '';
        return '<div class="fixrow' + (r.skip ? ' skipped' : '') + '" data-k="' + r.k + '"><span class="pill" style="--c:' + st[0] + '">' + esc(st[1]) + '</span>' +
          '<input data-f="name" value="' + esc(r.name) + '" placeholder="اكتب الاسم" aria-label="الاسم"' + (r.skip ? ' disabled' : '') + '>' +
          '<input data-f="date" type="date" value="' + esc(r.date || '') + '" aria-label="التاريخ"' + (r.skip ? ' disabled' : '') + '>' +
          '<small class="raw">صف ' + ar(r.k + 2) + (rawDate ? ' · في الملف: ' + esc(rawDate.slice(0, 20)) : '') + '</small>' +
          '<button type="button" class="btn ghost sm" data-skip>' + (r.skip ? 'رجّعه' : 'سيبه') + '</button></div>'; }).join('') + '</section>' : '') +
    (sameRows.length ? '<section class="panel samep" id="samep"><div class="row-between"><h2>' + ar(sameRows.length) + ' اسم موجود قبل كده</h2><small>اختار تعمل إيه مع كل واحد</small></div>' +
      '<p class="hint">«حدّث التاريخ» بيغيّر ميعاد البند القديم من غير ما يكرره، و«ضيفه جديد» بيعمل بند تاني بنفس الاسم.</p>' +
      sameRows.map(r => '<div class="samerow" data-k="' + r.k + '"><div class="sm-n"><b>' + esc(r.name) + '</b><small>' + fmtDate(r.same.date) + ' ← <b>' + fmtDate(r.date) + '</b></small></div><div class="seg" role="group" aria-label="' + esc(r.name) + '">' +
        [['update', 'حدّث التاريخ'], ['new', 'ضيفه جديد'], ['skip', 'سيبه']].map(([v, l]) => '<button type="button" data-act="' + v + '" class="' + (r.act === v ? 'on' : '') + '" aria-pressed="' + (r.act === v) + '">' + l + '</button>').join('') + '</div></div>').join('') + '</section>' : '') +
    '</div><aside class="imp-side">' +
    '<div class="filecard"><div class="xls">XLS</div><div style="flex:1"><b style="overflow-wrap:anywhere">' + esc(imp.file.name) + '</b><br><small>' + (imp.wb.SheetNames.length > 1 ? '<select id="sheetSel" aria-label="الشيت" style="height:32px;border-radius:8px;border:1px solid var(--line);background:var(--card)">' + imp.wb.SheetNames.map(n => '<option' + (n === imp.sheet ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select> · ' : 'شيت «' + esc(imp.sheet) + '» · ') + ar(rows.length) + ' صف · ' + ar(imp.headers.length) + ' أعمدة</small></div><button type="button" class="btn ghost" id="chg">غيّر</button></div>' +
    '<div class="panel" style="display:flex;flex-direction:column;gap:14px"><h2>التنبيهات لكل الصفوف</h2>' +
    '<div><small>فكّرني قبل الانتهاء بـ</small><div class="offs" id="impOffs" style="margin-top:8px">' + OFFS.map(o => '<button type="button" class="off ' + (imp.offs.includes(o) ? 'on' : '') + '" data-ioff="' + o + '">' + (imp.offs.includes(o) ? '✓ ' : '') + (o === 1 ? 'يوم' : o === 7 ? 'أسبوع' : o === 30 ? 'شهر' : o === 60 ? 'شهرين' : o === 90 ? '٣ شهور' : ar(o) + ' ' + unit(o)) + '</button>').join('') + '</div></div>' +
    (imp.map.type == null ? '<label class="line"><span>القسم لكل الصفوف</span><select id="dtype" style="height:42px;border-radius:10px;border:1px solid var(--line);background:var(--card)">' + ['doc', 'license', 'card', 'appt', 'bday'].map(k => '<option value="' + k + '"' + (imp.dtype === k ? ' selected' : '') + '>' + TYPES[k].plural + '</option>').join('') + '</select></label>' : '') +
    '<div class="line"><span>وقت التنبيه</span><b>' + timeStr(db.settings.alertTime) + '</b></div><small>تقدر تغيّره من الإعدادات</small></div>' +
    '<div class="sum"><b>' + ar(good.length) + ' عنصر · ' + ar(good.length * (imp.offs.length + 1)) + ' تنبيه</b><small>' +
    (soon ? ar(soon) + ' منهم هيخلصوا خلال شهر، وهيظهروا في شاشة الصبح. ' : '') + (upd.length ? ar(upd.length) + ' منهم هيحدّثوا تواريخ موجودة. ' : '') + (dups.length ? 'هنسيب ' + ar(dups.length) + ' مكررين. ' : '') + (bad.length ? 'و' + ar(bad.length) + ' فيهم غلط مش هيتضافوا.' : '') + '</small>' +
    '<button type="button" class="btn primary big" id="doImport"' + (good.length ? '' : ' disabled') + '>استورد ' + ar(good.length) + ' عنصر</button></div>' +
    '</aside></div>';
  $$('[data-map]').forEach(s => s.addEventListener('change', () => { const v = s.value; if (v === '') delete imp.map[s.dataset.map]; else { for (const k in imp.map) if (imp.map[k] === +v) delete imp.map[k]; imp.map[s.dataset.map] = +v; } renderImport(); }));
  $('#impOffs').addEventListener('click', e => { const b = e.target.closest('[data-ioff]'); if (!b) return; const o = +b.dataset.ioff; imp.offs = imp.offs.includes(o) ? imp.offs.filter(x => x !== o) : [...imp.offs, o].sort((a, c) => c - a); renderImport(); });
  const ds = $('#dtype'); if (ds) ds.addEventListener('change', () => { imp.dtype = ds.value; renderImport(); });
  const ss = $('#sheetSel'); if (ss) ss.addEventListener('change', () => { imp.sheet = ss.value; imp.auto = 0; loadSheet(); renderImport(); });
  $('#chg').addEventListener('click', () => { imp = { step: 1 }; renderImport(); });
  const fp = $('#fixp');
  if (fp) {
    fp.addEventListener('change', e => {
      const inp = e.target.closest('[data-f]'); if (!inp) return;
      const k = +inp.closest('[data-k]').dataset.k, f = (imp.fix ||= {})[k] ||= {};
      if (inp.dataset.f === 'date') { if (inp.value) f.date = inp.value; else delete f.date; } else f.name = inp.value;
      setTimeout(() => { // re-render, then put the cursor back where the person moved it
        const a = document.activeElement, ak = a && a.closest && a.closest('[data-k]') ? a.closest('[data-k]').dataset.k : null, af = a && a.dataset ? a.dataset.f : null;
        renderImport();
        if (ak != null && af) { const t = $('#fixp [data-k="' + ak + '"] [data-f="' + af + '"]'); if (t) t.focus(); }
      });
    });
    fp.addEventListener('click', e => {
      const b = e.target.closest('[data-skip]'); if (!b) return;
      const k = +b.closest('[data-k]').dataset.k, f = (imp.fix ||= {})[k] ||= {};
      f.skip = !f.skip; renderImport();
    });
  }
  const sp = $('#samep'); if (sp) sp.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; (imp.same ||= {})[+b.closest('[data-k]').dataset.k] = b.dataset.act; renderImport(); });
  $('#doImport').addEventListener('click', () => {
    snapshot();
    good.forEach(r => r.act === 'update'
      ? (Object.assign(r.same, r.same.type === 'bday' ? { born: r.date, date: nextBday(r.date) } : { date: r.date }, r.time ? { time: r.time } : {}, r.same.type === 'bday' && r.phone ? { phone: r.phone } : {}), delete r.same.snooze)
      : db.items.push(r.type === 'bday'
        ? { id: uid(), type: 'bday', name: r.name.slice(0, 120), born: r.date, date: nextBday(r.date), phone: r.phone, time: '', cycle: 0, offs: [1], notes: r.notes.slice(0, 1000), source: imp.file.name }
        : { id: uid(), type: r.type, name: r.name.slice(0, 120), date: r.date, time: r.time, cycle: r.cycle, offs: r.type === 'appt' ? [1] : [...imp.offs], notes: r.notes.slice(0, 1000), source: imp.file.name }));
    save(); imp = { step: 4, added: good.length - upd.length, updated: upd.length, skipped: bad.length + dups.length + skipped.length }; render(); askNotifSoft();
  });
}
async function template() {
  try {
    const X = await loadXLSX(); const y = new Date().getFullYear();
    const ws = X.utils.aoa_to_sheet([
      ['الاسم', 'النوع', 'تاريخ الانتهاء', 'الساعة', 'مدة التجديد', 'ملاحظات'],
      ['رخصة المحل التجاري', 'رخصة', '22/12/' + y, '', 'سنة', 'التجديد من الحي'],
      ['السجل التجاري', 'مستند', '05/01/' + (y + 1), '', '5 سنين', ''],
      ['بطاقة الرقم القومي', 'كارت', '14/03/' + (y + 1), '', '7 سنين', ''],
      ['مكتب التأمينات', 'موعد', '15/01/' + (y + 1), '2:00 م', '', 'خد معاك أصل البطاقة']
    ]);
    ws['!cols'] = [{ wch: 26 }, { wch: 10 }, { wch: 14 }, { wch: 10 }, { wch: 12 }, { wch: 30 }];
    const wb = X.utils.book_new(); wb.Workbook = { Views: [{ RTL: true }] }; X.utils.book_append_sheet(wb, ws, 'فكرني'); X.writeFile(wb, 'قالب-فكرني.xlsx');
  } catch (e) { toast('محتاج إنترنت أول مرة عشان نجهّز القالب'); }
}

/* ---------- render all ---------- */
function render() {
  if (!me) return;
  renderNav();
  if (current === 'home') renderHome();
  if (current === 'papers' || current === 'appts' || current === 'bdays') renderList();
  if (current === 'import') renderImport();
  if (current === 'settings') renderSettings();
  if (current === 'users') renderUsers();
  if (current === 'support') renderSupport();
  if ($('#todayDlg').open) renderToday();
  renderFab(); notifUi();
}

/* ---------- service worker & actions from notifications ---------- */
function handleAction(act, id) {
  if (!id) return;
  const it = db.items.find(i => i.id === id);
  if (it && it.type === 'bday') { if (act === 'wish' || act === 'open') location.href = bdLink(it); return; }   // straight to WhatsApp with the greeting written
  if (act === 'done') markDone(id); else if (act === 'snooze') snooze(id); else if (act === 'open') openEditor(id);
}
/* ---------- new version check ----------
   Every 10 minutes, and when the window comes back into view, compare the app's own files on the server
   with the ones this window loaded. If they changed, offer a one-tap reload. */
const UPD_FILES = ['app.js', 'styles.css', 'index.html'];
const hashText = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 + t.charCodeAt(i)) | 0; return h; };
let updBase = null, updLast = 0, updSnoozed = 0;
async function updFingerprint() {
  const parts = await Promise.all(UPD_FILES.map(f => fetch(f + '?v=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.text() : Promise.reject(r.status))));
  return parts.map(hashText).join('.');
}
async function checkUpdate() {
  if (!navigator.onLine || Date.now() - updLast < 60e3) return;
  updLast = Date.now();
  try {
    const fp = await updFingerprint();
    if (updBase == null) { updBase = fp; return; }
    if (fp !== updBase && Date.now() > updSnoozed) $('#updBar').hidden = false;
  } catch (e) { /* offline or server hiccup: try again later */ }
}
$('#updGo').addEventListener('click', () => location.reload());
$('#updLater').addEventListener('click', () => { $('#updBar').hidden = true; updSnoozed = Date.now() + 3600e3; });
if (location.protocol.startsWith('http')) {
  setTimeout(checkUpdate, 5e3);
  setInterval(checkUpdate, 10 * 60e3);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate(); });
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then(r => { swReg = r; }).catch(() => {});
  navigator.serviceWorker.ready.then(r => { swReg = r; });
  navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.type === 'action') handleAction(e.data.act, e.data.id); });
}
const qs = new URLSearchParams(location.search);

/* ---------- accounts (Firebase Auth + Firestore) ---------- */
const DOMAIN = 'users.reminder.pinshti.com';     // usernames become <username>@this-domain for Firebase Auth
// usernames: lower-case latin letters, digits and . _ - ; spaces become dots ("Sandra Hany" -> "sandra.hany")
const cleanUser = s => { s = String(s || '').trim().toLowerCase(); if (s.includes('@')) return s.replace(/\s+/g, '');
  return s.replace(/\s+/g, '.').replace(/[^a-z0-9._-]/g, '').replace(/\.{2,}/g, '.').replace(/^[._-]+|[._-]+$/g, '').slice(0, 30); };
const toEmail = u => { u = u.trim().toLowerCase(); if (!/^[a-z0-9._-]{3,30}$/.test(u) && !u.includes('@')) u = cleanUser(u); return u.includes('@') ? u : u + '@' + DOMAIN; };
function userHint(id) {
  const inp = $('#' + id), hint = $('#' + id + 'Hint'), raw = inp.value.trim(), c = cleanUser(raw);
  hint.classList.remove('warn', 'ok');
  if (!raw) hint.textContent = 'حروف إنجليزي صغيرة وأرقام ونقطة، من ٣ لـ ٣٠ حرف. مثلاً: sandra.hany';
  else if (c.length < 3) { hint.textContent = 'اكتبه بالإنجليزي، ٣ حروف على الأقل. مثلاً: sandra.hany'; hint.classList.add('warn'); }
  else if (c !== raw) { hint.innerHTML = 'هيتسجّل كده: <b dir="ltr">' + esc(c) + '</b>'; hint.classList.add('ok'); }
  else { hint.innerHTML = 'تمام ✓ <b dir="ltr">' + esc(c) + '</b>'; hint.classList.add('ok'); }
}
['nuUser', 'sUser'].forEach(id => { $('#' + id).addEventListener('input', () => userHint(id)); $('#' + id).addEventListener('blur', () => { const c = cleanUser($('#' + id).value); if (c.length >= 3) $('#' + id).value = c; userHint(id); }); });
const validUser = u => /^[a-z0-9._-]{3,30}$/i.test(u) || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(u);
let fb = null, auth = null, unsubs = [];
const authEl = $('#auth');
function authScreen(kind, msg) {
  authEl.hidden = false; document.body.classList.add('locked');
  $$('.auth-pane').forEach(p => { p.hidden = p.dataset.pane !== kind; });
  const m = $('.auth-pane[data-pane="' + kind + '"] .auth-msg'); if (m) m.textContent = msg || '';
  const f = $('.auth-pane[data-pane="' + kind + '"] input'); if (f) setTimeout(() => f.focus(), 30);
}
const authErr = e => {
  const c = (e && e.code) || '';
  if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)) return 'اسم المستخدم أو كلمة السر غلط';
  if (/too-many-requests/.test(c)) return 'محاولات كتير، استنى شوية وجرّب تاني';
  if (/network/.test(c)) return 'مفيش إنترنت';
  if (/email-already-in-use/.test(c)) return 'اسم المستخدم ده موجود قبل كده';
  if (/weak-password/.test(c)) return 'كلمة السر لازم تبقى ٦ حروف على الأقل';
  if (/operation-not-allowed/.test(c)) return 'فعّل الدخول بالإيميل وكلمة السر في إعدادات Firebase';
  if (/permission-denied/.test(c)) return 'مالكش صلاحية تعمل ده';
  return 'حصلت مشكلة، جرّب تاني';
};
function initFirebase() {
  const cfg = window.FAKKARNI_FIREBASE;
  if (!cfg || !cfg.apiKey || !window.firebase) { authScreen('config'); return false; }
  fb = firebase.initializeApp(cfg); auth = fb.auth(); fs = fb.firestore();
  fs.enablePersistence({ synchronizeTabs: true }).catch(() => {});
  return true;
}
async function onAuth(user) {
  unsubs.forEach(u => u()); unsubs = []; me = null; userRef = null; synced = new Map(); db.items = [];
  if (!user) {
    bioOpen = false;
    const setup = await fs.doc('meta/setup').get().catch(() => null);
    authScreen(setup && !setup.exists ? 'setup' : 'login');
    return;
  }
  userRef = fs.collection('users').doc(user.uid);
  let prof = null;
  try { prof = await userRef.get(); } catch (e) { /* offline: use cache below */ }
  if (!prof || !prof.exists) { authScreen('blocked', 'الحساب ده مش متسجل عند الأدمن. كلّم السوبر أدمن.'); userRef = null; return; }
  const p = prof.data();
  if (p.disabled) { authScreen('blocked', 'الحساب ده موقوف. كلّم السوبر أدمن.'); userRef = null; return; }
  if (bioOn(user.uid) && !bioOpen) { lockFor(user, p); return; }
  if (p.mustChangePw) { $('#npUser').value = p.username || ''; authScreen('newpw'); npCheck(); return; }
  me = { uid: user.uid, username: p.username, displayName: p.displayName || p.username, role: p.role };
  loadLocal(); if (p.settings) { db.settings = { ...defaults(), ...p.settings }; } syncedSettings = JSON.stringify(db.settings);
  authEl.hidden = true; document.body.classList.remove('locked');
  $('#meName').textContent = me.displayName; $('#avatar').textContent = (me.displayName || me.username || '؟').trim().charAt(0); $('#meRole').textContent = me.role === 'superadmin' ? 'سوبر أدمن' : '@' + me.username;
  $('#accName').textContent = me.displayName + ' (@' + me.username + ')';
  applyTheme(); route();
  unsubs.push(userRef.collection('items').onSnapshot(snap => {
    db.items = snap.docs.map(d => ({ ...d.data(), id: d.id }));
    synced = new Map(db.items.map(i => [i.id, JSON.stringify(clean(i))]));
    if (rollBdays()) save();
    render();
    if (pushOn) pushQueue();
    if (!booted) { booted = true; tick(); pushSetup(); if (qs.get('act')) { handleAction(qs.get('act'), qs.get('id')); history.replaceState(null, '', location.pathname + location.hash); } }
  }, e => { console.error(e); toast('مقدرناش نجيب بياناتك من السيرفر'); }));
  unsubs.push(userRef.onSnapshot(d => {
    if (!d.exists || d.data().disabled) { auth.signOut(); return; }
    const st = d.data().settings; if (st && JSON.stringify(st) !== syncedSettings) { db.settings = { ...defaults(), ...st }; syncedSettings = JSON.stringify(db.settings); applyTheme(); render(); if (pushOn) pushQueue(); }
  }));
  supStart();
  if (me.role === 'superadmin') unsubs.push(fs.collection('resetRequests').onSnapshot(snap => { const n0 = resetReqs.length; resetReqs = snap.docs.map(d => ({ id: d.id, ...d.data() })); renderResetReqs(); renderNav(); if (resetReqs.length > n0 && booted) toast('فيه طلب «نسيت كلمة السر» جديد', 'شوفه', () => { location.hash = '#users'; }); }, () => {}));
  if (me.role === 'superadmin') unsubs.push(fs.collection('users').onSnapshot(snap => { allUsers = snap.docs.map(d => ({ uid: d.id, ...d.data() })); if (current === 'users') renderUsers(); }));
}
let booted = false, allUsers = [];
let lastPw = '';
$('#loginForm').addEventListener('submit', async e => {
  e.preventDefault(); const b = e.submitter; b.disabled = true; lastPw = $('#lPass').value; bioOpen = true;
  try { await auth.signInWithEmailAndPassword(toEmail($('#lUser').value), $('#lPass').value); $('#lPass').value = ''; }
  catch (err) { bioOpen = false; $('#loginForm .auth-msg').textContent = authErr(err); }
  b.disabled = false;
});
$('#setupForm').addEventListener('submit', async e => {
  e.preventDefault(); const msg = $('#setupForm .auth-msg');
  const name = $('#sName').value.trim(), u = cleanUser($('#sUser').value), pw = $('#sPass').value;
  if (!validUser(u)) { msg.textContent = 'اسم المستخدم لازم يبقى بالإنجليزي، ٣ حروف على الأقل. مثلاً: sandra.hany'; return; }
  if (pw.length < 8) { msg.textContent = 'كلمة السر لازم تبقى ٨ حروف على الأقل'; return; }
  if (pw !== $('#sPass2').value) { msg.textContent = 'كلمتين السر مش زي بعض'; return; }
  const b = e.submitter; b.disabled = true;
  try {
    const cred = await auth.createUserWithEmailAndPassword(toEmail(u), pw);
    const batch = fs.batch();
    batch.set(fs.doc('meta/setup'), { superUid: cred.user.uid, at: Date.now() });
    batch.set(fs.collection('users').doc(cred.user.uid), { username: u, displayName: name || u, role: 'superadmin', disabled: false, createdAt: Date.now(), settings: defaults() });
    await batch.commit();
    await onAuth(cred.user);
  } catch (err) { msg.textContent = authErr(err); }
  b.disabled = false;
});
$$('[data-logout]').forEach(b => b.addEventListener('click', () => { if (pip) pip.close(); pushForget().finally(() => { auth && auth.signOut(); }); }));
$$('.pw-eye').forEach(b => b.addEventListener('click', () => { const i = b.previousElementSibling; i.type = i.type === 'password' ? 'text' : 'password'; b.setAttribute('aria-pressed', i.type === 'text'); }));

/* change own password */
$('#pwForm').addEventListener('submit', async e => {
  e.preventDefault();
  const cur = $('#pwOld').value, nw = $('#pwNew').value;
  if (nw.length < 8) { toast('كلمة السر الجديدة لازم تبقى ٨ حروف على الأقل'); return; }
  try {
    const u = auth.currentUser;
    await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, cur));
    await u.updatePassword(nw); e.target.reset(); toast('كلمة السر اتغيّرت');
  } catch (err) { toast(authErr(err)); }
});

/* biometric unlock (WebAuthn platform authenticator, kept on this device only) */
let bioOpen = false, hiddenAt = 0;
const bioKey = uid => 'fakkarni.bio.' + uid;
const bioOn = uid => { try { return !!localStorage.getItem(bioKey(uid)); } catch (e) { return false; } };
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const rnd = n => crypto.getRandomValues(new Uint8Array(n));
async function bioAvailable() { try { return !!(window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); } catch (e) { return false; } }
async function bioVerify(uid) {
  const id = localStorage.getItem(bioKey(uid)); if (!id) return false;
  const cred = await navigator.credentials.get({ publicKey: { challenge: rnd(32), rpId: location.hostname, allowCredentials: [{ type: 'public-key', id: unb64u(id), transports: ['internal'] }], userVerification: 'required', timeout: 60000 } });
  return !!cred && b64u(cred.rawId) === id;
}
function lockFor(user, p) {
  const name = p.displayName || p.username || '';
  $('#lockName').textContent = 'أهلاً ' + name; $('#lockAv').textContent = name.trim().charAt(0) || '؟';
  authScreen('lock'); setTimeout(() => $('#lockGo').click(), 250);
}
$('#lockGo').addEventListener('click', async () => {
  const u = auth && auth.currentUser, msg = $('[data-pane=lock] .auth-msg'); if (!u) return;
  msg.textContent = ''; $('#lockGo').classList.add('scan');
  try { if (await bioVerify(u.uid)) { bioOpen = true; await onAuth(u); return; } msg.textContent = 'مقدرناش نتأكد، جرّب تاني'; }
  catch (e) { msg.textContent = e && e.name === 'NotAllowedError' ? 'اتلغت. دوس على البصمة وجرّب تاني' : 'البصمة مش شغالة على الجهاز ده دلوقتي، ادخل بكلمة السر'; }
  finally { $('#lockGo').classList.remove('scan'); }
});
// lock again when the app comes back after 5 minutes in the background
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); return; }
  const u = auth && auth.currentUser;
  if (u && me && bioOn(u.uid) && hiddenAt && Date.now() - hiddenAt > 5 * 60e3) { bioOpen = false; onAuth(u).catch(() => {}); }
});
async function renderBio() {
  if (!me) return; const ok = await bioAvailable(); if (!me) return; $('#bioSet').hidden = !ok; if (!ok) return;
  const on = bioOn(me.uid);
  $('#bioTxt').textContent = on ? 'شغّال على الجهاز ده. كل ما تفتح البرنامج هيطلب البصمة أو الوش.' : 'افتح البرنامج على الجهاز ده بـ Face ID أو البصمة بدل كلمة السر';
  $('#bioBtn').textContent = on ? 'اقفله' : 'فعّل'; $('#bioSet').classList.toggle('on', on);
}
$('#bioBtn').addEventListener('click', async () => {
  if (!me) return;
  if (bioOn(me.uid)) { localStorage.removeItem(bioKey(me.uid)); toast('الدخول بالبصمة اتقفل على الجهاز ده'); renderBio(); return; }
  try {
    const cred = await navigator.credentials.create({ publicKey: {
      rp: { name: 'فكّرني', id: location.hostname }, challenge: rnd(32),
      user: { id: Uint8Array.from(me.uid, c => c.charCodeAt(0) & 255), name: me.username, displayName: me.displayName },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000, attestation: 'none' } });
    localStorage.setItem(bioKey(me.uid), b64u(cred.rawId)); bioOpen = true;
    toast('اتفعّل. المرة الجاية افتح بالبصمة أو الوش'); renderBio();
  } catch (e) { toast(e && e.name === 'NotAllowedError' ? 'اتلغى التفعيل' : 'الجهاز ده مش بيدعم الدخول بالبصمة'); }
});

/* forgot password: e-mail accounts get a reset link, username accounts ask the super admin */
$('#forgotLink').addEventListener('click', () => { $('#fgUser').value = $('#lUser').value; authScreen('forgot'); });
$('#fgBack').addEventListener('click', () => authScreen('login'));
$('#fgUser').addEventListener('input', () => { const v = $('#fgUser').value; $('#fgPhoneF').hidden = v.includes('@') && !v.endsWith('@' + DOMAIN); });
$('#forgotForm').addEventListener('submit', async e => {
  e.preventDefault(); const msg = $('#forgotForm .auth-msg'), raw = $('#fgUser').value.trim().toLowerCase(), b = e.submitter; if (b) b.disabled = true;
  msg.classList.remove('good');
  try {
    if (raw.includes('@') && !raw.endsWith('@' + DOMAIN)) {
      await auth.sendPasswordResetEmail(raw).catch(err => { if (!/user-not-found|invalid-email/.test(err.code || '')) throw err; });
      msg.textContent = 'لو الإيميل ده عليه حساب، هيوصله لينك تغيّر منه كلمة السر. بص في الـ Spam كمان.';
    } else {
      const u = cleanUser(raw.replace('@' + DOMAIN, '')), ph = waPhone($('#fgPhone').value);
      if (u.length < 3) { msg.textContent = 'اكتب اسم المستخدم صح'; return; }
      if (!ph) { msg.textContent = 'اكتب رقم موبايلك اللي عليه واتساب'; $('#fgPhone').focus(); return; }
      await fs.collection('resetRequests').add({ username: u, phone: ph, at: Date.now() });
      msg.textContent = 'طلبك وصل للأدمن، وهيبعتلك كلمة سر جديدة على واتساب.';
    }
    msg.classList.add('good');
  } catch (err) { msg.textContent = authErr(err); }
  finally { if (b) b.disabled = false; }
});
let resetReqs = [];
function renderResetReqs() {
  const box = $('#resetReqs'); if (!box) return; box.hidden = !resetReqs.length; if (!resetReqs.length) return;
  box.innerHTML = '<div class="row-between"><h2>طلبات «نسيت كلمة السر» <em>' + ar(resetReqs.length) + '</em></h2></div>' +
    (window.FAKKARNI_RESET_API ? '<p class="hint">اتأكد إن الرقم مطابق، وبعدين دوس «ابعت كلمة سر جديدة».</p>' : '<p class="hint">إعادة كلمة السر لسه مش متوصلة. كمّل خطوات Cloudflare علشان تقدر تبعت كلمة سر جديدة من هنا.</p>') +
    resetReqs.slice().sort((x, y) => y.at - x.at).map(q => { const u = allUsers.find(x => x.username === q.username);
      return '<div class="req" data-rid="' + esc(q.id) + '"><span class="req-ic">!</span><div><b>' + esc(u ? (u.displayName || u.username) : q.username) + '</b>' + (u ? ' <small dir="ltr">' + esc(q.username) + '</small>' : '') + '<small>' + (u ? '' : ' · مفيش حساب بالاسم ده') + ' · ' + new Date(q.at).toLocaleString('ar-EG', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }) + '</small>' + (u ? phoneCheck(u, q.phone) : '') + '</div>' +
      (u && window.FAKKARNI_RESET_API ? '<button type="button" class="btn primary sm" data-rsend>ابعت كلمة سر جديدة</button>' : '') + '<button type="button" class="btn ghost sm" data-rdone>تمام، اتحلّت</button></div>'; }).join('');
}
function phoneCheck(u, ph) {
  const saved = waPhone(u.phone || ''), asked = waPhone(ph || '');
  if (!asked) return '<span class="pc warn">مكتبش رقم</span>';
  if (!saved) return '<span class="pc warn">مفيش رقم محفوظ للحساب · كتب <b dir="ltr">' + esc(asked) + '</b></span>';
  return saved === asked ? '<span class="pc ok">✓ الرقم مطابق</span>' : '<span class="pc bad">✗ الرقم مش هو · كتب <b dir="ltr">' + esc(asked) + '</b></span>';
}
let rpUser = null, rpPhone = '';
function openReset(u, phone) {
  rpUser = u; rpPhone = waPhone(u.phone || '') || waPhone(phone || '');
  $('#rpTitle').textContent = 'كلمة سر جديدة لـ ' + (u.displayName || u.username);
  $('#rpCheck').innerHTML = phone !== undefined ? phoneCheck(u, phone) : '';
  $('#rpAsk').hidden = false; $('#rpDone').hidden = true; $('#rpErr').textContent = ''; $('#rpGo').disabled = false;
  const d = $('#rpDlg'); if (!d.open) d.showModal();
}
const resetErr = c => ({ 'no-api': 'إعادة كلمة السر لسه مش متوصلة بـ Cloudflare', forbidden: 'مالكش صلاحية تعمل ده', unauthenticated: 'ادخل تاني وجرّب', 'not-found': 'الحساب ده مش موجود', 'not-configured': 'الـ Worker ناقصه المفتاح أو الإعدادات' })[c] || 'حصلت مشكلة، جرّب تاني';
async function resetPassword(uid) {
  const api = window.FAKKARNI_RESET_API; if (!api) throw { code: 'no-api' };
  const t = await auth.currentUser.getIdToken();
  const res = await fetch(api, { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify({ uid }) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.password) throw { code: j.error || 'server' };
  return j.password;
}
const rpLink = () => { $('#rpWa').href = 'https://wa.me/' + waPhone($('#rpPhone').value) + '?text=' + encodeURIComponent($('#rpMsg').textContent); };
$('#rpGo').addEventListener('click', async () => {
  if (!rpUser) return; $('#rpGo').disabled = true; $('#rpErr').textContent = '';
  try {
    const pw = await resetPassword(rpUser.uid), who = rpUser.displayName || rpUser.username;
    $('#rpMsg').textContent = 'أهلاً ' + who + ' 👋\nدي كلمة سر جديدة لبرنامج فكّرني.\n\nادخل من اللينك ده:\n' + location.origin + '\n\nاسم المستخدم:\n' + rpUser.username + '\n\nكلمة السر المؤقتة:\n' + pw + '\n\nأول ما تدخل هيطلب منك تختار كلمة سر جديدة.';
    $('#rpPhone').value = rpPhone; rpLink(); $('#rpAsk').hidden = true; $('#rpDone').hidden = false; $('#rpWa').focus();
  } catch (err) { $('#rpErr').textContent = resetErr(err && err.code); $('#rpGo').disabled = false; }
});
$('#rpPhone').addEventListener('input', rpLink);
$('#rpCopy').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('#rpMsg').textContent); toast('الرسالة اتنسخت'); } catch (e) { toast('مقدرناش ننسخ، علّم على الرسالة وانسخها'); } });
$('#resetReqs').addEventListener('click', e => {
  const s = e.target.closest('[data-rsend]');
  if (s) { const q = resetReqs.find(x => x.id === s.closest('[data-rid]').dataset.rid), u = q && allUsers.find(x => x.username === q.username); if (u) openReset(u, q.phone); return; }
});
$('#resetReqs').addEventListener('click', e => { const b = e.target.closest('[data-rdone]'); if (!b) return; fs.collection('resetRequests').doc(b.closest('[data-rid]').dataset.rid).delete().catch(err => toast(authErr(err))); });

/* support chat: replies always appear as «الدعم الفني · بي نشتي»; who answered is never stored */
const SUP_FAQ = [
  ['إزاي أرفع ملف إكسل؟', 'من «رفع إكسل» في القايمة اختار الملف. البرنامج بيتعرّف على الأعمدة لوحده (الاسم، التاريخ، النوع…)، راجعها ودوس «استورد». ولو فيه صف فيه غلط تقدر تصلّحه من نفس الشاشة.'],
  ['نسيت كلمة السر', 'من شاشة الدخول دوس «نسيت كلمة السر؟» واكتب اسمك ورقم الواتساب، وهنبعتلك كلمة سر جديدة على واتساب. أول ما تدخل بيها هيطلب منك تغيّرها.'],
  ['التنبيهات مش بتوصل', 'افتح «الإعدادات» وشغّل «إشعارات سطح المكتب»، ولو المتصفح سألك اختار «Allow». على الموبايل ضيف البرنامج للشاشة الرئيسية من قايمة المتصفح علشان التنبيهات تشتغل أحسن.'],
  ['إزاي أفتح بالبصمة؟', 'من «الإعدادات» ← «حسابي» ← «الدخول بالبصمة أو الوش» ← «فعّل». بعد كده كل ما تفتح البرنامج على الجهاز ده هيطلب البصمة أو الوش.'],
  ['كلّم حد من الدعم', null]
];
let supMsgs = [], supLocal = [], supThreads = [], supSel = null, supSelMsgs = [], supUnsub = null, supInit = false, supSeenAdmin = {};
const supRef = uid => fs.collection('support').doc(uid);
function supBadge() {
  if (!me) return 0;
  if (me.role === 'superadmin') return supThreads.filter(t => t.unreadAdmin).length;
  const t = supThreads[0]; return t && t.unreadUser ? 1 : 0;
}
function supNotify(text) {
  toast(text, 'افتح', () => { location.hash = '#support'; });
  try { if (document.hidden && 'Notification' in window && Notification.permission === 'granted') new Notification('فكّرني · الدعم الفني', { body: text, icon: 'icons/pinshti-mark.png' }); } catch (e) {}
}
function supStart() {
  supMsgs = []; supLocal = []; supThreads = []; supSel = null; supSelMsgs = []; supInit = false;
  if (me.role === 'superadmin') {
    unsubs.push(fs.collection('support').onSnapshot(snap => {
      const prev = new Set(supThreads.filter(t => t.unreadAdmin).map(t => t.id + t.lastAt));
      supThreads = snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((x, y) => (y.lastAt || 0) - (x.lastAt || 0));
      if (supInit && supThreads.some(t => t.unreadAdmin && !prev.has(t.id + t.lastAt) && !(current === 'support' && supSel === t.id))) supNotify('رسالة جديدة في صندوق الدعم');
      supInit = true; renderNav(); if (current === 'support') renderSupport();
    }, () => {}));
  } else {
    unsubs.push(supRef(me.uid).onSnapshot(d => {
      const was = supThreads[0]; supThreads = d.exists ? [{ id: d.id, ...d.data() }] : [];
      const t = supThreads[0];
      if (t && t.unreadUser && supInit && (!was || was.lastAt !== t.lastAt) && current !== 'support') supNotify('رد جديد من الدعم الفني');
      supInit = true; renderNav(); if (current === 'support') { renderSupport(); supMarkRead(); }
    }, () => {}));
    unsubs.push(supRef(me.uid).collection('msgs').onSnapshot(snap => {
      supMsgs = snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((x, y) => x.at - y.at);
      if (current === 'support') renderSupport();
    }, () => {}));
  }
}
function supMarkRead() {
  if (!me) return;
  if (me.role === 'superadmin') { const t = supThreads.find(x => x.id === supSel); if (t && t.unreadAdmin) supRef(t.id).update({ unreadAdmin: false }).catch(() => {}); }
  else { const t = supThreads[0]; if (t && t.unreadUser) supRef(me.uid).update({ unreadUser: false }).catch(() => {}); }
}
const supTime = at => { const d = new Date(at), t = d.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' }); return iso(d) === todayIso() ? t : d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' }) + ' · ' + t; };
const supBubble = (m, adminView) => {
  const mine = adminView ? m.from === 'support' : m.from === 'user';
  const isSup = m.from === 'support' || m.from === 'bot';
  return '<div class="bub ' + (mine ? 'me' : 'them') + (isSup ? ' sup-side' : '') + (m.from === 'bot' ? ' bot' : '') + '">' +
    (isSup && !adminView ? '<img src="icons/pinshti-mark.png" alt="" class="bub-av" width="30" height="30">' : '') +
    '<div><p>' + esc(m.text).replace(/\n/g, '<br>') + '</p><small>' + (m.at ? supTime(m.at) : '') + (m.from === 'bot' ? ' · رد تلقائي' : '') + '</small></div></div>';
};
function renderSupport() {
  if (!me) return;
  const admin = me.role === 'superadmin';
  $('#supList').hidden = !admin; $('#supWrap').classList.toggle('admin', admin);
  $('#supWa').hidden = admin; $('#supFaq').hidden = admin;
  if (admin) {
    $('#supList').innerHTML = '<h2>صندوق الدعم</h2>' + (supThreads.length ? supThreads.map(t =>
      '<button type="button" class="sup-th' + (t.id === supSel ? ' on' : '') + (t.unreadAdmin ? ' new' : '') + '" data-th="' + esc(t.id) + '"><span class="av">' + esc((t.name || t.username || '؟').trim().charAt(0)) + '</span><span class="tx"><b>' + esc(t.name || t.username || '') + '</b><small>' + esc((t.lastFrom === 'support' ? 'أنت: ' : '') + (t.lastText || '')) + '</small></span><em>' + (t.lastAt ? supTime(t.lastAt) : '') + '</em></button>').join('')
      : '<p class="hint">لسه مفيش رسايل من العملاء.</p>');
    const t = supThreads.find(x => x.id === supSel);
    $('#supTitle').textContent = t ? (t.name || t.username) : 'اختار محادثة';
    $('#supSub').textContent = t ? '@' + (t.username || '') + ' · ردودك بتظهر باسم «الدعم الفني · بي نشتي»' : 'ردودك بتظهر للعميل باسم «الدعم الفني · بي نشتي» ولوجو الشركة بس';
    $('#supMsgs').innerHTML = t ? supSelMsgs.map(m => supBubble(m, true)).join('') : '<div class="sup-empty">اختار محادثة من القايمة</div>';
    $('#supForm').hidden = !t;
  } else {
    $('#supTitle').textContent = 'الدعم الفني · بي نشتي'; $('#supSub').textContent = 'متاحين ونرد عليك في أقرب وقت'; $('#supForm').hidden = false;
    const hello = { from: 'bot', text: 'أهلاً ' + (me.displayName || '') + ' 👋\nإحنا الدعم الفني بتاع بي نشتي. اختار سؤال من تحت أو اكتب مشكلتك، وهنرد عليك هنا.', at: 0 };
    const all = [...supMsgs, ...supLocal].sort((x, y) => x.at - y.at);
    $('#supMsgs').innerHTML = supBubble(hello) + all.map(m => supBubble(m)).join('');
    $('#supFaq').innerHTML = SUP_FAQ.map((f, i) => '<button type="button" class="chip" data-faq="' + i + '">' + f[0] + '</button>').join('');
  }
  const box = $('#supMsgs'); box.scrollTop = box.scrollHeight;
}
$('#supFaq').addEventListener('click', e => {
  const b = e.target.closest('[data-faq]'); if (!b) return; const f = SUP_FAQ[+b.dataset.faq];
  if (!f[1]) { $('#supText').value = 'محتاج أكلم حد من الدعم بخصوص: '; $('#supText').focus(); return; }
  const now = Date.now(); supLocal.push({ from: 'user', text: f[0], at: now, local: true }, { from: 'bot', text: f[1] + '\n\nلو لسه محتاج مساعدة اكتبلنا هنا.', at: now + 1 });
  renderSupport();
});
$('#supList').addEventListener('click', e => {
  const b = e.target.closest('[data-th]'); if (!b) return; supSel = b.dataset.th; supSelMsgs = [];
  if (supUnsub) supUnsub();
  supUnsub = supRef(supSel).collection('msgs').onSnapshot(snap => { supSelMsgs = snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((x, y) => x.at - y.at); if (current === 'support') renderSupport(); }, () => {});
  unsubs.push(() => { if (supUnsub) supUnsub(); supUnsub = null; });
  renderSupport(); supMarkRead(); $('#supText').focus();
});
$('#supText').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#supForm').requestSubmit(); } });
$('#supForm').addEventListener('submit', async e => {
  e.preventDefault(); const text = $('#supText').value.trim(); if (!text || !me) return;
  const admin = me.role === 'superadmin', uid = admin ? supSel : me.uid; if (!uid) return;
  const at = Date.now(); $('#supText').value = '';
  try {
    await supRef(uid).collection('msgs').add({ from: admin ? 'support' : 'user', text: text.slice(0, 2000), at });
    const head = { lastAt: at, lastText: text.slice(0, 120), lastFrom: admin ? 'support' : 'user' };
    if (admin) await supRef(uid).update({ ...head, unreadUser: true, unreadAdmin: false });
    else {
      await supRef(uid).set({ ...head, name: me.displayName || '', username: me.username || '', unreadAdmin: true, unreadUser: false });
      if (!supMsgs.some(m => m.from === 'support') && !supLocal.some(m => m.ack)) { supLocal.push({ from: 'bot', text: 'وصلت رسالتك ✓ هنرد عليك هنا في أقرب وقت، وهيجيلك تنبيه أول ما نرد.', at: at + 1, ack: true }); renderSupport(); }
    }
  } catch (err) { $('#supText').value = text; toast(authErr(err)); }
});

/* first login: the temporary password must be replaced */
function npCheck() {
  const n = $('#npNew').value, n2 = $('#npNew2').value;
  const ok = { len: n.length >= 8, mix: /[0-9]/.test(n) && /[^0-9]/.test(n), same: !!n && n !== lastPw, match: !!n && n === n2 };
  $$('#npRules [data-r]').forEach(li => li.classList.toggle('ok', ok[li.dataset.r]));
  return ok.len && ok.mix && ok.same && ok.match;
}
$('#npForm').addEventListener('input', npCheck);
$('#npForm').addEventListener('submit', async e => {
  e.preventDefault(); const msg = $('#npForm .auth-msg');
  if (!npCheck()) { msg.textContent = 'كلمة السر لسه مش مستوفية الشروط اللي تحت'; return; }
  const b = e.submitter; if (b) b.disabled = true; msg.textContent = '';
  try {
    const u = auth.currentUser;
    await u.updatePassword($('#npNew').value);
    await fs.collection('users').doc(u.uid).update({ mustChangePw: false, pwChangedAt: Date.now() });
    lastPw = ''; e.target.reset(); npCheck();
    await onAuth(u); toast('كلمة السر اتغيّرت، أهلاً بيك');
  } catch (err) {
    if (err && /requires-recent-login/.test(err.code || '')) { msg.textContent = 'ادخل تاني بكلمة السر المؤقتة علشان نكمّل'; setTimeout(() => auth.signOut(), 1800); }
    else msg.textContent = authErr(err);
  }
  if (b) b.disabled = false;
});

/* super admin: temporary passwords and the WhatsApp hand-off */
function genPw() {
  const L = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ', D = '23456789', all = L + D, rnd = new Uint32Array(10);
  for (;;) { crypto.getRandomValues(rnd); const p = [...rnd].map(x => all[x % all.length]).join(''); if (/[0-9]/.test(p) && /[a-z]/i.test(p)) return p; }
}
const waPhone = s => { let d = String(s || '').replace(/[^0-9]/g, ''); if (d.startsWith('00')) d = d.slice(2); if (/^0\d{10}$/.test(d)) d = '20' + d.slice(1); return d.length >= 10 ? d : ''; };
$('#nuPass').value = genPw();
$('#nuGen').addEventListener('click', () => { $('#nuPass').value = genPw(); });
$('#nuCopy').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('#nuMsg').textContent); toast('الرسالة اتنسخت'); } catch (e) { toast('مقدرناش ننسخ، علّم على الرسالة وانسخها'); } });
$('#nuAgain').addEventListener('click', () => { $('#nuDone').hidden = true; $('#newUserForm').hidden = false; $('#nuMsg').textContent = ''; $('#nuPass').value = genPw(); $('#nuName').focus(); });

/* super admin: users */
function renderUsers() {
  if (!me || me.role !== 'superadmin') { location.hash = '#home'; return; }
  const list = allUsers.slice().sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  $('#usersCount').textContent = ar(list.length) + ' حساب';
  renderResetReqs();
  $('#usersBody').innerHTML = list.map(u => '<tr data-uid="' + esc(u.uid) + '"><td><b>' + esc(u.displayName || u.username) + '</b></td><td dir="ltr" style="text-align:right">' + esc(u.username) + '</td><td>' +
    (u.role === 'superadmin' ? '<span class="pill" style="--c:var(--accent)">سوبر أدمن</span>' : '<span class="pill" style="--c:var(--sub)">مستخدم</span>') + '</td><td>' +
    (u.disabled ? '<span class="pill" style="--c:var(--red)">موقوف</span>' : u.mustChangePw ? '<span class="pill" style="--c:#F59E0B">لسه ما دخلش</span>' : '<span class="pill" style="--c:var(--green)">شغّال</span>') + '</td><td style="white-space:nowrap">' + (u.createdAt ? fmtDate(iso(new Date(u.createdAt))) : '') + '</td><td><div class="two-inline">' +
    (u.uid === me.uid ? '<small>ده انت</small>' :
      '<button type="button" class="btn ghost sm" data-u="toggle">' + (u.disabled ? 'فعّل' : 'وقّف') + '</button>' +
      (window.FAKKARNI_RESET_API ? '<button type="button" class="btn ghost sm" data-u="reset">كلمة سر جديدة</button>' : '') +
      '<button type="button" class="btn ghost sm" data-u="role">' + (u.role === 'superadmin' ? 'خليه مستخدم' : 'خليه سوبر أدمن') + '</button>') + '</div></td></tr>').join('');
}
$('#usersBody').addEventListener('click', async e => {
  const b = e.target.closest('[data-u]'); if (!b) return;
  const uid = b.closest('tr').dataset.uid, u = allUsers.find(x => x.uid === uid); if (!u) return;
  if (b.dataset.u === 'reset') { openReset(u); return; }
  const patch = b.dataset.u === 'toggle' ? { disabled: !u.disabled } : { role: u.role === 'superadmin' ? 'user' : 'superadmin' };
  try { await fs.collection('users').doc(uid).update(patch); toast('اتحفظ'); } catch (err) { toast(authErr(err)); }
});
$('#newUserForm').addEventListener('submit', async e => {
  e.preventDefault();
  const name = $('#nuName').value.trim(), u = cleanUser($('#nuUser').value), pw = $('#nuPass').value.trim(), role = $('#nuRole').value, phone = waPhone($('#nuPhone').value);
  if ($('#nuPhone').value.trim() && !phone) { toast('رقم الموبايل مش مظبوط'); return; }
  if (!validUser(u)) { toast('اسم المستخدم لازم يبقى بالإنجليزي، ٣ حروف على الأقل. مثلاً: sandra.hany'); $('#nuUser').focus(); return; }
  if (pw.length < 8) { toast('كلمة السر لازم تبقى ٨ حروف على الأقل'); return; }
  const b = e.submitter; b.disabled = true;
  // a second app instance creates the account without signing the admin out
  const sec = firebase.apps.find(a => a.name === 'creator') || firebase.initializeApp(window.FAKKARNI_FIREBASE, 'creator');
  try {
    const cred = await sec.auth().createUserWithEmailAndPassword(toEmail(u), pw);
    await fs.collection('users').doc(cred.user.uid).set({ username: u, displayName: name || u, role, disabled: false, mustChangePw: true, phone: phone || '', createdAt: Date.now(), createdBy: me.uid, settings: defaults() });
    await sec.auth().signOut();
    const who = name || u, text = 'أهلاً ' + who + ' 👋\nاتعملك حساب على برنامج فكّرني للتنبيهات.\n\nادخل من اللينك ده:\n' + location.origin + '\n\nاسم المستخدم:\n' + u + '\n\nكلمة السر المؤقتة:\n' + pw + '\n\nأول ما تدخل هيطلب منك تختار كلمة سر جديدة.';
    $('#nuDoneT').textContent = 'اتعمل حساب ' + who; $('#nuMsg').textContent = text;
    $('#nuWa').href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(text);
    e.target.reset(); $('#newUserForm').hidden = true; $('#nuDone').hidden = false; $('#nuWa').focus();
  } catch (err) { toast(authErr(err)); }
  b.disabled = false;
});

/* ---------- start ---------- */
applyTheme();
setInterval(() => { if (me) tick(); }, 30e3);
document.addEventListener('visibilitychange', () => { if (!document.hidden && me) { tick(); render(); } });
if (initFirebase()) auth.onAuthStateChanged(u => { onAuth(u).catch(err => { console.error(err); authScreen('login', authErr(err)); }); });
})();
