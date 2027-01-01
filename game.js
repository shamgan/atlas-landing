/* נוחתים באטלס: מהלך המשחק */
{
const app = $('#app'), live = $('#live');
const framed = (() => { try { return self !== top; } catch { return true; } })();
const KEY = 'nohatim-atlas-2', LET = ['א', 'ב', 'ג', 'ד'];
/* ניקוד: כל נחיתה 14 (צניחה 2, זיהוי 4, נימוק 1, מידע במפה 3, בחירת המפות 1, מיון 1, ניסוח 2), שאלת הבגרות 16.
   זיהוי יחידות נוף (צניחה, זיהוי ושאלת הבגרות) שווה 42 מתוך 100: מי שטועה בכולם מאבד יותר מ-40 */
const LAND_MAX = 14;
/* כל משחק יוצא במסלול אחר: סדר המקומות, פקודות הצניחה והחימום. שני המקומות הראשונים הם מאלה שבהם התשובה נבחרת ולא נכתבת */
const shuf = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]), rnd = n => Math.random() * n | 0;
const route = last => { const f = shuf([0, 1, 2, 3].filter(v => v !== last)).slice(0, 2); return [...f, ...shuf([0, 1, 2, 3, 4, 5].filter(v => !f.includes(v)))]; };
const fresh = (o = {}) => ({ ord: route(o.ord && o.ord[0]), open: o.open == null ? rnd(3) : (o.open + 1 + rnd(2)) % 3, g: o.g == null ? 0 : o.g + 1, name: '', mute: 0, warm: 0, step: 0, pts: 0, got: [], res: [], mm: 0, q: { k: '', miss: 0, x: [] }, st: { u: [0, 0], m: [0, 0], s: [0, 0], w: [0, 0] }, missSort: [], missU: [], seed: Math.random() * 1e9 | 0, nums: 0, fin: null, solo: {}, soloIn: 0, best: 0 });
let S = fresh();
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && Array.isArray(o.res)) S = { ...S, ...(o.ord ? {} : { ord: [0, 1, 2, 3, 4, 5], open: 0 }), ...o }; } catch {}
/* משחק המאפיינים שומר התקדמות נפרדת, ולא נוגע בציון של המשחק המלא */
const MAIN = { v: S }; let TR = { ...fresh(), tr: {}, dm: {}, seen: [], run: null };
try { const o = JSON.parse(localStorage.getItem(KEY + '-t')); if (o && o.tr) TR = { ...TR, ...o }; } catch {}
NUMS = S.nums;
const save = () => { try { localStorage.setItem(KEY + (S === TR ? '-t' : ''), JSON.stringify(S)); } catch {} };
const toMain = () => { if (S !== TR) return; MAIN.v.mute = S.mute; S = MAIN.v; save(); };
const total = () => S.res.reduce((a, r) => a + r.pts, 0) + (S.fin ? S.fin.pts : 0) + S.pts;
/* הטעויות נשמרות, כך שרענון של הדף לא מוחק אותן */
let PQ = {}; /* באימון לא נוגעים בהתקדמות */
const Q = k => { if (/^p\d/.test(k)) return PQ.k === k ? PQ : PQ = { k, miss: 0, x: [] }; if (S.q.k !== k) { S.q = { k, miss: 0, x: [] }; save(); } return S.q; };
/* סדר התשובות שונה אצל כל תלמיד, ונשמר גם אחרי רענון */
const mix = (key, a) => { let s = S.seed; for (const ch of key) s = (s * 31 + ch.charCodeAt(0)) >>> 0; const r = a.map((v, i) => i); for (let i = r.length - 1; i > 0; i--) { s = (s * 1664525 + 1013904223) >>> 0; const j = (s >>> 8) % (i + 1); [r[i], r[j]] = [r[j], r[i]]; } return r; };
/* הנחיתה במקום ה-i במסלול של המשחק הזה, עם אחת מפקודות הצניחה של האזור */
const LX = i => { const n = S.ord[i], L = LANDINGS[n], o = [L.jump, ...MORE_JUMPS.filter(j => j.r === L.id && (L.jump.id ? j.u === L.unit : j.u !== L.unit))]; return { ...L, help: i < 3 ? 2 : 1, jump: { ...o[mix('jump' + n, o)[0]], id: L.jump.id } }; };
const stat = (t, ok) => { S.st[t][1]++; if (ok) S.st[t][0]++; };

/* ---------- צלילים ---------- */
let AC;
const tone = (f, t = .12, type = 'sine', v = .12, at = 0) => {
  if (S.mute) return;
  try {
    AC ||= new (self.AudioContext || self.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime + at;
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + t);
    o.connect(g).connect(AC.destination); o.start(n); o.stop(n + t);
  } catch {}
};
const snd = { ok: () => { tone(620, .14); tone(930, .2, 'sine', .12, .1); }, no: () => tone(190, .25, 'triangle', .16), land: () => { tone(95, .28, 'sine', .3); tone(60, .3, 'sine', .3, .03); }, flip: () => tone(420, .06, 'triangle', .06) };

/* ---------- מסגרת המסך ---------- */
const SPK = m => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9Z" fill="#0c4a6b"/>${m ? '<path d="m16 9 6 6M22 9l-6 6" stroke="#b3261e" stroke-width="2.400"/>' : '<path d="M16 8c2 2 2 6 0 8M19 5c4 4 4 10 0 14" fill="none" stroke="#0c4a6b" stroke-width="2"/>'}</svg>`;
const HOME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 12h3v9h5v-6h4v6h5v-9h3Z" fill="#0c4a6b"/></svg>';
const QM = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#0c4a6b"/><text x="12" y="17.500" text-anchor="middle" font-size="16" font-weight="800" font-family="Assistant" fill="#fff">?</text></svg>';
const WIDE = '(orientation:landscape) and (min-width:860px),(orientation:landscape) and (min-width:560px) and (max-height:520px)';
const hud = t => `<div class="hud"><span>${t}</span><span class="sp"></span><span class="pts">${total()} נק'</span><button id="hm" aria-label="למסך הפתיחה, ההתקדמות נשמרת">${HOME}</button><button id="hlp" aria-label="דף הסיכום">${QM}</button><button id="mute" aria-label="${S.mute ? 'הפעלת צליל' : 'השתקת צליל'}">${SPK(S.mute)}</button></div>`;
const pts = () => { const h = $('.pts'); if (h) h.textContent = total() + " נק'"; };
/* ---------- כל מסך נכנס בחלון בלי גלילה ----------
   השאלה מקבלת את הגובה שהיא צריכה, והמפה את כל השאר. אם אין מספיק מקום, הטקסט והרווחים קטנים במעט (--f). */
let SC = null, busy = 0;
const setF = f => app.style.setProperty('--f', f.toFixed(3));
function fit() {
  if (busy) return; busy = 1; try { $('.play') ? fitPlay() : fitPage(); } finally { busy = 0; }
}
function fitPage() {
  const el = app.firstElementChild, H = app.clientHeight, W = app.clientWidth; if (!el) return;
  const top = W > H ? Math.max(.95, Math.min(W / 1000, H / 560)) : Math.max(.95, Math.min(W / 390, H / 690));
  for (let f = top; ; f -= .04) { setF(f); const s = $('.sheet', el), ok = el.scrollHeight <= H + 1 && el.scrollWidth <= W + 1 && (!s || s.scrollHeight <= Math.min(H, s.clientHeight) + 1); if (ok || f < .74) break; }
}
function fitPlay() {
  const p = $('.panel'), c = $('.mapcol'), b = $('.mapbox'), H = app.clientHeight, W = app.clientWidth, wide = matchMedia(WIDE).matches;
  const nx = $('.fbwrap #next'), dn = !!nx, wr = !dn && !!$('.fbwrap'); p.classList.toggle('done', dn); p.classList.toggle('wrong', wr); p.classList.remove('scrolls', 'full');
  if (!SC || SC.W !== W || SC.H !== H) SC = { W, H, m: 1e4, f: 9 };
  const sb = $('.scale'); let ex = sb ? sb.offsetWidth + 6 : 0; const put = m => { MAPW = Math.round(m); if (b) { b.style.width = MAPW + 'px'; if (sb) sb.style.height = wide ? MAPW + 'px' : ''; } c.classList.toggle('small', m < 260); };
  const of = c.classList.contains('off'); c.classList.remove('off');
  if (wide) {
    const phone = H < 521, fs = phone ? 12.5 : Math.max(13, Math.min(40, H / 50)); if (sb) { sb.style.fontSize = fs + 'px'; sb.style.width = fs * 2.8 + 'px'; ex = sb.offsetWidth + 6; }
    const big = Math.min(H - (phone ? 12 : 24), W * (phone ? .46 : .56) - ex); put(big);
    const top = Math.min(SC.f, Math.max(.95, Math.min(H / 450, (W - big - ex) / 400)));
    /* במסך רחב ונמוך: אם השאלה לא נכנסת ליד המפה, והמפה לא נחוצה לה, השאלה מקבלת את כל הרוחב */
    const fits = (lo, full) => { c.classList.toggle('off', full); p.classList.toggle('full', full); for (let f = top; f > lo; f -= .03) { setF(f); if (p.scrollHeight <= H + 1 && p.scrollWidth <= p.clientWidth + 1) { if (!dn && !wr) SC.f = f; return true; } } return false; };
    const gone = c.classList.contains('gone'), free = c.classList.contains('loose') || $('.help');
    if (gone || free && SC.full || !fits(free ? .8 : .69, false)) { if (gone || free) { SC.full = 1; if (!fits(.69, true)) p.classList.add('scrolls'); } else if (!phone || ![.38, .31].some(s => { put(Math.min(big, W * s - ex)); return fits(.69, false); })) p.classList.add('scrolls'); }
    return;
  }
  if (sb) { const fs = W < 600 ? 0 : Math.min(40, W / 46); sb.style.fontSize = fs ? fs + 'px' : ''; sb.style.width = fs ? fs * 2.8 + 'px' : ''; ex = sb.offsetWidth + 6; }
  const nat = () => { p.style.flex = 'none'; const h = p.offsetHeight; p.style.flex = ''; return h; }, Mw = W - 16 - ex, loose = c.classList.contains('loose');
  const top = Math.min(SC.f, Math.max(.95, Math.min(W / 390, H / 690))), low = .8; let f, P, m = -1;
  const sig = `${top}|${dn}|${wr}|${ex}|${!!$('.help')}`; if (SC.sig === sig && SC.P === nat()) { c.classList.toggle('off', of); return; }
  for (const [t, lo] of (W < 600 ? [] : [.47, .4, .33].map(t => [t, top * .82])).concat([.47, .4, .33, .26].map(t => [t, low]))) { for (f = top; f >= lo - .001; f -= .04) { setF(f); P = nat(); const r = H - P - 16; if (r >= Math.min(Mw, t * H)) { m = Math.min(Mw, r); break; } } if (m > 0) break; }
  if (m < 0) {
    for (f = top; f >= low - .001; f -= .04) { setF(f); P = nat(); if (loose ? P <= H : H - P - 16 >= 130) break; }
    if (f < low) { f = low; setF(f); P = nat(); } m = Math.min(Mw, H - P - 16);
  }
  if (c.classList.contains('gone') || loose && m < Math.min(Mw, .3 * H) || m < 90) { c.classList.add('off'); if (loose) { for (f = top; f >= low - .001; f -= .04) { setF(f); P = nat(); if (P <= H) break; } } if (P > H + 1) p.classList.add('scrolls'); }
  if (!dn && !wr) { SC.m = m; SC.f = f; } else m = Math.min(m, SC.m);
  put(m); SC.sig = sig; SC.P = nat();
}
const mo = new MutationObserver(() => fit());
new ResizeObserver(() => { SC = null; fit(); }).observe(app);
document.fonts?.ready.then(() => { SC = null; fit(); });
const shell = () => { if (!$('.play')) { app.innerHTML = '<div class="play"><div class="mapcol"></div><section class="panel"></section></div>'; mo.disconnect(); mo.observe($('.panel'), { childList: true, subtree: true }); } enter(); };
/* דף הסיכום: 2 פתוח, 1 נפתח אחרי ניסיון ראשון, 0 סגור */
let HM = 2; const CLOSED = { 1: 'נסו קודם לבד. הסיכום ייפתח אחרי הניסיון הראשון.', 0: 'בשאלת הבגרות עובדים רק עם המפה. הסיכום ייפתח שוב בסוף.' };
/* הקשה כפולה לא נספרת כתשובה במסך הבא */
const hold = e => { e.style.pointerEvents = 'none'; setTimeout(() => e.style.pointerEvents = '', 420); };
const panel = (html, mode) => {
  if (mode != null) HM = mode; const p = $('.panel'); SC = null; p.className = 'panel'; p.innerHTML = html; $('#hm').onclick = () => S === TR ? traits() : home(); hold(p);
  $('#mute').onclick = e => { S.mute = +!S.mute; save(); if (S.mute && typeof DROP !== 'undefined') DROP.hush(); const m = e.currentTarget; m.innerHTML = SPK(S.mute); m.setAttribute('aria-label', S.mute ? 'הפעלת צליל' : 'השתקת צליל'); };
  $('#hlp').onclick = () => { if ($('.help')) return $('.back').click(); HM === 2 || (HM === 1 && (S.q.miss || $('#next'))) ? help() : tip(CLOSED[HM]); };
  const h = $('h2', p); if (h) { h.tabIndex = -1; h.style.outline = 'none'; h.focus({ preventScroll: true }); }
  fit();
};
const say = t => { live.textContent = ''; setTimeout(() => live.textContent = t, 60); };
const NOTE = '<svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="12" fill="#8a6a00"/><path d="M13 6v9M13 18v3" stroke="#fff" stroke-width="3"/></svg>';
/* משוב: ok 1 נכון, 0 טעות, 2 הערה בלי טעות */
function fb(ok, text, next, lab = 'המשך') {
  $('.fbwrap')?.remove(); const d = document.createElement('div'); d.className = 'fbwrap';
  const link = ok === 0 && !next && HM > 0 ? ' <button class="ghost lnk" id="tohelp">לדף הסיכום</button>' : '';
  d.innerHTML = `<div class="fb ${['n', 'y', 'i'][ok]}">${[NO, YES, NOTE][ok]}<span>${text}${link}</span></div>${next ? `<button class="cta" id="next">${lab}</button>` : ''}`;
  const mi = $('.panel > .mini'); mi ? mi.before(d) : $('.panel').append(d); say((ok === 1 ? 'נכון. ' : ok ? '' : 'לא מדויק. ') + text.replace(/<[^>]+>/g, '')); ok === 1 ? snd.ok() : ok ? snd.flip() : snd.no();
  if (next) { $('#next').onclick = next; hold($('#next')); } const l = $('#tohelp'); if (l) l.onclick = () => help(); fit();
}
const note = t => fb(2, t);
/* הערה קצרה למעלה, בלי לגעת במשוב ובכפתור ההמשך */
const tip = t => { const old = $('.tip'); old?.remove(); if (old && old.textContent.trim() === t) return; $('.hud').insertAdjacentHTML('afterend', `<div class="fb i tip">${NOTE}<span>${t}</span></div>`); say(t); snd.flip(); fit(); };
/* כפתור "חזרה" של הטלפון מחזיר למסך הפתיחה ולא סוגר את המשחק */
let inside = 0; const enter = () => { if (!inside) { inside = 1; try { history.pushState({ g: 1 }, ''); } catch {} } };
addEventListener('popstate', () => { if (inside) { inside = 0; home(); } });

/* ---------- הכרזה כחתך, ודף הסיכום ---------- */
const PX = [['coast', 372, 597, ['מישור', 'חוף']], ['plain', 597, 797, ['מישור']], ['low', 797, 1041, ['שפלה']], ['plat', 1041, 1301, ['רמה']], ['mount', 1301, 1583, ['הר /', 'רכס']], ['valley', 1583, 1800, ['עמק /', 'עמק נהר']]];
/* חתך סכמטי בקנה מידה גובה אחיד: 0 מטר בשורה 850, וכל 100 מטר הם 30 יחידות */
const PATH = 'M372 849L597 840C680 836 740 818 797 790C870 768 930 745 975 724S1030 703 1041 700C1052 660 1066 646 1100 643C1160 638 1215 640 1262 634C1292 626 1330 545 1370 490C1405 440 1435 400 1467 400C1500 400 1515 440 1540 495C1570 565 1590 660 1612 735C1625 785 1640 812 1660 812C1690 810 1702 770 1718 705C1735 630 1745 540 1765 500L1800 460';
const HT = { coast: '0-200', plain: '0-200', low: '200-500', plat: '500-1000', mount: 'מעל 1000', valley: 'משתנה' };
let sid = 0;
const strip = (on, tap) => { const z = ++sid, y = h => 850 - h * .3; return `<svg class="strip" viewBox="160 352 1648 690" role="${tap ? 'group' : 'img'}" aria-label="חתך של שש יחידות הנוף, עם הגובה במטרים"><defs>${PX.map(p => `<clipPath id="c${z}_${p[0]}"><rect x="${p[1]}" y="352" width="${p[2] - p[1]}" height="498"/></clipPath>`).join('')}</defs>${[0, 200, 500, 1000, 1500].map(h => `<path d="M372 ${y(h)}H1800" stroke="#7fa3b5" stroke-width="3" stroke-dasharray="10 10"/><text x="352" y="${y(h) + (h ? 18 : 12)}" text-anchor="start" direction="rtl" font-size="54" font-weight="700" font-family="Assistant" fill="#2f4f61">${h} מ'</text>`).join('')}${PX.map(p => `<g opacity="${on && on !== p[0] ? .34 : 1}"><path d="${PATH}V850H372Z" clip-path="url(#c${z}_${p[0]})" fill="${UNITS[p[0]].c}"/><path d="${PATH}" clip-path="url(#c${z}_${p[0]})" fill="none" stroke="#4a2408" stroke-width="12"/>${p[3].map((t, i) => `<text x="${(p[1] + p[2]) / 2}" y="${p[3].length > 1 ? 902 + i * 55 : 930}" text-anchor="middle" font-size="60" font-weight="800" font-family="Assistant" fill="#0d2f42">${t}</text>`).join('')}<text x="${(p[1] + p[2]) / 2}" y="1022" text-anchor="middle" font-size="52" font-weight="700" font-family="Assistant" fill="#8a3b00" ${/\d-/.test(HT[p[0]]) ? 'direction="ltr"' : ''}>${HT[p[0]]}</text></g>`).join('')}<rect x="360" y="842" width="18" height="10" fill="#3b93c9"/>${tap ? PX.map(p => `<rect data-h="${p[0]}" tabindex="0" role="button" aria-label="${UNITS[p[0]].n}, גובה ${HT[p[0]]} מטר" x="${p[1]}" y="352" width="${p[2] - p[1]}" height="690" fill="transparent"/>`).join('') : ''}</svg>`; };
const taps = (root, f) => $$('[data-h]', root).forEach(b => { b.onclick = () => f(b.dataset.h); b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(b.dataset.h); } }; });
/* הסיכום נפתח במקום השאלה, מתחת למפה, והשאלה נשמרת כמו שהייתה */
function help(tab = 'u', on) {
  const p = $('.panel'); let d = $('.help', p); if (!d) { d = document.createElement('div'); d.className = 'help'; p.append(d); p.classList.add('helping'); }
  d.innerHTML = helpHTML(tab, on) + '<button class="cta back">חזרה לשאלה</button>';
  $$('[data-t]', d).forEach(b => b.onclick = () => help(b.dataset.t)); taps(d, u => help('u', u));
  $('.back', d).onclick = () => { d.remove(); p.classList.remove('helping'); SC = null; fit(); $('#hlp')?.focus({ preventScroll: true }); }; fit();
}
function helpHTML(tab, on) {
  const T = [['u', 'יחידות נוף'], ['p', 'פיזיים'], ['h', 'אנושיים']];
  return `<div class="tabs" role="tablist">${T.map(t => `<button role="tab" data-t="${t[0]}" aria-selected="${tab === t[0]}">${t[1]}</button>`).join('')}</div>${tab === 'u' ? `${strip(on, 1)}<p class="hd"><b>${on ? UNITS[on].n : 'הקישו על יחידת נוף'}</b>${on ? UNITS[on].d : 'יחידות נוף: חלוקה של פני השטח לאזורים בעלי מאפיינים דומים. ים ומדבר אינם יחידות נוף.'}</p>` : `<p class="sub"><b>${tab === 'p' ? 'מאפיינים פיזיים: טבעי, ללא מעורבות האדם' : 'מאפיינים אנושיים: מעשה ידי האדם'}</b></p><ul class="tr ${tab}">${TRAITS[tab].map(t => `<li><b>${t[0]}:</b> ${t[1]}. <small>מפה ${t[2]}</small></li>`).join('')}</ul>`}`;
}

/* ---------- רכיבי שאלה ---------- */
/* בחירה אחת. o: [טקסט, נכון, משוב]. done(משוב, כמה טעויות) */
function choose(key, o, done, { once, onMiss } = {}) {
  const q = Q(key), bs = $$('[data-o]');
  q.x.forEach(i => { const b = bs.find(b => +b.dataset.o === i); if (b) { b.disabled = true; b.classList.add('bad'); } });
  bs.forEach(b => b.onclick = () => {
    const i = +b.dataset.o, r = o[i]; if (b.disabled) return;
    if (r[1]) { bs.forEach(x => x.disabled = true); b.classList.add('good'); done(r[2], q.miss); }
    else if (once) { bs.forEach((x, n) => { x.disabled = true; if (o[+x.dataset.o][1]) x.classList.add('good'); }); b.classList.add('bad'); q.miss++; done(r[2], q.miss, 1); }
    else { b.disabled = true; b.classList.add('bad'); q.miss++; q.x.push(i); save(); onMiss ? onMiss(i, q.miss) : fb(0, r[2]); }
  });
}
const sw = o => o.startsWith('clim:') ? CLIM[o.slice(5)] : o.startsWith('land:') ? LAND[o.slice(5)] : [o, null];
const optHTML = (o, key) => `<div class="opts" style="--n:${o.length}" role="group" aria-label="אפשרויות">${mix(key, o).map((i, n) => { const [t, c] = sw(o[i][0]); return `<button class="opt" data-o="${i}">${c ? `<span class="sw" style="background:${c}"></span>` : `<span class="no">${LET[n]}'</span>`}<span>${t}</span></button>`; }).join('')}</div>`;
/* שורות, ובכל שורה בחירה אחת. בדיקה אחת לכולן. done(כמה נכונות) */
function rows(list, lab, done, cls = '') {
  const pick = list.map(() => -1), d = document.createElement('div'); d.className = `rows ${cls}${list[0].o.length > 2 ? ' four' : ''}`;
  d.innerHTML = list.map((r, i) => `<div class="row"><p>${r.t}</p><div class="seg">${r.o.map((t, j) => `<button data-r="${i}" data-j="${j}">${t}</button>`).join('')}</div></div>`).join('') + `<button class="cta" id="chk" disabled>${lab}</button>`;
  const mi = $('.panel > .mini'); mi ? mi.before(d) : $('.panel').append(d);
  $$('[data-r]', d).forEach(b => b.onclick = () => { const i = +b.dataset.r; pick[i] = +b.dataset.j; $$(`[data-r="${i}"]`, d).forEach(x => x.classList.toggle('sel', x === b)); $('#chk').disabled = pick.includes(-1); $('.fbwrap')?.remove(); snd.flip(); });
  $('#chk').onclick = () => {
    const ok = list.map((r, i) => pick[i] === r.a); $('#chk').remove();
    $$('.row', d).forEach((w, i) => { $$('button', w).forEach((b, j) => { b.disabled = true; b.classList.remove('sel'); if (j === list[i].a) b.classList.add('good'); else if (j === pick[i]) b.classList.add('bad'); }); w.insertAdjacentHTML('beforeend', `<p class="why ${ok[i] ? '' : 'w'}">${ok[i] ? '' : 'כדאי לשים לב: '}${list[i].n}</p>`); });
    done(ok);
  };
}
/* הרכבת משפט: בוחרים חלק אחד בכל פעם. הקשה על חלק במשפט פותחת אותו שוב */
function build(key, R, done) {
  const q = Q(key), pick = R.map(() => -1), bad = new Set(), d = document.createElement('div'); d.className = 'bld'; $('.panel').append(d); let at = 0;
  const draw = end => {
    const i = at;
    d.innerHTML = `<div class="sent" aria-live="polite">${R.map((r, n) => `<button data-p="${n}" class="${n === i ? 'on' : ''} ${pick[n] >= 0 ? 'full' : ''} ${end ? 'good' : bad.has(n) ? 'bad' : ''}" ${end ? 'disabled' : ''}>${pick[n] < 0 ? `חלק ${n + 1}: ${n === i ? 'בחרו למטה' : '...'}` : r[pick[n]][0]}</button>`).join('')}</div>${end ? '' : i < 0 ? '<p class="sub">אפשר להקיש על חלק במשפט כדי להחליף אותו.</p><button class="cta" id="chk">לבדיקה</button>' : `<div class="opts" style="--n:${R[i].length}" role="group" aria-label="חלק ${i + 1} של המשפט">${mix(key + i, R[i]).map(j => `<button class="opt ${pick[i] === j ? bad.has(i) ? 'bad' : 'sel' : ''}" data-r="${i}" data-j="${j}"><span>${R[i][j][0]}</span></button>`).join('')}</div>`}`;
    $$('[data-p]', d).forEach(b => b.onclick = () => { at = +b.dataset.p; draw(); snd.flip(); });
    $$('[data-r]', d).forEach(b => b.onclick = () => { pick[i] = +b.dataset.j; bad.delete(i); $('.fbwrap')?.remove(); at = pick.findIndex((v, n) => v < 0 || bad.has(n)); draw(); hold(d); snd.flip(); });
    const c = $('#chk'); if (c) c.onclick = () => {
      R.forEach((r, n) => { if (!r[pick[n]][1]) bad.add(n); });
      if (!bad.size) { draw(1); return done(R.map((r, n) => r[pick[n]][0]).join(' '), q.miss); }
      q.miss++; save(); at = [...bad][0]; draw(); fb(0, [...bad].map(n => R[n][pick[n]][2]).join(' '));
    };
  };
  draw();
}
/* כתיבה חופשית עם בדיקה במכשיר. שום דבר לא נשלח */
function write(key, P, done) {
  const q = Q(key), d = document.createElement('div'); d.className = 'bld';
  d.innerHTML = `<textarea id="tx" aria-label="התשובה שלי">${esc(q.t || '')}</textarea><button class="cta" id="chk">לבדיקה</button>`; $('.panel').append(d);
  const T = $('#tx'), C = $('#chk'), en = () => { C.disabled = T.value.trim().length < 6; }; en(); T.oninput = () => { q.t = T.value; save(); en(); };
  C.onclick = () => {
    const t = T.value.replace(/[״"'׳]/g, '').replace(/[-־]/g, ' ').replace(/\s+/g, ' ').trim(), ok = r => typeof r === 'function' ? r(t) : r.test(t), has = P.need.filter(n => ok(n[1])), no = P.need.filter(n => !ok(n[1])), bad = P.bad.filter(b => ok(b[0]));
    if (t.split(' ').length < 3) bad.unshift([0, 'כתבו משפט שלם.']);
    const end = (r, x) => { T.disabled = true; C.remove(); $('#alt')?.remove(); done(T.value.trim(), r, x); };
    if (!no.length && !bad.length) return end(q.miss, `יש במשפט: ${P.need.map(n => n[0]).join(', ')}. ${typeof P.ok === 'function' ? P.ok(t) : P.ok}`);
    q.miss++; q.part = has.length; save();
    /* למי שכתב נכון במילים שהבדיקה לא מכירה: משווים לבד לדוגמה */
    if (!$('#alt')) C.insertAdjacentHTML('afterend', '<button class="ghost" id="alt">כתבתי את זה במילים אחרות</button>');
    $('#alt').onclick = () => end(q.part ? 'alt' : 'none', `השוו את המשפט שלכם לדוגמה: ${P.model}`);
    fb(0, `${has.length ? `יש במשפט: ${has.map(n => n[0]).join(', ')}. ` : ''}${bad.map(b => b[1]).join(' ')} ${no.length ? `לא מצאנו במשפט: ${no.map(n => n[0]).join(', ')}.` : ''} תקנו ובדקו שוב.`);
  };
}

/* ---------- פתיחה ---------- */
function home() {
  loop++; toMain();
  /* כל עוד לא נחתו אפילו פעם אחת, כל כניסה מהמסך הזה יוצאת למסלול אחר */
  if (!S.res.length && !S.step && !S.pts && !S.q.miss && !S.fin) { const f = fresh(S); S.ord = f.ord; S.open = f.open; S.seed = f.seed; }
  const n = S.res.length, started = S.warm || n || S.step, done = S.fin && S.fin.done;
  app.innerHTML = `<div class="home"><div class="hero"><h1>נוחתים באטלס</h1><p><b>מטרת המשחק: לימוד של יחידות נוף באטלס, ושל המאפיינים הפיזיים והאנושיים שלהן.</b></p><p class="how">צונחים בשש נקודות בעולם, מזהים, מוצאים במפות ומנסחים תשובה.</p><div class="para">${(typeof DROP !== 'undefined' && DROP.hero()) || PARA}</div></div>
<div class="sheet">${started ? `<div class="stamps" aria-label="הנחיתות שלי">${S.ord.map((n, i) => [LX(i), i]).map(([l, i]) => S.res[i] ? `<button data-c="${i}" class="${UNITS[l.unit].k ? 'dk' : ''}" style="background:${UNITS[l.unit].c};border-color:${UNITS[l.unit].c}" aria-label="תעודת הזהות של ${esc(l.full || l.place)}">${S.res[i].pts}</button>` : `<span>${i + 1}</span>`).join('')}</div>` : ''}
<div class="nm"><label for="nm">שם לתעודה</label><input id="nm" maxlength="40" autocomplete="off" placeholder="לא חובה" value="${esc(S.name)}"></div>
<button class="cta" id="go">${done ? 'לתעודה שלי' : n >= 6 ? 'לשאלת הבגרות' : S.warm ? `ממשיכים לנחיתה ${Math.min(6, n + 1)}` : 'למשחק המלא'}</button>
<div class="direct"><b>או ישר אל:</b><button class="sec" id="trt">מאפיינים</button><button class="sec" id="prac">צניחות</button><button class="sec" id="sum">דף הסיכום</button></div>
<p class="credit">המשחק נבנה ופותח על ידי נדב שמגר בעזרת בינה מלאכותית</p>
<div class="links"><button class="ghost" id="abt">על המשחק</button>${started ? '<button class="ghost" id="re">משחק חדש</button>' : ''}</div></div></div>`;
  $('#nm').oninput = e => { S.name = e.target.value; save(); };
  $('#go').onclick = () => { snd.flip(); done ? cert() : !S.warm ? warm() : n >= 6 ? final() : land(); };
  $('#trt').onclick = traits; $('#prac').onclick = practice; $('#sum').onclick = () => summary(); $('#abt').onclick = about;
  $$('[data-c]').forEach(b => b.onclick = () => { shell(); idCard(+b.dataset.c, home, 'חזרה'); });
  const re = $('#re'); if (re) re.onclick = () => { if (re.dataset.y) { if (Date.now() - re.dataset.y < 700) return; const { name, mute, best, nums } = S; S = MAIN.v = { ...fresh(S), name, mute, best, nums }; save(); home(); } else { re.dataset.y = Date.now(); re.textContent = 'למחוק ולצאת במסלול חדש? לחצו שוב'; } };
  fit(); const hero = $('.hero'); hero.prepend(globe.cv); globe.cv.style.opacity = 1;
  const put = () => { const w = hero.clientWidth, h = hero.clientHeight, p = $$('.hero p').filter(x => x.offsetHeight).pop(), top = p.offsetTop + p.offsetHeight + 12, r = w > h ? Math.max(h * .3, Math.min(w * .42, (h - top) * .72)) : w * .52; globe.set({ R: r * 2 / Math.min(w, h), cx: w > h ? .5 : .55, cy: 1 - (top + r) / h }); };
  globe.wait.then(ok => { if (!$('.hero')) return; if (!ok) { hero.style.background = `#58aadc url(${M.img.globe}) 55% 100%/260% no-repeat`; globe.cv.remove(); return; } put(); globe.set({ lon: .55, lat: .42 }); globe.draw(); if (!calm) run(t => { if (!$('.hero')) return false; put(); globe.set({ lon: .55 + t * .05, lat: .42 }); globe.draw(); }); });
}
function summary(tab = 'u', on) {
  loop++; enter(); app.innerHTML = `<div class="page"><h1>דף הסיכום</h1>${helpHTML(tab, on)}<button class="cta back">למסך הפתיחה</button></div>`;
  $$('[data-t]').forEach(b => b.onclick = () => summary(b.dataset.t)); taps(app, u => summary('u', u)); $('.back').onclick = home; fit();
}
function about() {
  loop++; enter(); app.innerHTML = `<div class="page"><h1>על המשחק</h1><p>המשחק נבנה ופותח על ידי נדב שמגר בעזרת בינה מלאכותית.</p><p>כדאי לפתוח לידכם את האטלס. בסוף המשחק המלא מקבלים תעודה עם ציון.</p><p>המשחק לא אוסף מידע, וההתקדמות נשמרת רק במכשיר הזה.</p><p>המפות צוירו למשחק מנתונים פתוחים (NASA, NOAA, Natural Earth, מודל הלוחות PB2002 ומיפוי קפן-גייגר). המפות הכלכליות ומפת המשקעים סכמטיות, והרי האפלצ'ים מצוירים ברכס רציף.</p><label class="chk"><input type="checkbox" id="nb" ${S.nums ? 'checked' : ''}>מספרי גובה על המפה, למי שמתקשה להבדיל בין הצבעים</label><button class="cta back">למסך הפתיחה</button></div>`;
  $('#nb').onchange = e => { NUMS = S.nums = +e.target.checked; save(); }; $('.back').onclick = home; fit();
}

/* ---------- משחק ישיר: מאפיינים של יחידות הנוף ----------
   בוחרים תחום (פיזי או אנושי) או יחידת נוף. התחום כתוב בכל מסך, ליד השאלה */
const TMAX = 6, DN = { p: 'מאפיינים פיזיים', h: 'מאפיינים אנושיים' }, DD = { p: 'טבעי, ללא מעורבות האדם', h: 'מעשה ידי האדם' };
const DL = { p: 'גובה, מחצבים, נהרות, אקלים, גיאולוגיה', h: 'התיישבות, תחבורה, ניצול נהרות, פעילות כלכלית' };
function traits() {
  loop++; if (S !== TR) { TR.mute = S.mute; MAIN.v = S; S = TR; } enter(); const mid = (m, k) => S.run && S.run.mode === m && S.run.key === k && S.run.at;
  app.innerHTML = `<div class="page"><h1>מאפיינים של יחידות נוף</h1><p class="q"><b>באיזה תחום תרצו לשחק?</b></p><div class="doms">${['p', 'h'].map(d => `<button class="dom ${d}" data-d="${d}"><b>${DN[d]}</b><span>${DD[d]}</span><small>${DL[d]}</small>${mid('d', d) ? '<em>באמצע</em>' : S.dm[d] ? `<em>השיא: ${S.dm[d]} מתוך 10</em>` : ''}</button>`).join('')}</div><p class="q"><b>או לפי יחידת נוף, בשני התחומים</b></p><div class="tiles">${LANDINGS.map((l, i) => { const U = UNITS[l.unit], r = S.tr[i]; return `<button class="tile ${U.k ? 'dk' : ''}" data-u="${i}" style="background:${U.c}"><b>${U.n}</b><span>${esc(l.place)}</span>${mid('u', i) ? '<em>באמצע</em>' : r ? `<em>${r.pts} מתוך ${TMAX}</em>` : ''}</button>`; }).join('')}</div><button class="sec" id="mixq">מיון מהיר: פיזי או אנושי?</button><button class="ghost back">למסך הפתיחה</button></div>`;
  $$('[data-d]').forEach(b => b.onclick = () => { snd.flip(); domRun(b.dataset.d); }); $$('[data-u]').forEach(b => b.onclick = () => { snd.flip(); traitRun(+b.dataset.u); }); $('#mixq').onclick = quick; $('.back').onclick = home; fit();
}
const trun = (mode, key, list) => { const o = S.run; if (!(o && o.mode === mode && o.key === key && o.at < o.list.length)) S.run = { mode, key, list: list(), at: 0, pts: 0, got: [], id: rnd(1e9) }; S.pts = S.run.pts; save(); shell();
  const go = () => { const r = S.run; if (r.at >= r.list.length) return tend(r); const [i, n] = r.list[r.at]; task({ ...LANDINGS[i], help: 2, run: r }, i, n, go); }; go(); };
/* יחידת נוף אחת: קודם המאפיינים הפיזיים ואחריהם האנושיים */
const traitRun = i => trun('u', i, () => ['p', 'h'].flatMap(d => shuf(LANDINGS[i].tasks.map((t, n) => [i, n]).filter(v => LANDINGS[i].tasks[v[1]].t === d))));
/* תחום אחד: חמישה מאפיינים ממקומות שונים, קודם אלה שעוד לא הופיעו */
const domRun = d => trun('d', d, () => { const all = shuf(LANDINGS.flatMap((l, i) => l.tasks.map((t, n) => [i, n, t.t])).filter(v => v[2] === d)), k = v => v[0] + '.' + v[1], nw = all.filter(v => !S.seen.includes(k(v))), pick = [...nw, ...all.filter(v => S.seen.includes(k(v)))].slice(0, 5); if (nw.length < 6) S.seen = S.seen.filter(s => !all.some(v => k(v) === s)); S.seen.push(...pick.map(k)); return shuf(pick).map(v => [v[0], v[1]]); });
function tend(r) {
  S.run = null; S.pts = r.pts; const d = r.key;
  if (r.mode === 'u') { const o = { pts: r.pts, got: r.got }; if (!S.tr[d] || S.tr[d].pts <= o.pts) S.tr[d] = o; save(); return idCard(d, traits, 'ליחידת נוף נוספת', o); }
  S.dm[d] = Math.max(S.dm[d] || 0, r.pts); save(); const x = d === 'p' ? 'h' : 'p';
  $('.mapcol').classList.add('loose', 'gone'); panel(`${hud(DN[d])}<h2>${r.pts} מתוך ${r.list.length * 2} נקודות</h2><div class="domb ${d}"><b>${DN[d]}</b><span>${DD[d]}</span></div><ul class="tr ${d}">${r.got.map(v => `<li><b>${UNITS[LANDINGS[v[4]].unit].n}:</b> ${v[1]}. <small>${v[2]}, ${esc(LANDINGS[v[4]].place)}</small></li>`).join('')}</ul><button class="cta end" id="next">סיבוב נוסף, מאפיינים אחרים</button><button class="sec" id="oth">עכשיו ${DN[x]}</button><button class="ghost" id="bk">לבחירה אחרת</button>`, 2);
  $('#next').onclick = () => domRun(d); $('#oth').onclick = () => domRun(x); $('#bk').onclick = traits;
}
/* ארבעה מאפיינים אקראיים מכל היחידות, כל פעם אחרים */
function quick() {
  const all = LANDINGS.flatMap(l => l.tasks.map(t => [t.t, t.add || t.hot?.find(h => h.ok)?.add, t.sub, t.note, UNITS[l.unit].n])).filter(x => x[1]), pool = all.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]).slice(0, 4);
  S.pts = 0; shell(); setMap('', 0); $('.mapcol').classList.add('loose', 'gone'); panel(`${hud('מיון מהיר, בלי ניקוד')}<h2>פיזי או אנושי?</h2><p class="sub">פיזי: טבעי, ללא מעורבות האדם. אנושי: מעשה ידי האדם.</p>`, 2); Q('quick' + Math.random());
  rows(pool.map(g => ({ t: g[1], o: ['פיזי', 'אנושי'], a: g[0] === 'p' ? 0 : 1, n: `מאפיין ${g[0] === 'p' ? 'פיזי' : 'אנושי'} (${g[2]}). ${g[3]}` })), 'לבדיקה', ok => { const k = ok.filter(Boolean).length; fb(k === ok.length ? 1 : 2, k === ok.length ? 'כל המאפיינים במקומם.' : `${k} מתוך ${ok.length} במקומם.`, quick, 'עוד סיבוב'); }, 'ph');
}

/* ---------- חימום ---------- */
function warm() {
  loop++; shell(); const rid = S.open === 2, w = WARMS[S.open % 2], mr = rid ? LX(0).id : w.r, A = xy(w.r, ...w.a), B = xy(w.r, ...w.b), st = [w.show, ...w.stops], done = []; let cur = 0; PR = w.r;
  const pt = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
  const ln = (a, b) => `<path d="M${a}L${b}" stroke="#fff" style="stroke-width:calc(var(--k)*6px)" stroke-linecap="round"/><path d="M${a}L${b}" stroke="#cf3a24" style="stroke-width:calc(var(--k)*3px)" stroke-linecap="round"/>`;
  const col = i => done[i] && '#0c4a6b';
  const paint = (u, all) => setMap(mapSVG(w.r, 'phys', { line: ln(A, pt(u)), nums: all ? st.map((s, i) => { const [x, y] = pt(s.t); return { x, y, off: s.off || [14, -27], on: i === cur, c: col(i) }; }) : [] }), 1);
  const nums = () => st.map((s, i) => ({ t: s.t, on: i === cur, c: col(i) }));
  const poster = on => {
    setMap(mapSVG(mr, 'phys'), 1);
    panel(`${hud('חימום, בלי ניקוד')}<h2>יחידות הנוף בחתך אחד</h2><p class="sub">הקישו על כל יחידה וקראו מה מיוחד בה. הגובה במטרים כתוב בצד ומתחת לשם.</p>${strip(on, 1)}<p class="hd"><b>${on ? UNITS[on].n : 'יחידות נוף'}</b>${on ? UNITS[on].d : 'חלוקה של פני השטח לאזורים בעלי מאפיינים דומים. ים ומדבר אינם יחידות נוף.'}</p><button class="cta" id="st">${rid ? 'לחידות: מי אני?' : 'עכשיו על מפה אמיתית'}</button>`, 2);
    taps($('.panel'), poster); $('#st').onclick = rid ? () => who(0) : show;
  };
  const show = () => {
    paint(calm ? 1 : .01, false);
    panel(`${hud('חימום, בלי ניקוד')}<h2>מתחנו קו על המפה</h2><div id="pf">${profile(A, B, [], calm ? 1 : .01)}</div><p class="sub">${w.from} החתך מראה את הגובה לאורכו, בצבעים של הסרגל.</p><button class="cta" id="st">איך מזהים יחידת נוף?</button>`, 2);
    $('#st').onclick = model;
    if (!calm) run(t => { if (!$('#pf') || !$('#st')) return false; const u = Math.max(0, Math.min(1, t / 2.4)); $('#pf').innerHTML = profile(A, B, [], u); $$('.mapbox path').filter(p => p.getAttribute('stroke-linecap') === 'round' && p.getAttribute('d').startsWith('M' + A)).forEach(p => p.setAttribute('d', `M${A}L${pt(u)}`)); return u < 1; });
  };
  const model = () => {
    loop++; cur = 0; paint(1, true);
    panel(`${hud('חימום, בלי ניקוד')}<div id="pf">${profile(A, B, nums())}</div><h2>כך מזהים: נקודה 1</h2><dl class="ex"><dt>צבע</dt><dd class="all">ירוק, כלומר גובה 0 עד 200 מטר</dd><dt>מסביב</dt><dd>צמוד לים</dd><dt>שם</dt><dd>לא כתוב</dd><dt>מסקנה</dt><dd class="all">מישור חוף</dd></dl><button class="cta" id="st">עכשיו אתם</button>`, 2);
    $('#st').onclick = () => { done[0] = 1; cur = 1; ask(); };
  };
  const ask = () => {
    paint(1, true); const s = st[cur], U = ['coast', 'low', 'plat', 'mount', 'valley'];
    panel(`${hud('חימום, בלי ניקוד')}<div id="pf">${profile(A, B, nums())}</div><h2>איזו יחידת נוף נמצאת בנקודה ${cur + 1}?</h2><div class="chips five" style="--n:2">${U.map((u, i) => `<button data-o="${i}">${UNITS[u].n}</button>`).join('')}</div>`, 2);
    choose('w' + cur, U.map(u => [u, u === s.u, s.clue]), () => { done[cur] = 1; fb(1, `${UNITS[s.u].n}. ${UNITS[s.u].d}`, () => { cur++; cur < st.length ? ask() : free(); }); }, { onMiss: (i, m) => fb(0, m > 1 ? `${s.clue} ${UNITS[s.u].d}` : s.clue) });
  };
  const free = () => {
    cur = -1; S.warm = 1; save(); let a = [...A], b = [...B];
    const box = setMap(mapSVG(w.r, 'phys', { line: '<g id="fl"></g>' }), 1), svg = $('svg.map', box);
    const h = (p, i) => `<g data-e="${i}" transform="translate(${p})" style="cursor:grab"><g style="transform:scale(var(--k))"><circle r="26" fill="transparent"/><circle r="13" fill="#cf3a24" stroke="#fff" stroke-width="3"/><path d="M-5-3h10M-5 3h10" stroke="#fff" stroke-width="2"/></g></g>`;
    const re = () => { $('#fl').innerHTML = ln(a, b) + h(a, 0) + h(b, 1); const f = $('#pf'); if (f) f.innerHTML = profile(a, b); };
    panel(`${hud('חימום, בלי ניקוד')}<h2>סיימתם את החימום</h2><p class="sub">אפשר לגרור את הקצוות האדומים ולמתוח קו משלכם. בדקו איך כל צבע במפה הופך לגובה בחתך.</p><div id="pf"></div><button class="cta" id="next">לנחיתה הראשונה</button>`, 2);
    $('#next').onclick = () => land(); re(); svg.style.touchAction = 'none';
    let g = null; const at = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height].map(v => Math.round(Math.max(15, Math.min(985, v * 1000)))); };
    svg.onpointerdown = e => { const p = at(e), d = q => Math.hypot(q[0] - p[0], q[1] - p[1]); g = d(a) < d(b) ? 0 : 1; if (Math.min(d(a), d(b)) > 130) { g = null; return; } svg.setPointerCapture(e.pointerId); };
    svg.onpointermove = e => { if (g == null) return; g ? b = at(e) : a = at(e); re(); }; svg.onpointerup = svg.onpointercancel = () => g = null;
  };
  /* חידות: שלוש יחידות נוף, רמז אחר רמז */
  const RD = rid ? shuf(RIDDLES).slice(0, 3) : [];
  const who = n => {
    loop++; const [u, cl] = RD[n], U = ['coast', 'low', 'plat', 'mount', 'valley'], fin = n > 1; let k = 1; $('.mapcol').classList.add('loose', 'gone');
    panel(`${hud('חימום, בלי ניקוד')}<h2>מי אני? חידה ${n + 1} מתוך 3</h2><ol class="clues"></ol><button class="sec" id="more">רמז נוסף</button><div class="chips five" style="--n:2">${U.map((u, i) => `<button data-o="${i}">${UNITS[u].n}</button>`).join('')}</div>`, 2);
    const draw = () => { $('.clues').innerHTML = cl.slice(0, k).map(t => `<li>${t}</li>`).join(''); const m = $('#more'); if (m && k > 2) m.remove(); }; draw(); $('#more').onclick = () => { k++; snd.flip(); draw(); };
    choose('w' + n, U.map(x => [x, x === u]), () => { k = 3; draw(); fb(1, `${UNITS[u].n}. ${UNITS[u].d}`, () => { if (!fin) return who(n + 1); S.warm = 1; save(); land(); }, fin ? 'לנחיתה הראשונה' : 'לחידה הבאה'); $('.fb').insertAdjacentHTML('afterend', strip(u)); },
      { onMiss: i => { k = Math.min(3, k + 1); draw(); fb(0, `${UNITS[U[i]].n}: ${UNITS[U[i]].d}`); } });
  };
  /* במשחק חוזר מתחילים ישר מהשאלות */
  S.q = { k: '', miss: 0, x: [] }; !S.g ? poster() : rid ? who(0) : ask();
}

/* ---------- טיסה ---------- */
let last = [32, 35];
function fly(L, title, then) {
  shell(); const [la, lo] = L.globe, D = Math.PI / 180, a0 = last[0] * D, o0 = last[1] * D; last = [la, lo];
  const b = setMap(`<div class="shot" style="opacity:0;transition:opacity .5s">${mapSVG(L.id, 'phys')}</div>`, 1);
  const first = !S.res.length && !S.g, go = () => {
    if (calm || !globe.ok) return then(); $('#hlp').disabled = true; let over = 0; const end = () => { if (over) return; over = 1; loop++; then(); };
    b.append(globe.cv); globe.cv.style.opacity = 1; const sk = document.createElement('button'); sk.className = 'skip'; sk.textContent = 'דילוג'; sk.onclick = end; b.append(sk);
    let dl = lo * D - o0, s = 0; dl = Math.atan2(Math.sin(dl), Math.cos(dl)); const E = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
    globe.set({ cx: .5, cy: .5, R: .8, lon: o0, lat: a0 });
    run(t => { if (over || !b.isConnected) return false; const a = E(Math.min(1, t / 1.4)), z = Math.max(0, Math.min(1, (t - .8) / 1)); globe.set({ lon: o0 + dl * a, lat: a0 + (la * D - a0) * a, R: .8 * 13 ** (z * z) }); globe.draw(); if (t > 1.6 && !s) { s = 1; $('.shot', b).style.opacity = 1; globe.cv.style.opacity = 0; } if (t > 2.2) { end(); return false; } });
  };
  panel(`${hud(title)}<h2>${first ? 'לפני הצניחה הראשונה' : `טסים אל: ${esc(L.place)}`}</h2><ol class="plan"><li><b>צונחים</b><span>בוחרים במפה היכן לנחות, לפי הפקודה</span></li><li><b>מזהים ומנמקים</b><span>צבע, סביבה ושם</span></li><li><b>אוספים</b><span>שלושה מאפיינים, כל אחד מהמפה שלו</span></li><li><b>מנסחים</b><span>תשובה מלאה, כמו בבגרות</span></li></ol>${first ? '<button class="cta" id="go1">הבנתי, נוחתים</button>' : ''}`, 2);
  if (first && !calm) { $('#go1').onclick = () => { $('#go1').remove(); go(); }; $('.shot', b).style.opacity = .35; } else { if (calm || !globe.ok) $('.shot', b).style.opacity = 1; first ? $('#go1').onclick = then : go(); }
}

/* ---------- צניחה למטרה ---------- */
const GR = {}, N = 250, CS = 1000 / N;
/* רשת עדינה לאזור: h גובה, sea מרחק מהים בתאים גסים */
const gridOf = r => GR[r] ||= (() => {
  const h = new Float32Array(N * N), sea = new Int16Array(N * N).fill(999), seen = new Uint8Array(N * N);
  for (let i = 0; i < N * N; i++) h[i] = heightAt(r, (i % N + .5) * CS, ((i / N | 0) + .5) * CS);
  const near = i => { const a = []; if (i % N) a.push(i - 1); if ((i + 1) % N) a.push(i + 1); if (i >= N) a.push(i - N); if (i < N * N - N) a.push(i + N); return a; }, q = [];
  for (let i = 0; i < N * N; i++) if (isNaN(h[i]) && !seen[i]) { const c = [i]; seen[i] = 1; let edge = 0; for (let k = 0; k < c.length; k++) { const x = c[k] % N, y = c[k] / N | 0; if (!x || !y || x === N - 1 || y === N - 1) edge = 1; near(c[k]).forEach(j => { if (isNaN(h[j]) && !seen[j]) { seen[j] = 1; c.push(j); } }); } if (edge && c.length > 600) c.forEach(j => { sea[j] = 0; q.push(j); }); }
  for (let k = 0; k < q.length; k++) near(q[k]).forEach(j => { if (sea[j] === 999) { sea[j] = sea[q[k]] + 1; q.push(j); } });
  return { h, sea };
})();
const bandOf = h => h < 0 ? 0 : LIM.findIndex((l, i) => h >= l && (i === LIM.length - 1 || h < LIM[i + 1])) + 1;
/* hit פגיעה, water מים, far ירוק אבל רחוק מהים, place מקום אחר, height גובה אחר */
function judge(J, x, y) {
  const g = gridOf(J.r), w = M.win[J.r], cx = Math.min(N - 1, x / CS | 0), cy = Math.min(N - 1, y / CS | 0), c = cx + cy * N, all = [], R = 4;
  for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) { const X = cx + a, Y = cy + b; if (X >= 0 && Y >= 0 && X < N && Y < N) all.push(X + Y * N); }
  const ht = i => g.h[i] >= J.h[0] && g.h[i] < J.h[1], lo0 = J.u === 'neg' ? i => g.h[i] < 0 : ht;
  const pl = i => { const la = w[1] - ((i / N | 0) + .5) * CS / w[3], lo = w[0] + (i % N + .5) * CS / w[2]; return la >= (J.n ?? -99) && la <= (J.s ?? 99) && lo >= (J.w ?? -999) && lo <= (J.e ?? 999); };
  const se = i => !J.sea || g.sea[i] <= J.sea * 2, ok = i => lo0(i) && se(i) && pl(i), h = g.h[c];
  /* לצביעה: כל יחידת הנוף ולא רק החלק שבפקודה. J.all מגבולות רחבים יותר */
  const A = J.all, show = i => { if (!A) return ok(i); const la = w[1] - ((i / N | 0) + .5) * CS / w[3], lo = w[0] + (i % N + .5) * CS / w[2]; return lo0(i) && se(i) && la >= (A.n ?? -99) && la <= (A.s ?? 99) && lo >= (A.w ?? -999) && lo <= (A.e ?? 999); };
  const near = all.filter(ok).sort((p, q) => Math.hypot(p % N - cx, (p / N | 0) - cy) - Math.hypot(q % N - cx, (q / N | 0) - cy))[0];
  return { c, h: isNaN(h) || near == null ? h : g.h[near], ok, show, k: isNaN(h) ? 'water' : near != null ? 'hit' : !lo0(c) ? 'height' : pl(c) ? 'far' : 'place' };
}
/* צביעת כל השטח הרצוף: יחידת נוף היא שטח, לא נקודה */
function area(J, c, ok, show = ok) {
  let s = -1, best = 1e9; for (let i = 0; i < N * N; i++) if (ok(i)) { const d = Math.hypot(i % N - c % N, (i / N | 0) - (c / N | 0)); if (d < best) { best = d; s = i; } } if (s < 0) return '';
  const inn = new Uint8Array(N * N), q = [s]; inn[s] = 1;
  for (let k = 0; k < q.length; k++) { const x = q[k] % N, y = q[k] / N | 0; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const X = x + a, Y = y + b, j = X + Y * N; if (X >= 0 && Y >= 0 && X < N && Y < N && !inn[j] && show(j)) { inn[j] = 1; q.push(j); } } }
  const has = (x, y) => x >= 0 && y >= 0 && x < N && y < N && inn[x + y * N]; let f = '', l = '';
  q.forEach(i => { const x = i % N, y = i / N | 0, X = x * CS, Y = y * CS; if (!has(x - 1, y)) { let n = x; while (has(n, y)) n++; f += `M${X} ${Y}h${(n - x) * CS}v${CS}h${-(n - x) * CS}Z`; } if (!has(x, y - 1)) l += `M${X} ${Y}h${CS}`; if (!has(x, y + 1)) l += `M${X} ${Y + CS}h${CS}`; if (!has(x - 1, y)) l += `M${X} ${Y}v${CS}`; if (!has(x + 1, y)) l += `M${X + CS} ${Y}v${CS}`; });
  const col = (UNITS[J.u] || { c: '#1f7d6b' }).c;
  return `<defs><pattern id="ht" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="20" height="20" fill="${col}" opacity=".5"/><path d="M0 0V20" stroke="#fff" stroke-width="5" opacity=".8"/></pattern></defs><path class="grow" d="${f}" fill="url(#ht)"/><path d="${l}" stroke="#0d2f42" stroke-width="4.500" stroke-linecap="round" fill="none"/>`;
}
const COLN = ['ירוק כהה', 'ירוק', 'ירוק', 'ירקרק', 'צהוב-חום', 'חום', 'חום', 'חום', 'חום', 'חום'];
const DEFN = u => u === 'neg' ? 'נמוך מפני הים: הצבע התחתון בסרגל, ירוק כהה.' : `${UNITS[u].n}: ${UNITS[u].d}`;
/* award(ניסיונות שגויים) נקרא מיד עם הנחיתה, ו-then במעבר הלאה */
function jump(J, key, title, mode, award, then, lab = 'המשך') {
  loop++; shell(); const q = Q(key); let aim = null, lock = 0, tries = '';
  const box = setMap(mapSVG(J.r, 'phys'), 1), svg = $('svg.map', box); svg.insertAdjacentHTML('beforeend', '<g id="tr"></g><g id="aim"></g>'); svg.style.touchAction = 'none'; svg.style.cursor = 'crosshair'; svg.tabIndex = 0; svg.setAttribute('aria-label', 'מפה. בחרו מקום נחיתה בהקשה, או בחצים ובמקש רווח');
  panel(`${hud(title)}<span class="cat">פקודת צניחה</span><h2>${J.t}</h2><p class="sub" id="how">הקישו על המפה כדי לבחור מקום. אפשר לגרור ולדייק.</p><button class="cta" id="jump" disabled>צונחים</button>`, mode);
  const cross = c => `<circle r="15" fill="none" stroke="${c}"/><path d="M0-23v13M0 23v-13M-23 0h13M23 0h-13" stroke="${c}"/>`;
  const put = () => { $('#aim').innerHTML = aim ? `<g transform="translate(${aim})"><g style="transform:scale(var(--k))"><g stroke-width="5.500">${cross('#fff')}</g><g stroke-width="2.600">${cross('#cf3a24')}</g></g></g>` : ''; const j = $('#jump'); if (j) j.disabled = !aim; };
  let st = null; const at = (e, up) => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - up - r.top) / r.height].map(v => Math.round(Math.max(4, Math.min(996, v * 1000)))); };
  svg.onpointerdown = e => { if (lock) return; st = [e.clientX, e.clientY, 0]; svg.setPointerCapture(e.pointerId); aim = at(e, 0); put(); };
  /* בגרירה באצבע הכוונת עולה מעל האצבע, כדי שלא תסתיר את היעד */
  svg.onpointermove = e => { if (!st || lock) return; if (Math.hypot(e.clientX - st[0], e.clientY - st[1]) > 16) st[2] = 1; if (st[2]) { aim = at(e, e.pointerType === 'touch' ? 52 : 0); put(); } };
  svg.onpointerup = svg.onpointercancel = () => st = null;
  svg.onkeydown = e => { const d = { ArrowUp: [0, -16], ArrowDown: [0, 16], ArrowLeft: [-16, 0], ArrowRight: [16, 0] }[e.key]; if (lock) return; if (d) { e.preventDefault(); aim = (aim || [500, 500]).map((v, i) => Math.max(4, Math.min(996, v + d[i]))); put(); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (aim) $('#jump').click(); } };
  const marker = (n, done) => { const is = $$('.scale i'); is.forEach(x => x.classList.remove('on')); if (n < 0 || !is.length) return done(); let b = 9; const step = () => { is.forEach((x, i) => x.classList.toggle('on', i === b)); if (b <= n) return done(); b--; tone(300 + b * 45, .05, 'triangle', .05); setTimeout(step, 90); }; if (calm) { is[n].classList.add('on'); done(); } else step(); };
  let falls = 0; const fall = (water, done) => { if (calm) return done();
    if (typeof DROP !== 'undefined' && DROP.ok) { const id = ++loop; return DROP.play(box, aim, { quick: falls++ > 0, water, onLand: snd.land, alive: () => id === loop, audio: () => S.mute ? null : (AC ||= new (self.AudioContext || self.webkitAudioContext)()) }, done); }
    const p = document.createElement('div'); p.className = 'drop'; p.innerHTML = PARA; box.append(p); run(t => { const s = Math.min(1, t / 1.2), e = 1 - (1 - s) ** 2; p.style.left = aim[0] / 10 + Math.sin(t * 5) * 3 * (1 - s) + '%'; p.style.top = -30 + (aim[1] / 10 + 30) * e + '%'; p.style.transform = `translate(-50%,-96%) scale(${1.3 - .85 * e}) rotate(${Math.sin(t * 4) * 8 * (1 - s)}deg)`; if (s >= 1) { snd.land(); setTimeout(() => p.remove(), 450); done(); return false; } }); };
  const finish = (r, ok) => { $('#ar').innerHTML = area(J, r.c, r.ok, r.show); $('#aim').innerHTML = ''; $('#how').remove(); $('#jump').remove(); svg.onpointerdown = svg.onkeydown = null; svg.style.cursor = ''; svg.style.touchAction = ''; svg.removeAttribute('tabindex'); award(q.miss); pts(); return ok; };
  $('#jump').onclick = () => {
    if (!aim || lock) return; lock = 1; $('#jump').disabled = true; $('.fbwrap')?.remove(); const r = judge(J, ...aim);
    fall(isNaN(r.h), () => marker(isNaN(r.h) ? -1 : bandOf(r.h), () => {
      if (!$('#aim')) return; const hm = r.h < 0 ? 'במקום שנמוך מפני הים' : `בגובה ${BAND[bandOf(r.h)][1]} מטר`;
      if (r.k === 'hit') { finish(r); fb(1, `נחתתם ${hm}. ${J.u === 'neg' ? 'כל השטח המסומן נמוך מפני הים.' : `כל השטח המסומן הוא אותה יחידת נוף: ${J.name || UNITS[J.u].n}.`}`, then, lab); if (UNITS[J.u]) $('.fb').insertAdjacentHTML('afterend', strip(J.u)); return; }
      if (r.k === 'water' || r.k === 'far') { lock = 0; $('#jump').disabled = false; note(r.k === 'water' ? 'נחתתם במים. ים, אוקיינוס ואגם אינם יחידת נוף. בחרו מקום ביבשה. הצניחה הזו לא נספרת.' : 'הצבע ירוק, וזה נכון. מישור חוף צמוד לים, אז התקרבו לחוף. הצניחה הזו לא נספרת.'); return; }
      q.miss++; save(); tries += `<g transform="translate(${aim})"><g style="transform:scale(var(--k))"><path d="M-7-7 7 7M7-7-7 7" stroke="#fff" stroke-width="7"/><path d="M-7-7 7 7M7-7-7 7" stroke="#b3261e" stroke-width="3.500"/></g></g>`; $('#tr').innerHTML = tries; aim = null; put();
      if (q.miss > 2) { finish(r); fb(0, `המטרה מסומנת על המפה. ${DEFN(J.u)}`, then, lab); }
      else { lock = 0; fb(0, r.k === 'place' ? `הצבע מתאים, אבל המקום לא. ${J.where}` : `נחתתם ${hm}, והצבע שם ${COLN[bandOf(r.h)]}. ${DEFN(J.u)}`); }
    }));
  };
}
/* אימון: שש פקודות, קודם מיחידות הנוף שפספסתם. בלי השפעה על הציון */
function practice() {
  const mix = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]), pool = mix([...LANDINGS.map(l => l.jump), ...MORE_JUMPS]).sort((a, b) => S.missU.includes(b.u) - S.missU.includes(a.u)).slice(0, 6);
  let n = 0, hit = 0; const id = Date.now(); const next = () => n < 6 ? jump(pool[n], `p${id}-${n}`, `אימון, צניחה ${n + 1} מתוך 6`, 2, m => { if (!m) hit++; n++; }, () => next()) : end();
  const end = () => { const old = S.best; S.best = Math.max(old, hit); save(); panel(`${hud('אימון צניחות')}<h2>${hit} מתוך 6 בניסיון ראשון</h2><p class="sub">${hit > old ? 'זה השיא החדש שלכם.' : `השיא שלכם: ${S.best} מתוך 6.`}</p><button class="cta" id="next">סיבוב נוסף</button><button class="ghost" id="hm2">למסך הפתיחה</button>`, 2); $('#next').onclick = practice; $('#hm2').onclick = home; };
  next();
}

/* ---------- נחיתה ---------- */
const cur = () => S.step === 8 ? S.res.length - 1 : S.res.length;
const ttl = i => S === TR ? `מאפיינים: ${UNITS[LANDINGS[i].unit].n}` : `נחיתה ${i + 1} מתוך 6`;
function land() {
  const i = cur(); if (i >= 6) return final(); const L = LX(i); save(); shell();
  const go = () => { const s = S.step; s === 0 ? jump(L.jump, `${i}j`, ttl(i), L.help, m => { S.pts += (L.jump.id ? [6, 3] : [2, 1])[m] || 0; stat('u', !m); if (m) S.missU.push(L.jump.u); S.step = L.jump.id ? 2 : 1; save(); }, go) : s === 1 ? identify(L, i, go) : s === 2 ? reason(L, i, go) : s < 6 ? task(L, i, s - 3, go) : s === 6 ? sortCard(L, i, go) : s === 7 ? phrase(L, i) : spot(L, i); };
  S.step === 0 && S.q.k !== `${i}j` ? fly(L, ttl(i), go) : go();
}
const CHECKS = ['', 'צבע, סביבה, שם.', 'שלוש בדיקות: מה הצבע? מה יש מסביב? איזה שם כתוב?'];
function identify(L, i, go) {
  const U = chipsFor(L.plain); setMap(mapSVG(L.id, 'phys', { pin: M.pin[L.id] }), 1);
  panel(`${hud(ttl(i))}<h2>באיזו יחידת נוף נמצאת הנקודה המסומנת?</h2>${i < 5 ? `<p class="sub">${CHECKS[L.help]}</p>` : ''}<div class="chips" style="--n:4">${U.map((u, n) => `<button data-o="${n}">${UNITS[u].n}</button>`).join('')}</div>`, L.help);
  const end = m => { S.pts += [4, 2][m] || 0; stat('u', !m); if (m) S.missU.push(L.unit); S.step = 2; save(); pts(); };
  choose(`${i}i`, U.map(u => [u, u === L.unit]), (t, m) => { end(m); fb(1, `נכון, ${UNITS[L.unit].n}.`, go, 'לנימוק'); }, { onMiss: (n, m) => {
    const t = (L.no && L.no[U[n]]) || UNITS[U[n]].d; if (m < 2) return fb(0, t);
    $$('[data-o]').forEach(b => { b.disabled = true; if (U[+b.dataset.o] === L.unit) b.classList.add('good'); }); end(2); fb(0, `${t} התשובה הנכונה: ${UNITS[L.unit].n}.`, go, 'לנימוק'); } });
}
function reason(L, i, go) {
  setMap(mapSVG(L.id, 'phys', { pin: M.pin[L.id] }), 1);
  panel(`${hud(ttl(i))}<span class="cat">${UNITS[L.unit].n}</span><h2>${L.byq || 'לפי מה קבעתם?'}</h2>${optHTML(L.by, `${i}b`)}`, L.help);
  choose(`${i}b`, L.by, (t, m, wrong) => { if (!m) S.pts++; stat('u', !m); S.step = 3; save(); pts(); fb(wrong ? 0 : 1, `${t ? t + ' ' : ''}${L.why}`, go, 'לאיסוף המאפיינים'); }, { once: 1 });
}
const legend = T => { const k = [...(T.leg || []).map(l => `<span><i style="background:${LAND[l][1]}"></i>${LAND[l][0]}</span>`), ...(T.sym || []).map(s => `<span>${ic(s[0])}${s[1]}</span>`)]; return k.length ? `<div class="legend"><b>מקרא:</b>${k.join('')}</div>` : ''; };
const mini = () => S.got.length ? `<div class="mini"><b>מה אספתם:</b> ${S.got.map(g => `<span>${g[1]}</span>`).join('')}</div>` : '';
/* דוגמית מהמקרא של כל מפה */
const SWATCH = { phys: `linear-gradient(90deg,${[1, 2, 3, 4, 5, 7, 8].map((b, n) => `${BAND[b][0]} ${n * 14.3}% ${(n + 1) * 14.3}%`).join(',')})`, econ: `linear-gradient(90deg,${['#f6cece', '#fade78', '#a8ca8c', '#e8eeba', '#f8c48c'].map((c, n) => `${c} ${n * 20}% ${(n + 1) * 20}%`).join(',')})`, clim: `linear-gradient(90deg,${['#fae860', '#f4b868', '#e8787c', '#92cce8', '#bebebe'].map((c, n) => `${c} ${n * 20}% ${(n + 1) * 20}%`).join(',')})`, geol: 'linear-gradient(100deg,#f6d68c 0 46%,#b3261e 46% 50%,#96c4e2 50%)' };
const MARK = { phys: '', econ: ic('oil', 22) + ic('car', 22) + ic('dates', 22), clim: '', geol: ic('volc', 22) };
function task(L, i, n, go) {
  const T = L.tasks[n], R = L.run, pin = M.pin[L.id], K = R ? `r${R.id}_${R.at}` : i, U = UNITS[L.unit], ks = Object.keys(MAPS);
  const head = R ? `${hud(`${R.mode === 'd' ? DN[R.key] : `מאפיינים: ${U.n}`}, ${R.at + 1} מתוך ${R.list.length}`)}<div class="domb ${T.t}"><b>מאפיין ${T.t === 'p' ? 'פיזי' : 'אנושי'}</b><span>${DD[T.t]}</span></div><h2><small>${U.n}: ${T.cat}</small>${T.q}</h2>` : `${hud(ttl(i))}<span class="cat">משימה ${n + 1} מתוך 3: ${T.cat}</span><h2>${T.q}</h2>`;
  const find = (k, m0) => {
    const mk = k === 'clim' || k === 'geol' ? L.id + '_' + k : L.id; setMap(mapSVG(L.id, k, { pin: M.pin[mk] || pin, hot: T.hot }), k === 'phys');
    panel(`${head}<p class="sub">${T.ask}</p>${legend(T)}${T.pick ? optHTML(T.pick, `${K}f${n}`) : ''}${L.ref[k] ? `<p class="ref">באטלס המודפס: ${L.ref[k]}</p>` : ''}${mini()}`, L.help);
    const end = (t, m, add) => {
      if (R) { R.pts += (m ? 0 : 1) + (m0 ? 0 : 1); R.got.push([T.t, add || T.add, T.sub, T.note, i]); R.at++; S.pts = R.pts; save(); pts(); return fb(1, `${t} <b>זה מאפיין ${T.t === 'p' ? 'פיזי' : 'אנושי'}.</b> ${T.note}`, go, R.at < R.list.length ? 'למאפיין הבא' : 'לסיכום'); }
      S.pts += m ? 0 : 1; if (m0) S.mm++; if (n === 2) { if (!S.mm) S.pts++; S.mm = 0; } stat('m', !m0); stat('m', !m); S.got.push([T.t, add || T.add, T.sub, T.note]); S.step = 4 + n; save(); pts(); fb(1, t, go, n < 2 ? 'למשימה הבאה' : 'לתעודת הזהות'); };
    if (T.pick) choose(`${K}f${n}`, T.pick, (t, m) => end(t, m));
    else { const q = Q(`${K}f${n}`); $('svg.map').onclick = ev => { if (!ev.target.closest('.hot') && !$('#next') && !$('.help')) tip('הקישו על אחד העיגולים הלבנים שבמפה.'); }; $$('.hot').forEach(g => {
      const h = T.hot[+g.dataset.i], ring = $('.ring', g), mark = (c, f) => { ring.setAttribute('stroke', c); ring.setAttribute('fill', f); ring.setAttribute('stroke-width', 4); };
      if (q.x.includes(+g.dataset.i)) { g.dataset.d = 1; mark('#b3261e', '#f6c9c5'); }
      const tap = () => { if (g.dataset.d || $('#next') || $('.help')) return; g.dataset.d = 1; if (h.ok) { mark('#0a6a72', '#bdebe8'); end(h.fb, q.miss, h.add); } else { mark('#b3261e', '#f6c9c5'); q.miss++; q.x.push(+g.dataset.i); save(); fb(0, h.fb); } };
      g.onclick = tap; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } };
    }); }
  };
  if (S.q.k === `${K}f${n}`) return find(S.q.map, S.q.m0);
  setMap(mapSVG(L.id, 'phys', { pin }), 1);
  panel(`${head}<p class="sub">באיזו מפה תחפשו?${R ? '' : ' בסוף תמיינו: פיזי או אנושי.'}</p><div class="mapcards">${ks.map((k, j) => `<button data-o="${j}"><i style="background:${SWATCH[k]}">${MARK[k]}</i><b>${MAPS[k].n}</b>${L.help === 2 ? `<span>${MAPS[k].d}</span>` : ''}</button>`).join('')}</div>`, L.help);
  const open = (k, m) => { const q = Q(`${K}f${n}`); q.map = k; q.m0 = m; save(); snd.flip(); find(k, m); };
  choose(`${K}m${n}`, ks.map(k => [k, T.map.includes(k)]), () => 0, { onMiss: (j, m) => {
    if (m < 2) return fb(0, `${MAPS[ks[j]].has} חפשו מפה שמראה ${T.what}.`);
    $$('[data-o]').forEach(b => { if (!T.map.includes(ks[+b.dataset.o])) b.disabled = true; }); fb(0, `${MAPS[ks[j]].has} את המידע הזה מוצאים ב${T.map.map(k => MAPS[k].n).join(' או ב')}. הקישו עליה.`); } });
  $$('[data-o]').forEach(b => { const k = ks[+b.dataset.o]; if (T.map.includes(k)) b.onclick = () => open(k, S.q.miss); });
}
function sortCard(L, i, go) {
  const U = UNITS[L.unit]; setMap(mapSVG(L.id, 'phys', { pin: M.pin[L.id] }), 1);
  $('.mapcol').classList.add('loose');
  panel(`${hud(ttl(i))}<h2>ממלאים את תעודת הזהות</h2><p class="sub">${L.help === 2 ? 'פיזי: טבעי, ללא מעורבות האדם. אנושי: מעשה ידי האדם.' : 'לכל מאפיין בחרו צד: פיזי או אנושי.'}</p>`, 1); Q(`${i}s`);
  rows(S.got.map(g => ({ t: g[1], o: ['פיזי', 'אנושי'], a: g[0] === 'p' ? 0 : 1, n: `מאפיין ${g[0] === 'p' ? 'פיזי' : 'אנושי'} (${g[2]}). ${g[3]}` })), 'לבדיקה', ok => {
    ok.forEach((v, n) => { stat('s', v); if (!v) S.missSort.push(S.got[n]); }); if (ok.every(Boolean)) S.pts++; S.step = 7; save(); pts();
    fb(ok.every(Boolean) ? 1 : 2, ok.every(Boolean) ? 'שלושת המאפיינים במקומם.' : 'קראו את ההסברים. המאפיינים האלה יחזרו לפני שאלת הבגרות.', go, 'לניסוח תשובה'); }, 'ph');
}
function phrase(L, i) {
  const P = L.phrase, pk = P.map || 'phys'; setMap(mapSVG(L.id, pk, { pin: M.pin[P.map ? L.id + '_' + pk : L.id] || M.pin[L.id] }), pk === 'phys');
  const lead = { mc: '', build: '<p class="sub">הרכיבו את התשובה: חלק אחד מכל קבוצה.</p>', write: '<p class="sub">כתבו משפט אחד מלא.</p>' }[P.kind];
  panel(`${hud(ttl(i))}<span class="cat">ניסוח תשובה</span><h2 class="sm">${P.q}</h2>${lead}${P.kind === 'mc' ? optHTML(P.o, `${i}p`) : ''}`, L.help);
  const end = (sent, t, p, ok, k = 1) => { S.pts += p; stat('w', ok); S.res.push({ pts: S.pts, got: S.got, sent }); S.pts = 0; S.got = []; S.step = L.spot ? 8 : 0; save(); fb(k, t, () => idCard(i, () => L.spot ? spot(L, i) : S.res.length < 6 ? land() : final(), L.spot ? 'לבדיקה מהירה' : S.res.length < 6 ? 'לנחיתה הבאה' : 'לשאלת הבגרות'), 'לתעודת הזהות'); };
  if (P.kind === 'mc') choose(`${i}p`, P.o, (t, m) => end(P.o.find(o => o[1])[0], t, [2, 1][m] || 0, !m));
  else if (P.kind === 'build') build(`${i}p`, P.rows, (t, m) => end(t, 'תשובה מלאה: יש בה יחידת נוף ומאפיין מדויק.', [2, 1][m] || 0, !m));
  else write(`${i}p`, P, (t, m, x) => end(t, x, { alt: 1, none: 0 }[m] ?? (m < 4 ? 2 : 1), m < 2, typeof m === 'string' ? 2 : 1));
}
function spot(L, i) {
  const K = L.spot, k = K.r; setMap(mapSVG(k, 'phys', { nums: K.pts.map((p, n) => { const [x, y] = xy(k, p[0], p[1]); return { x, y, t: LET[n], off: p[4] || [26, 20], tap: 1 }; }) }), 1);
  panel(`${hud('בדיקה מהירה, בלי ניקוד')}<h2>${K.q}</h2><div class="opts">${K.pts.map((p, n) => `<button class="opt" data-o="${n}"><span class="no">${LET[n]}'</span><span>נקודה ${LET[n]}'</span></button>`).join('')}</div>`, 1);
  choose(`${i}q`, K.pts.map(p => [0, p[2], p[3]]), (t, m) => { stat('u', !m); if (m) S.missU.push('coast'); S.step = 0; save(); fb(1, t, () => S.res.length < 6 ? land() : final(), 'לנחיתה הבאה'); });
  $$('[data-n]').forEach(g => g.onclick = () => { if (!$('.help')) $(`[data-o="${g.dataset.n}"]`).click(); });
}
function idCard(i, next, lab, r = S.res[i]) {
  const L = S === TR ? LANDINGS[i] : LX(i), U = UNITS[L.unit]; setMap(mapSVG(L.id, 'phys', { pin: M.pin[L.id] }), 1);
  const col = t => r.got.filter(g => g[0] === t).map(g => `<li>${g[1]}</li>`).join('') || '<li>אין</li>';
  panel(`${hud(ttl(i))}<h2>תעודת זהות של יחידת נוף</h2><div class="id"><header class="${U.k ? 'dk' : ''}" style="background:${U.c}"><div><span class="ttl">${U.n}</span><small>${esc(L.full || L.place)}</small></div><strong>${r.pts} מתוך ${r.sent ? LAND_MAX : TMAX}</strong></header><div class="cols"><div class="p"><h3>מאפיינים פיזיים</h3><ul>${col('p')}</ul></div><div class="h"><h3>מאפיינים אנושיים</h3><ul>${col('h')}</ul></div></div>${r.sent ? `<footer>${esc(r.sent)}</footer>` : ''}</div><button class="cta" id="next">${lab}</button>`, 2);
  $('#next').onclick = () => { snd.flip(); next(); };
}

/* ---------- שאלת הבגרות ---------- */
function final() {
  loop++; shell(); const F = S.fin ||= { step: S.missSort.length ? -1 : 0, pts: 0, done: 0 }; save(); let econ = 0;
  const nums = on => FINAL.cities.map((k, i) => { const [x, y] = xy('iberia', k.la, k.lo); return { x, y, t: i + 1, on: i === on, off: k.off, c: F.step > i && F.step >= 0 && i !== on ? '#0c4a6b' : null }; });
  const map = on => setMap(mapSVG('iberia', econ ? 'econ' : 'phys', { nums: nums(on), icons: econ ? FINAL.econ : [] }), !econ);
  const go = () => {
    const s = F.step; if (s < 0) return again(); if (s < 3) return units(s); if (s === 3) return match('topo', FINAL.topo, 'topo'); if (s === 4) return match('hydro', FINAL.hydro, 'hydro'); if (s === 5) return geo(); if (s < 9) return human(s - 6); solo();
  };
  const step = p => { F.pts += p; F.step++; save(); pts(); };
  const again = () => {
    setMap(mapSVG('iberia', 'phys'), 1); $('.mapcol').classList.add('loose'); const L = S.missSort.slice(0, 4);
    panel(`${hud('מיון חוזר, בלי ניקוד')}<h2>המאפיינים שפספסתם</h2><p class="sub">לכל מאפיין בחרו צד: פיזי או אנושי.</p>`, 1); Q('again');
    rows(L.map(g => ({ t: g[1], o: ['פיזי', 'אנושי'], a: g[0] === 'p' ? 0 : 1, n: `מאפיין ${g[0] === 'p' ? 'פיזי' : 'אנושי'} (${g[2]}). ${g[3]}` })), 'לבדיקה', ok => { step(0); fb(ok.every(Boolean) ? 1 : 2, ok.every(Boolean) ? 'עכשיו הכול במקום.' : 'כדאי לקרוא שוב את ההסברים.', go, 'לשאלת הבגרות'); }, 'ph');
  };
  const units = s => {
    const K = FINAL.cities[s], U = ['coast', 'low', 'plat', 'mount', 'valley'].map(u => u === 'coast' && K.plain ? 'plain' : u); econ = 0; map(s);
    panel(`${hud("שאלת הבגרות, סעיף א'")}${s ? '' : '<p class="sub">עיינו במפת ספרד ואנדורה שבחצי האי האיברי.</p>'}<h2>מהי יחידת הנוף שבה נמצאת ${K.n}?</h2><div class="chips five" style="--n:2">${U.map((u, n) => `<button data-o="${n}">${UNITS[u].n}</button>`).join('')}</div>`, 0);
    choose(`f${s}`, U.map(u => [u, u === K.u]), (t, m) => { stat('u', !m); if (m) S.missU.push(K.u); step([2, 1][m] || 0); fb(1, K.why, go); }, { onMiss: n => fb(0, K.no[U[n]] || UNITS[U[n]].d) });
  };
  const match = (k, T, key) => {
    econ = 0; map(-1); panel(`${hud("שאלת הבגרות, סעיף ב'")}<h2>${T.q}</h2><p class="sub">${T.s}</p>`, 0); Q('f' + key);
    rows(FINAL.cities.map((c, n) => ({ t: `${n + 1}. ${c.n}`, o: T.o, a: T.a[n], n: T.note[n] })), 'לבדיקה', ok => { ok.forEach(v => stat('m', v)); const p = ok.filter(Boolean).length; step(p); fb(p === 3 ? 1 : 2, p === 3 ? 'שלוש תשובות נכונות.' : `${p} מתוך 3 נכונות. קראו את ההסברים.`, go); });
  };
  const geo = () => { econ = 0; map(2); panel(`${hud("שאלת הבגרות, סעיף ב'")}<h2>${FINAL.geo.q}</h2>${optHTML(FINAL.geo.o, 'fgeo')}`, 0); choose('fgeo', FINAL.geo.o, (t, m, w) => { step(m ? 0 : 1); fb(w ? 0 : 1, `${t}${w ? ' התשובה הנכונה: ' + FINAL.geo.o.find(o => o[1])[0] + '.' : ''}`, go); }, { once: 1 }); };
  const human = n => {
    const H = FINAL.human[n]; econ = 0; map(H.c);
    panel(`${hud("שאלת הבגרות, סעיף ג'")}<h2 class="sm">${H.q}</h2><div class="seg two" id="mt"><button class="sel" data-e="0">מפה פיזית</button><button data-e="1">מפה כלכלית</button></div><div id="lg"></div>`, 0);
    $$('#mt button').forEach(b => b.onclick = () => { econ = +b.dataset.e; $$('#mt button').forEach(x => x.classList.toggle('sel', x === b)); map(H.c); $('#lg').innerHTML = econ ? legend({ sym: FINAL.econSym }) : ''; SC && (SC.sig = ''); fit(); });
    build('fh' + n, H.rows, (t, m) => { stat('w', !m); step(m ? 0 : 1); fb(1, 'תשובה מלאה: יחידת נוף ומאפיין אנושי מדויק.', go, n < 2 ? 'לעיר הבאה' : 'לשלב האחרון'); });
  };
  const solo = () => {
    econ = 0; map(-1); $('.mapcol').classList.add('loose');
    panel(`${hud('בלי ניקוד')}<h2>מקום חדש, לבד</h2><p class="sub">פתחו את האטלס המודפס, בחרו עיר שלא הייתה במשחק ומלאו. הכרטיס יופיע בתעודה ונשמר רק במכשיר הזה.</p><div class="flds">${SOLO.map((f, n) => `<label class="fld ${n > 1 ? 'w' : ''}" for="${f[0]}">${f[1]}<input id="${f[0]}" maxlength="60" autocomplete="off" value="${esc(S.solo[f[0]] || '')}"></label>`).join('')}</div><div class="ck"><b>לפני שמוסיפים, בדקו:</b><ul>${SOLO_CHECK.map(t => `<li>${t}</li>`).join('')}</ul></div><button class="cta end" id="add" disabled>להוסיף לתעודה</button><button class="ghost" id="no">אין לי אטלס עכשיו</button>`, 2);
    const en = () => { $('#add').disabled = !['so1', 'so3'].every(k => (S.solo[k] || '').trim().length > 1); }; en();
    SOLO.forEach(f => $('#' + f[0]).oninput = e => { S.solo[f[0]] = e.target.value; save(); en(); });
    const end = v => { S.soloIn = v; F.done = 1; save(); cert(); }; $('#add').onclick = () => end(1); $('#no').onclick = () => end(0);
  };
  go();
}

/* ---------- תעודה ---------- */
const SK = [['u', 'זיהוי יחידות נוף'], ['m', 'בחירת מפה ומציאת מידע'], ['s', 'מיון פיזי ואנושי'], ['w', 'ניסוח תשובה מלאה']];
const ADV = { u: 'כדאי לחזור על זיהוי יחידות הנוף', m: 'כדאי לתרגל: איזו מפה מראה מה', s: 'כדאי לחזור על מאפיינים פיזיים ואנושיים', w: 'כדאי לתרגל ניסוח של תשובה מלאה' };
async function cert() {
  loop++; enter(); const sc = total(); app.innerHTML = '<div class="cert"><p style="margin:auto">מכינים את התעודה</p></div>'; fit();
  try { await Promise.all(['64px "Suez One"', '800 30px Assistant', '600 30px Assistant'].map(f => document.fonts.load(f, 'אב12'))); } catch {}
  if (!$('.cert')) return;
  const so = S.soloIn ? SOLO.filter(f => (S.solo[f[0]] || '').trim()) : [], c = document.createElement('canvas'), W = c.width = 1080, H = c.height = 1420 + (so.length ? 120 + so.length * 50 : 0), x = c.getContext('2d'); x.direction = 'rtl'; x.textAlign = 'center';
  const img = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = M.img.globe; });
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); if (img) x.drawImage(img, 560, 60, 1180, 590, 0, 0, W, 540);
  const g = x.createLinearGradient(0, 230, 0, 520); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, '#fff'); x.fillStyle = g; x.fillRect(0, 230, W, 320);
  x.strokeStyle = '#0d2f42'; x.lineWidth = 4; x.strokeRect(26, 26, W - 52, H - 52); x.lineWidth = 14; for (let i = 0; i < 20; i++) { x.strokeStyle = i % 2 ? '#fff' : '#0d2f42'; const s = (W - 80) / 20; x.beginPath(); x.moveTo(40 + i * s, 40); x.lineTo(40 + (i + 1) * s, 40); x.moveTo(40 + i * s, H - 40); x.lineTo(40 + (i + 1) * s, H - 40); x.stroke(); }
  const T = (t, y, f, col = '#0d2f42', X = W / 2, al = 'center') => { x.font = f; x.fillStyle = col; x.textAlign = al; x.fillText(t, X, y); };
  x.fillStyle = 'rgba(255,255,255,.92)'; x.beginPath(); x.roundRect(170, 110, W - 340, 180, 18); x.fill(); T('נוחתים באטלס', 205, '88px "Suez One"'); T('תעודת סיום', 264, '700 40px Assistant');
  const nm = S.name.trim(); let ns = 68; x.font = `${ns}px "Suez One"`; while (nm && x.measureText(nm).width > W - 130 && ns > 22) x.font = `${ns -= 2}px "Suez One"`; T(nm || 'יחידות נוף ומאפיינים', 440, `${ns}px "Suez One"`, '#cf3a24'); T('על סיום שש נחיתות ושאלה במבנה בגרות', 494, '600 34px Assistant');
  T(String(sc), 655, '150px "Suez One"'); T('מתוך 100', 706, '700 36px Assistant');
  const rt = SK.map(k => S.st[k[0]][1] ? S.st[k[0]][0] / S.st[k[0]][1] : 1), lo = rt.indexOf(Math.min(...rt));
  T(rt[lo] < .67 ? ADV[SK[lo][0]] : 'זיהוי, מיון וניסוח טובים', 770, '700 40px Assistant', '#0a6a72');
  SK.forEach((k, i) => { const y = 838 + i * 52, [a, b] = S.st[k[0]]; T(k[1], y, '700 32px Assistant', '#0d2f42', W - 90, 'right'); x.fillStyle = '#d9e8f0'; x.beginPath(); x.roundRect(240, y - 24, 400, 26, 13); x.fill(); x.fillStyle = '#0c4a6b'; const w = Math.max(26, 400 * rt[i]); x.beginPath(); x.roundRect(640 - w, y - 24, w, 26, 13); x.fill(); T(`${a} מתוך ${b}`, y, '700 30px Assistant', '#0d2f42', 90, 'left'); });
  S.ord.map((n, i) => LX(i)).forEach((l, i) => { const X = W - 200 - i % 3 * 340, Y = 1100 + (i / 3 | 0) * 118, U = UNITS[l.unit], ink = U.k ? '#0d2f42' : '#fff'; x.fillStyle = U.c; x.beginPath(); x.roundRect(X - 155, Y - 46, 310, 100, 14); x.fill(); T(U.n, Y, '700 36px Assistant', ink, X); T(`${(l.full || l.place).split(',')[0]} · ${S.res[i].pts}/${LAND_MAX}`, Y + 37, '600 26px Assistant', ink, X); });
  let y = 1318; if (so.length) { T('מקום חדש, לבד', y + 20, '700 38px Assistant', '#cf3a24'); y += 74; so.forEach(f => { const t = `${f[1]}: ${S.solo[f[0]].trim()}`; let z = 30; x.font = `600 ${z}px Assistant`; while (x.measureText(t).width > W - 170 && z > 18) x.font = `600 ${--z}px Assistant`; T(t, y, `600 ${z}px Assistant`, '#0d2f42', W - 85, 'right'); y += 50; }); }
  T(`${new Date().toLocaleDateString('he-IL')} · נבנה על ידי נדב שמגר בעזרת בינה מלאכותית`, H - 72, '600 28px Assistant', '#3f6073');
  if (!$('.cert')) return;
  app.innerHTML = `<div class="cert"><div class="pic"><img src="${c.toDataURL('image/png')}" alt="תעודת סיום, ציון ${sc} מתוך 100"></div><div class="row2"><p>${framed ? 'לחיצה ארוכה על התעודה שומרת אותה (במחשב: לחיצה ימנית).' : 'אפשר לשתף את התעודה או לצלם את המסך.'}</p>${framed ? '' : '<button class="cta" id="sh">שיתוף או שמירה כתמונה</button>'}<button class="sec" id="prac">אימון צניחות</button><button class="sec" id="hm">למסך הפתיחה</button></div></div>`;
  $('#hm').onclick = home; $('#prac').onclick = practice; fit();
  const sh = $('#sh'); if (sh) sh.onclick = async () => { const b = await new Promise(r => c.toBlob(r)), f = new File([b], 'נוחתים באטלס.png', { type: 'image/png' }); if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch {} } else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); } };
}

/* לבדיקות אוטומטיות */
window.atlasGame = { get S() { return S; }, set(o) { Object.assign(S, o); save(); }, home, warm, land, final, cert, total, practice, LX, traits, traitRun, domRun, quick, summary, about, fit, help, jump, judge, area, gridOf, xy };
home();
}
