/* נוחתים באטלס: מהלך המשחק.
   ארבעה שלבים: יחידות נוף, מאפיינים, איזו מפה, שאלת בגרות. בכל שלב צונחים. */
{
const app = $('#app'), live = $('#live');
const framed = (() => { try { return self !== top; } catch { return true; } })();
const KEY = 'nohatim-atlas-3', LET = ['א', 'ב', 'ג', 'ד'];
const STG = ['יחידות נוף', 'מאפיינים', 'איזו מפה?', 'שאלת בגרות'];
/* ניקוד, 100 נקודות:
   שלב 1: 13 צניחות, 2 כל אחת (1 אחרי חזרה, 0 בצניחה מודרכת). שלב 2: בכל מקום זיהוי 2 ושני מאפיינים 2 ו-2, ועוד 4 לנימוק ולניסוח.
   שלב 3: ארבע שאלות מפה (מיון 1, מפה 2, מציאה 1) ושתי השוואות, 4 כל אחת. שלב 4: שאלת הבגרות.
   זיהוי יחידות נוף שווה 26 + 8 + 9 = 43: מי שטועה בכולם מאבד יותר מ-40 */
const MAX = [26, 28, 24, 22];
const shuf = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]), rnd = n => Math.random() * n | 0;
const SIX = ['coast', 'plain', 'low', 'plat', 'mount', 'valley'];
/* הצלחות שצריך כדי לשלוט ביחידה. j צניחה לפי פקודה, w צניחת רוח. מישור חוף מקבל יותר. "מישור" בא רק בצניחת רוח, כדי לא לבלבל אותו עם מישור חוף */
const PROOF = { coast: 'jwj', plain: 'ww', low: 'jw', plat: 'jw', mount: 'jw', valley: 'jw' }, ALL1 = Object.values(PROOF).join('').length;
/* ארבעת המקומות של המשחק: מישור חוף ועוד שלוש יחידות, קודם מה שלא היה במשחק הקודם. רמת אוסט אורט (חריגה: רמה ירוקה) לא במשחק הראשון */
const BYU = Object.fromEntries(SIX.map(u => [u, LANDINGS.map((l, i) => i).filter(i => LANDINGS[i].unit === u)]));
const places = (last = [], g = 0) => { const one = u => { const a = shuf(BYU[u]).filter(i => g || LANDINGS[i].id !== 'ustyurt'); return a.find(i => !last.includes(i)) ?? a[0]; }, was = u => last.some(i => LANDINGS[i].unit === u); return shuf([one('coast'), ...shuf(SIX.slice(1)).sort((a, b) => was(a) - was(b)).slice(0, 3).map(one)]); };
/* לכל מקום: מאפיין פיזי ומאפיין אנושי לשלב 2, ומאפיין נוסף לשלב 3. בוחרים חלוקה שבה שלב 3 מבקש מפות שונות */
const deal = pl => { let best, top = -1; for (let n = 0; n < 60; n++) { const d = pl.map(i => { const T = LANDINGS[i].tasks, f = t => shuf(T.map((x, k) => k).filter(k => T[k].t === t)), p = f('p'), h = f('h'); return [p[0], h[0], shuf([...p.slice(1), ...h.slice(1)])[0]]; }), t3 = d.map((v, i) => LANDINGS[pl[i]].tasks[v[2]]), s = new Set(t3.map(t => t.map[0])).size * 2 + new Set(t3.map(t => t.t)).size; if (s > top) { top = s; best = d; } } return best; };
/* שתי ההשוואות: צניחה לפי שתי מפות, ומשפט על שתי מפות. עדיף מהמקומות של המשחק */
const pairs = (pl, tk) => { const ids = pl.map(i => LANDINGS[i].id), one = (A, no) => { const a = shuf(A.map((d, i) => i)).filter(i => A[i].r !== no); return a.find(i => ids.includes(A[i].r) && !asked(A[i])) ?? a.find(i => !asked(A[i])) ?? a[0]; }, asked = D => D.k.length > 1 && pl.some((i, n) => LANDINGS[i].id === D.r && tk[n].some(t => LANDINGS[i].tasks[t].map[0] === D.k)), p = one(PAIR), d = one(DUO, PAIR[p].r); return [d, p]; };
const fresh = (o = {}) => { const g = o.g == null ? 0 : o.g + 1, pl = places(o.pl, g); const tk = deal(pl); return { g, pl, tk, cmp: pairs(pl, tk), fx: o.fx == null ? rnd(2) : 1 - o.fx, open: g ? (o.open + 1 + rnd(2)) % 3 : rnd(2), name: '', mute: 0, nums: 0, best: 0, dm: {}, seen: [], warm: 0, pts: [0, 0, 0, 0], dn: [0, 0, 0, 0],
  u: { p: Object.fromEntries(SIX.map(u => [u, [...PROOF[u]].map(() => 0)])), b: {}, q: null, n: 0, first: 0, used: [], rg: [], wr: 0 }, s2: { i: 0, step: 0 }, s3: { i: 0, m: {} }, got: [[], [], [], []], fin: null, solo: {}, soloIn: 0, q: { k: '', miss: 0, x: [] }, st: { u: [0, 0], t: [0, 0], m: [0, 0], w: [0, 0] }, missU: [], seed: Math.random() * 1e9 | 0 }; };
let S = fresh();
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && Array.isArray(o.pl) && o.u) S = { ...S, ...o }; else { const p = JSON.parse(localStorage.getItem('nohatim-atlas-2')); if (p) S = { ...S, name: p.name || '', mute: p.mute || 0, nums: p.nums || 0 }; } } catch {}
NUMS = S.nums;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const total = () => S.pts.reduce((a, b) => a + b, 0);
/* הטעויות נשמרות, כך שרענון של הדף לא מוחק אותן */
let PQ = {}; /* באימון לא נוגעים בהתקדמות */
const Q = k => { if (/^p\d/.test(k)) return PQ.k === k ? PQ : PQ = { k, miss: 0, x: [] }; if (S.q.k !== k) { S.q = { k, miss: 0, x: [] }; save(); } return S.q; };
/* סדר התשובות שונה אצל כל תלמיד, ונשמר גם אחרי רענון */
const mix = (key, a) => { let s = S.seed; for (const ch of key) s = (s * 31 + ch.charCodeAt(0)) >>> 0; const r = a.map((v, i) => i); for (let i = r.length - 1; i > 0; i--) { s = (s * 1664525 + 1013904223) >>> 0; const j = (s >>> 8) % (i + 1); [r[i], r[j]] = [r[j], r[i]]; } return r; };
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
const hud = (t, p = '') => `<div class="hud"><span>${t}</span><span class="sp"></span><span class="pts">${p}</span><button id="hm" aria-label="למסך הפתיחה, ההתקדמות נשמרת">${HOME}</button><button id="hlp" aria-label="דף הסיכום">${QM}</button><button id="mute" aria-label="${S.mute ? 'הפעלת צליל' : 'השתקת צליל'}">${SPK(S.mute)}</button></div>`;
const pts = () => { const h = $('.pts'); if (h && S.u.q && !S.dn[0] && $('.hud span').textContent.startsWith('שלב 1')) h.textContent = prog(0); };
/* צניחה על המפה: box המסגרת, at היעד. אם התמונות לא נטענו, מצנח מצויר */
const sound = () => S.mute ? null : (AC ||= new (self.AudioContext || self.webkitAudioContext)());
const fall = (box, at, quick, water, done) => { if (calm) return done(); const id = ++loop;
  if (typeof DROP !== 'undefined' && DROP.ok) return DROP.play(box, at, { quick, water, onLand: snd.land, alive: () => id === loop, audio: sound }, done);
  const p = document.createElement('div'); p.className = 'drop'; p.innerHTML = PARA; box.append(p); run(t => { if (!box.isConnected) return false; const s = Math.min(1, t / 1.2), e = 1 - (1 - s) ** 2; p.style.left = at[0] / 10 + Math.sin(t * 5) * 3 * (1 - s) + '%'; p.style.top = -30 + (at[1] / 10 + 30) * e + '%'; p.style.transform = `translate(-50%,-96%) scale(${1.3 - .85 * e}) rotate(${Math.sin(t * 4) * 8 * (1 - s)}deg)`; if (s >= 1) { snd.land(); setTimeout(() => p.remove(), 450); done(); return false; } }); };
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
  if (mode != null) HM = mode; const p = $('.panel'); SC = null; p.className = 'panel'; p.innerHTML = html; $('#hm').onclick = home; hold(p);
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
function choose(key, o, done, { once, onMiss, soft } = {}) {
  const q = Q(key), bs = $$('[data-o]');
  q.x.forEach(i => { const b = bs.find(b => +b.dataset.o === i); if (b) { b.disabled = true; if (!soft || o[i][0] !== soft[0]) b.classList.add('bad'); } });
  bs.forEach(b => b.onclick = () => {
    const i = +b.dataset.o, r = o[i]; if (b.disabled) return;
    if (r[1]) { bs.forEach(x => x.disabled = true); b.classList.add('good'); done(r[2], q.miss); }
    else if (soft && o[i][0] === soft[0]) { b.disabled = true; q.x.push(i); save(); note(soft[1]); } /* תשובה שיש בה היגיון: הערה, בלי טעות */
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

/* ---------- השלבים ---------- */
const FX = () => FINALS[S.fx];
const has = (u, k) => S.u.p[u][k] === 1, got = u => S.u.p[u].filter(v => v === 1).length, full = u => got(u) === PROOF[u].length;
const got6 = () => SIX.filter(full).length, gotN = () => SIX.reduce((a, u) => a + got(u), 0), weak = () => SIX.filter(u => S.u.p[u].includes(3));
const prog = n => [() => S.u.wr && S.u.q && S.u.q.length ? `סיבוב קצר: ${S.u.wr - S.u.q.length + 1} מתוך ${S.u.wr}` : `${gotN()} מתוך ${ALL1} מצנחים`, () => { const k = S.s2.step, i = S.s2.i; return `מקום ${Math.min(4, i + 1)}/4, שאלה ${k > 3 ? 4 : i % 2 && k > 1 ? k : k + 1}/4`; }, () => `${Math.min(6, S.s3.i + 1)} מתוך 6`, () => `${Math.min(9, (S.fin ? S.fin.step : 0) + 1)} מתוך 9`][n]();
const hudS = n => hud(`שלב ${n + 1}: ${STG[n]}`, prog(n));
const nextStage = () => { const n = S.dn.indexOf(0); return n < 0 ? S.named ? cert() : nameIt() : stage(n); };
const stage = n => (snd.flip(), [s1, s2, s3, final][n]());
/* מסך סיום של שלב: ציון, כפתור לשלב הבא, ואפשרות לעצור */
const ender = n => { const nx = S.dn.indexOf(0), lab = nx < 0 ? 'לתעודה שלי' : `לשלב ${nx + 1}: ${STG[nx]}`; return { html: `<p class="sub">ניקוד השלב: ${S.pts[n]} מתוך ${MAX[n]}</p><button class="cta end" id="next">${lab}</button><button class="ghost" id="bk">מספיק להיום, ההתקדמות נשמרת</button>`, on() { $('#next').onclick = nextStage; $('#bk').onclick = home; } }; };

/* ---------- פתיחה ---------- */
const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#3f6073" stroke-width="2.600"/><rect x="4.500" y="10.500" width="15" height="10.500" rx="2" fill="#3f6073"/></svg>';
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 13 5 5L20 6" fill="none" stroke="#fff" stroke-width="4"/></svg>';
const LINE = ['צונחים עד ששולטים בכל יחידות הנוף.', 'בכל מקום מזהים יחידת נוף ומוצאים מאפיינים.', 'יש יחידת נוף ויש מאפיין. באיזו מפה נסתכל?', 'שלוש ערים על מפה אחת, במבנה של שאלת בגרות.'];
function home() {
  loop++;
  /* כל עוד לא שיחקו, כל כניסה מהמסך הזה יוצאת למסלול אחר */
  const begun = S.warm || S.u.n || S.q.miss || S.dn.some(Boolean) || S.s2.step || S.s2.i || S.s3.i || Object.keys(S.s3.m).length || S.fin;
  if (!begun) { const f = fresh({ g: S.g - 1, pl: S.pl, fx: 1 - S.fx, open: S.open }); Object.assign(S, { pl: f.pl, tk: f.tk, cmp: f.cmp, fx: S.g ? S.fx : rnd(2), open: f.open, seed: f.seed, u: f.u }); }
  const cur = S.dn.indexOf(0), done = cur < 0, open = n => S.all || S.dn[n] || n === cur || n > 0 && S.dn[n - 1];
  const started = [S.u.n, S.s2.i || S.s2.step || /^2_/.test(S.q.k), S.s3.i || Object.keys(S.s3.m).length, S.fin];
  const pr = n => S.dn[n] ? 'הושלם' : started[n] ? [() => `${gotN()} מתוך ${ALL1}`, () => `מקום ${S.s2.i + 1} מתוך 4`, () => `${S.s3.i + 1} מתוך 6`, () => `${Math.min(9, S.fin.step + 1)} מתוך 9`][n]() : '';
  app.innerHTML = `<div class="home"><div class="hero"><h1>נוחתים באטלס</h1><p><b>מטרת המשחק: לימוד של יחידות נוף באטלס, ושל המאפיינים הפיזיים והאנושיים שלהן.</b></p><div class="para">${(typeof DROP !== 'undefined' && DROP.hero()) || PARA}</div></div>
<div class="sheet"><ol class="path">${STG.map((t, n) => `<li><button data-s="${n}" class="${S.dn[n] ? 'dn' : n === cur ? 'on' : open(n) ? 'op' : 'lk'}" ${n === cur ? 'aria-current="step"' : ''} aria-label="שלב ${n + 1}: ${t}. ${pr(n) || (open(n) ? 'פתוח' : 'עוד לא הגעתם אליו')}"><i>${S.dn[n] ? TICK : open(n) ? n + 1 : LOCK}</i><b>${t}</b><small>${pr(n)}</small></button></li>`).join('')}</ol>
<div class="nx"><p>${done ? 'סיימתם את ארבעת השלבים. אפשר להתחיל משחק חדש, במקומות אחרים.' : `<b>שלב ${cur + 1}.</b> ${LINE[cur]}`}</p></div>
<button class="cta" id="go">${done ? 'לתעודה שלי' : started[cur] || cur === 0 && S.warm ? `ממשיכים בשלב ${cur + 1}` : cur ? `מתחילים את שלב ${cur + 1}` : 'מתחילים לצנוח'}</button>
<div class="direct"><b>או אימון, בלי ניקוד:</b><button class="sec" id="prac">צניחות</button><button class="sec" id="trt">מאפיינים ומפות</button><button class="sec" id="sum">דף הסיכום</button></div>
<p class="credit">המשחק נבנה ופותח על ידי נדב שמגר בעזרת בינה מלאכותית</p>
<div class="links"><button class="ghost" id="abt">על המשחק</button>${begun ? '<button class="ghost" id="re">משחק חדש</button>' : ''}</div></div></div>`;
  $('#go').onclick = nextStage; $('#trt').onclick = traits; $('#prac').onclick = practice; $('#sum').onclick = () => summary(); $('#abt').onclick = about;
  $$('[data-s]').forEach(b => b.onclick = () => { const n = +b.dataset.s; if (open(n)) return stage(n); snd.flip();
    $('.nx').innerHTML = `<p>שלב ${n + 1} ייפתח אחרי שמסיימים את שלב ${n}. בינתיים אפשר להתאמן, בכפתורים שלמטה.</p>`; fit(); });
  const re = $('#re'); if (re) re.onclick = () => { if (re.dataset.y) { if (Date.now() - re.dataset.y < 700) return; const { name, mute, best, nums, dm, seen, all } = S; S = { ...fresh(S), name, mute, best, nums, dm, seen, all }; save(); home(); } else { re.dataset.y = Date.now(); re.textContent = 'למחוק ולצאת למקומות חדשים? לחצו שוב'; fit(); } };
  fit(); const hero = $('.hero'); hero.prepend(globe.cv); globe.cv.style.opacity = 1;
  const put = () => { const w = hero.clientWidth, h = hero.clientHeight, p = $$('.hero p').filter(x => x.offsetHeight).pop(), top = p.offsetTop + p.offsetHeight + 12, r = w > h ? Math.max(h * .3, Math.min(w * .42, (h - top) * .72)) : w * .52; globe.set({ R: r * 2 / Math.min(w, h), cx: w > h ? .5 : .55, cy: 1 - (top + r) / h }); };
  globe.wait.then(ok => { if (!$('.hero')) return; if (!ok) { hero.style.background = `#58aadc url(${M.img.globe}) 55% 100%/260% no-repeat`; globe.cv.remove(); return; } put(); globe.set({ lon: .55, lat: .42 }); globe.draw(); if (!calm) run(t => { if (!$('.hero')) return false; put(); globe.set({ lon: .55 + t * .05, lat: .42 }); globe.draw(); }); });
}
function summary(tab = 'u', on) {
  loop++; enter(); app.innerHTML = `<div class="page"><h1>דף הסיכום</h1>${helpHTML(tab, on)}<button class="cta back">למסך הפתיחה</button></div>`;
  $$('[data-t]').forEach(b => b.onclick = () => summary(b.dataset.t)); taps(app, u => summary('u', u)); $('.back').onclick = home; fit();
}
function about() {
  loop++; enter(); app.innerHTML = `<div class="page"><h1>על המשחק</h1><p>המשחק נבנה ופותח על ידי נדב שמגר בעזרת בינה מלאכותית.</p><p>כדאי לפתוח לידכם את האטלס. בסוף ארבעת השלבים מקבלים תעודה עם ציון.</p><p>המשחק לא אוסף מידע, וההתקדמות נשמרת רק במכשיר הזה.</p><p>המפות צוירו למשחק מנתונים פתוחים (NASA, NOAA, Natural Earth, מודל הלוחות PB2002 ומיפוי קפן-גייגר). המפות הכלכליות ומפת המשקעים סכמטיות, והרי האפלצ'ים מצוירים ברכס רציף.</p><label class="chk"><input type="checkbox" id="nb" ${S.nums ? 'checked' : ''}>מספרי גובה על המפה, למי שמתקשה להבדיל בין הצבעים</label><label class="chk"><input type="checkbox" id="al" ${S.all ? 'checked' : ''}>לפתוח את כל השלבים, אם המורה ביקש לעבור ישר לשלב מסוים</label><button class="cta back">למסך הפתיחה</button></div>`;
  $('#nb').onchange = e => { NUMS = S.nums = +e.target.checked; save(); }; $('#al').onchange = e => { S.all = +e.target.checked; save(); }; $('.back').onclick = home; fit();
}

/* ---------- פתיחות של שלב 1, בלי ניקוד ----------
   משחק ראשון: החתך של הכרזה, ואחריו צניחה או חידות. במשחקים הבאים: צניחה מיד, חידות, או חתך של קו על המפה */
const HW = 'פתיחה, בלי ניקוד';
function warm() {
  loop++; shell(); S.q = { k: '', miss: 0, x: [] }; const end = () => { S.warm = 1; save(); s1(); }, FIRST = 'לצניחה הראשונה';
  const poster = on => {
    setMap(mapSVG('jordan', 'phys'), 1); $('.mapcol').classList.add('loose');
    panel(`${hud(HW)}<h2>אלה יחידות הנוף</h2><p class="sub">הקישו על כל יחידה וקראו עליה. הגובה במטרים כתוב בצד ומתחת לשם.</p>${strip(on, 1)}<p class="hd"><b>${on ? UNITS[on].n : 'יחידות נוף'}</b>${on ? UNITS[on].d : 'חלוקה של פני השטח לאזורים בעלי מאפיינים דומים. ים ומדבר אינם יחידות נוף.'}</p><button class="cta" id="st">${S.open === 1 ? 'לחידות: מי אני?' : FIRST}</button>`, 2);
    taps($('.panel'), poster); $('#st').onclick = S.open === 1 ? () => who(0) : end;
  };
  /* חידות: שלוש יחידות נוף, רמז אחר רמז */
  const RD = shuf(RIDDLES).slice(0, 3);
  const who = n => {
    loop++; const [u, cl] = RD[n], U = ['coast', 'low', 'plat', 'mount', 'valley'], fin = n > 1; let k = 1; $('.mapcol').classList.add('loose', 'gone');
    panel(`${hud(HW)}<h2>מי אני? חידה ${n + 1} מתוך 3</h2><ol class="clues"></ol><button class="sec" id="more">רמז נוסף</button><div class="chips five" style="--n:2">${U.map((u, i) => `<button data-o="${i}">${UNITS[u].n}</button>`).join('')}</div>`, 2);
    const draw = () => { $('.clues').innerHTML = cl.slice(0, k).map(t => `<li>${t}</li>`).join(''); const m = $('#more'); if (m && k > 2) m.remove(); }; draw(); $('#more').onclick = () => { k++; snd.flip(); draw(); };
    choose('w' + n, U.map(x => [x, x === u]), () => { k = 3; draw(); fb(1, `${UNITS[u].n}. ${UNITS[u].d}`, () => fin ? end() : who(n + 1), fin ? FIRST : 'לחידה הבאה'); $('.fb').insertAdjacentHTML('afterend', strip(u)); },
      { onMiss: i => { k = Math.min(3, k + 1); draw(); fb(0, `${UNITS[U[i]].n}: ${UNITS[U[i]].d}`); } });
  };
  /* קו על המפה, והחתך שלו */
  const line = () => {
    const w = WARMS[rnd(2)], A = xy(w.r, ...w.a), B = xy(w.r, ...w.b), st = [w.show, ...w.stops], done = [1]; let cur = 1; PR = w.r;
    const pt = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], col = i => done[i] && '#0c4a6b';
    const ln = `<path d="M${A}L${B}" stroke="#fff" style="stroke-width:calc(var(--k)*6px)" stroke-linecap="round"/><path d="M${A}L${B}" stroke="#cf3a24" style="stroke-width:calc(var(--k)*3px)" stroke-linecap="round"/>`;
    const ask = () => {
      setMap(mapSVG(w.r, 'phys', { line: ln, nums: st.map((s, i) => { const [x, y] = pt(s.t); return { x, y, off: s.off || [14, -27], on: i === cur, c: col(i) }; }) }), 1); const s = st[cur], U = ['coast', 'low', 'plat', 'mount', 'valley'], fin = cur === st.length - 1;
      panel(`${hud(HW)}<div id="pf">${profile(A, B, st.map((s, i) => ({ t: s.t, on: i === cur, c: col(i) })))}</div><h2>איזו יחידת נוף נמצאת בנקודה ${cur + 1}?</h2><p class="sub">${w.from} נקודה 1 היא מישור חוף.</p><div class="chips five" style="--n:2">${U.map((u, i) => `<button data-o="${i}">${UNITS[u].n}</button>`).join('')}</div>`, 2);
      choose('w' + cur, U.map(u => [u, u === s.u, s.clue]), () => { done[cur] = 1; fb(1, `${UNITS[s.u].n}. ${UNITS[s.u].d}`, () => { cur++; fin ? end() : ask(); }, fin ? FIRST : 'לנקודה הבאה'); }, { onMiss: (i, m) => fb(0, m > 1 ? `${s.clue} ${UNITS[s.u].d}` : s.clue) });
    }; ask();
  };
  !S.g ? poster() : S.open === 1 ? who(0) : S.open === 2 ? line() : end();
}

/* ---------- טיסה ---------- */
let last = [32, 35];
function fly(L, html, then) {
  shell(); const [la, lo] = L.globe, D = Math.PI / 180, a0 = last[0] * D, o0 = last[1] * D; last = [la, lo];
  const b = setMap(`<div class="shot" style="opacity:0;transition:opacity .5s">${mapSVG(L.id, 'phys')}</div>`, 1); panel(html, 2);
  if (calm || !globe.ok) { $('.shot', b).style.opacity = 1; return then(); }
  let over = 0; const end = () => { if (over) return; over = 1; loop++; then(); };
  b.append(globe.cv); globe.cv.style.opacity = 1; const sk = document.createElement('button'); sk.className = 'skip'; sk.textContent = 'דילוג'; sk.onclick = end; b.append(sk);
  let dl = lo * D - o0, s = 0; dl = Math.atan2(Math.sin(dl), Math.cos(dl)); const E = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
  globe.set({ cx: .5, cy: .5, R: .8, lon: o0, lat: a0 });
  run(t => { if (over || !b.isConnected) return false; const a = E(Math.min(1, t / 1.4)), z = Math.max(0, Math.min(1, (t - .8) / 1)); globe.set({ lon: o0 + dl * a, lat: a0 + (la * D - a0) * a, R: .8 * 13 ** (z * z) }); globe.draw(); if (t > 1.6 && !s) { s = 1; $('.shot', b).style.opacity = 1; globe.cv.style.opacity = 0; } if (t > 2.2) { end(); return false; } });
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
  /* cut: גבול אלכסוני, למשל קו הפסגות. [רוחב, אורך, שיפוע, 1 מדרום לקו או -1 מצפון לו] */
  const side = (la, lo) => !J.cut || (J.cut[0] + J.cut[2] * (lo - J.cut[1]) - la) * J.cut[3] >= 0;
  const pl = i => { const la = w[1] - ((i / N | 0) + .5) * CS / w[3], lo = w[0] + (i % N + .5) * CS / w[2]; return la >= (J.n ?? -99) && la <= (J.s ?? 99) && lo >= (J.w ?? -999) && lo <= (J.e ?? 999) && side(la, lo); };
  const se = i => (!J.sea || g.sea[i] <= J.sea * 2) && (!J.far || g.sea[i] > J.far * 2), ok = i => lo0(i) && se(i) && pl(i), h = g.h[c];
  /* לצביעה: כל יחידת הנוף ולא רק החלק שבפקודה. J.all מגבולות רחבים יותר */
  const A = J.all, show = i => { if (!A) return ok(i); const la = w[1] - ((i / N | 0) + .5) * CS / w[3], lo = w[0] + (i % N + .5) * CS / w[2]; return lo0(i) && se(i) && la >= (A.n ?? -99) && la <= (A.s ?? 99) && lo >= (A.w ?? -999) && lo <= (A.e ?? 999) && side(la, lo); };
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
/* פקודת צניחה. o: key, hud, cat, mode, board (לוח השליטה), guide (השטח מסומן), again, award(טעויות) מיד עם הנחיתה, then, lab */
function jump(J, o) {
  loop++; shell(); const q = Q(o.key); let aim = null, lock = 0, tries = '', falls = 0;
  const box = setMap(mapSVG(J.r, 'phys'), 1), svg = $('svg.map', box); svg.insertAdjacentHTML('beforeend', '<g id="tr"></g><g id="aim"></g>'); svg.style.touchAction = 'none'; svg.style.cursor = 'crosshair'; svg.tabIndex = 0; svg.setAttribute('aria-label', 'מפה. בחרו מקום נחיתה בהקשה, או בחצים ובמקש רווח');
  panel(`${o.hud()}<span class="cat">${o.cat}</span><h2>${J.t}</h2><p class="sub" id="how">${o.guide ? 'צניחה מודרכת: השטח מסומן במפה. נחתו בתוכו.' : 'הקישו על המפה כדי לבחור מקום. אפשר לגרור ולדייק.'}</p>${o.board ? board() : ''}<button class="cta" id="jump" disabled>צונחים</button>`, o.mode);
  const def = `${UNITS[J.u].n}: ${UNITS[J.u].d}`, show = all => { let b = -1, n = -1; const g = judge(J, 500, 500); for (let i = 0; i < N * N; i += 5) if (g.ok(i)) { const k = [-7, 7, -7 * N, 7 * N].filter(d => g.ok(i + d)).length; if (k > n) { n = k; b = i; } } if (b >= 0) $('#ar').innerHTML = all ? area(J, b, g.ok, g.show) : area(J, b, g.ok); };
  if (o.guide) { show(); $('#ar').style.opacity = .6; }
  const put = () => { $('#aim').innerHTML = aimAt(aim); const j = $('#jump'); if (j) j.disabled = !aim; };
  let st = null; const at = (e, up) => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - up - r.top) / r.height].map(v => Math.round(Math.max(4, Math.min(996, v * 1000)))); };
  svg.onpointerdown = e => { if (lock) return; st = [e.clientX, e.clientY, 0]; svg.setPointerCapture(e.pointerId); aim = at(e, 0); put(); };
  /* בגרירה באצבע הכוונת עולה מעל האצבע, כדי שלא תסתיר את היעד */
  svg.onpointermove = e => { if (!st || lock) return; if (Math.hypot(e.clientX - st[0], e.clientY - st[1]) > 16) st[2] = 1; if (st[2]) { aim = at(e, e.pointerType === 'touch' ? 52 : 0); put(); } };
  svg.onpointerup = svg.onpointercancel = () => st = null;
  svg.onkeydown = e => { const d = { ArrowUp: [0, -16], ArrowDown: [0, 16], ArrowLeft: [-16, 0], ArrowRight: [16, 0] }[e.key]; if (lock) return; if (d) { e.preventDefault(); aim = (aim || [500, 500]).map((v, i) => Math.max(4, Math.min(996, v + d[i]))); put(); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (aim) $('#jump').click(); } };
  const marker = (n, done) => { const is = $$('.scale i'); is.forEach(x => x.classList.remove('on')); if (n < 0 || !is.length) return done(); let b = 9; const step = () => { is.forEach((x, i) => x.classList.toggle('on', i === b)); if (b <= n) return done(); b--; tone(300 + b * 45, .05, 'triangle', .05); setTimeout(step, 90); }; if (calm) { is[n].classList.add('on'); done(); } else step(); };
  const finish = r => { $('.panel > .board')?.remove(); $('#ar').style.opacity = 1; r ? $('#ar').innerHTML = area(J, r.c, r.ok, r.show) : show(1); $('#aim').innerHTML = ''; $('#how').remove(); $('#jump').remove(); svg.onpointerdown = svg.onkeydown = null; svg.style.cursor = ''; svg.style.touchAction = ''; svg.removeAttribute('tabindex'); o.award(q.miss); pts(); };
  const more = () => o.guide ? ' צניחה מודרכת לא ממלאת מצנח.' : o.board && o.again && q.miss ? again1(J.u) : '', cap = () => $('.fb').insertAdjacentHTML('afterend', o.board ? board(J.u) + RULE() : strip(J.u));
  $('#jump').onclick = () => {
    if (!aim || lock) return; lock = 1; $('#jump').disabled = true; $('.fbwrap')?.remove(); const r = judge(J, ...aim), w = isNaN(r.h);
    fall(box, aim, falls++ > 0 || S.u.n > 2, w, () => marker(w ? -1 : bandOf(r.h), () => {
      if (!$('#aim')) return; const hm = r.h < 0 ? 'במקום שנמוך מפני הים' : `בגובה ${BAND[bandOf(r.h)][1]} מטר`;
      if (r.k === 'hit') { finish(r); fb(1, `נחתתם ${hm}. כל השטח המסומן הוא אותה יחידת נוף: ${J.name || UNITS[J.u].n}.${more()}`, o.then, o.lab); return cap(); }
      if (r.k === 'water' || r.k === 'far') { lock = 0; $('#jump').disabled = false; note(r.k === 'water' ? 'נחתתם במים. ים, אוקיינוס ואגם אינם יחידת נוף. בחרו מקום ביבשה. הצניחה הזו לא נספרת.' : 'הצבע ירוק, וזה נכון. מישור חוף צמוד לים, אז התקרבו לחוף. הצניחה הזו לא נספרת.'); return; }
      q.miss++; save(); tries += `<g transform="translate(${aim})"><g style="transform:scale(var(--k))"><path d="M-7-7 7 7M7-7-7 7" stroke="#fff" stroke-width="7"/><path d="M-7-7 7 7M7-7-7 7" stroke="#b3261e" stroke-width="3.500"/></g></g>`; $('#tr').innerHTML = tries; aim = null; put();
      if (q.miss > 2) { finish(); fb(0, `המטרה מסומנת על המפה. ${def}${more()}`, o.then, o.lab); cap(); }
      else { lock = 0; fb(0, r.k === 'place' ? `הצבע מתאים, אבל המקום לא. ${J.where}` : `נחתתם ${hm}, והצבע שם ${COLN[bandOf(r.h)]}. ${def}`); }
    }));
  };
}

/* ---------- שלב 1: יחידות נוף ---------- */
/* לוח השליטה: החתך של הכרזה נצבע יחידה אחר יחידה, ומצנח לכל הצלחה */
let bid = 0;
const chute = (x, y, k) => `<g transform="translate(${x} ${y}) scale(1.4)">${k === 2 ? '<path d="M-17 10A18 18 0 1 0-8-14M-8-14l-13-1M-8-14l-3 12" fill="none" stroke="#0c4a6b" stroke-width="6" stroke-linecap="round"/>' : `<path d="M-23 0A23 23 0 0 1 23 0Z" fill="${k === 1 ? '#cf3a24' : k === 3 ? '#b9c9d2' : 'none'}" stroke="${k ? '#0d2f42' : '#8aa5b4'}" stroke-width="3.500"/><path d="M-21 2 0 24 21 2" fill="none" stroke="${k ? '#0d2f42' : '#8aa5b4'}" stroke-width="3.500"/>`}</g>`;
const board = on => { const z = ++bid, Y = y => (y - 352) * .46 + 6, P = PATH.replace(/(\d+) (\d+)/g, (m, a, b) => `${a} ${Y(+b).toFixed(0)}`);
  return `<svg class="board" viewBox="372 0 1428 450" role="img" aria-label="${SIX.map(u => `${UNITS[u].n}: ${got(u)} מתוך ${PROOF[u].length}`).join('. ')}"><defs>${PX.map(p => `<clipPath id="b${z}_${p[0]}"><rect x="${p[1]}" y="0" width="${p[2] - p[1]}" height="236"/></clipPath>`).join('')}</defs>${PX.map(p => { const u = p[0], g = S.u.p[u], n = got(u), X = (p[1] + p[2]) / 2, W = 78; return `<g><path d="${P}V236H372Z" clip-path="url(#b${z}_${u})" fill="${n ? UNITS[u].c : '#d3e0e7'}" opacity="${n && !full(u) ? .5 : 1}"/><path d="${P}" clip-path="url(#b${z}_${u})" fill="none" stroke="#4a2408" stroke-width="9" opacity="${n ? 1 : .45}"/>${on === u ? `<rect x="${p[1] + 4}" y="4" width="${p[2] - p[1] - 8}" height="442" rx="14" fill="none" stroke="#cf3a24" stroke-width="8"/>` : ''}${p[3].map((t, i) => `<text x="${X}" y="${p[3].length > 1 ? 286 + i * 50 : 311}" text-anchor="middle" font-size="52" font-weight="800" font-family="Assistant" fill="#0d2f42">${t}</text>`).join('')}${g.map((v, i) => chute(X + (g.length - 1) * W / 2 - i * W, 396, v || (S.u.b[u] === i + 1 ? 2 : 0))).join('')}</g>`; }).join('')}</svg>`; };
/* המפה של שאלת הבגרות לא מופיעה בשלב 1 */
const fine = r => r !== FX().r, used = k => S.u.used.includes(k), late = r => S.u.rg.slice(-2).includes(r);
const pickJ = u => { const a = shuf(JUMPS.map((j, i) => i).filter(i => JUMPS[i].u === u && fine(JUMPS[i].r))), f = [i => !used('j' + i) && !late(JUMPS[i].r), i => !used('j' + i), () => 1], i = f.map(t => a.find(t)).find(v => v != null); S.u.used.push('j' + i); S.u.rg.push(JUMPS[i].r); return { j: i }; };
/* צניחת רוח: נקודה שנבדקה מראש, ולא אחד המקומות של שלב 2, כדי שהזיהוי שם יהיה חדש */
const pickW = u => {
  const a = shuf(PTS[u].map((p, i) => i).filter(i => fine(PTS[u][i][0]))), k = i => 'w' + u + i, f = [i => !used(k(i)) && !late(PTS[u][i][0]), i => !used(k(i)), () => 1], i = f.map(t => a.find(t)).find(v => v != null), p = PTS[u][i]; S.u.used.push(k(i)); S.u.rg.push(p[0]); return { w: [p[0], ...xy(p[0], p[1], p[2])] };
};
/* גבולות גובה לצביעת היחידה אחרי צניחת רוח */
const HB = { coast: { h: [0, 200], sea: 14 }, plain: { h: [0, 200], far: 14 }, low: { h: [200, 500] }, plat: { h: [500, 1000] }, mount: { h: [1000, 9999] } };
const areaAt = (r, u, at) => { const q = JUMPS.find(j => j.r === r && j.u === u && j.all), j = q ? { r, u, h: q.h, sea: q.sea, cut: q.cut, ...q.all } : u === 'valley' ? null : { r, u, ...HB[u] }; if (!j) return ''; const g = judge(j, ...at); return area(j, g.c, g.ok); };
function s1() {
  const F = S.u; if (S.dn[0]) return end1(); if (!S.warm) return warm(); shell();
  /* סיבוב ראשון: כל יחידה פעם אחת. סיבוב שני: ההצלחות שנשארו, קודם צניחות רוח */
  if (!F.q) { let a = shuf(SIX); if (a[0] === 'valley') a = [...a.slice(1), 'valley']; const r = rnd(2), k1 = a.map((u, i) => u === 'plain' ? 0 : (i + r) % 2); F.q = [...a.map((u, i) => [u, k1[i], 0]), ...shuf(a.flatMap((u, i) => [...PROOF[u]].map((v, k) => [u, k, 0]).filter(v => v[1] !== k1[i]))).sort((x, y) => (PROOF[y[0]][y[1]] === 'w') - (PROOF[x[0]][x[1]] === 'w'))]; spread(F.q, 6); }
  /* תקרה: אחרי 18 צניחות סוגרים את הסיבוב, ומציעים סיבוב קצר על מה שנשאר */
  if (!F.wr && F.n >= 18) { F.q.forEach(([u, k, n]) => { if (n < 9 && F.p[u][k] !== 1) F.p[u][k] = 3; }); F.q = []; F.b = {}; }
  if (!F.q.length) { S.dn[0] = weak().length && !F.wr ? 0 : 1; save(); return end1(); }
  /* יחידה שחוזרת לבדה: מקדימים לה יחידה אחרת שכבר נשלטת, כדי שהחזרה לא תגלה את התשובה */
  if (F.q.length === 1 && F.q[0][2] === 1 && PROOF[F.q[0][0]][F.q[0][1]] === 'w') { const o = shuf(SIX.filter(u => full(u) && u !== F.q[0][0])); if (o.length) F.q.unshift([o.includes('coast') ? 'coast' : o[0], 1, 9]); }
  const it = F.q[0], w = PROOF[it[0]][it[1]] === 'w'; it[3] ||= w ? pickW(it[0]) : pickJ(it[0]); save();
  if (w) return wind(it);
  jump(JUMPS[it[3].j], { key: `1j${F.n}`, hud: () => hudS(0), cat: it[2] === 1 ? 'פקודת צניחה, הזדמנות נוספת' : 'פקודת צניחה', mode: 2, board: 1, guide: it[2] === 2, again: it[2] < 2, award: m => prove(it, !m), then: s1, lab: 'לצניחה הבאה' });
}
/* אותה יחידה לא מופיעה פעמיים ברצף */
const spread = (q, from) => { for (let i = Math.max(1, from); i < q.length; i++) if (q[i][0] === q[i - 1][0]) { const j = q.findIndex((v, k) => k > i && v[0] !== q[i - 1][0]); if (j > 0) q.splice(i, 0, q.splice(j, 1)[0]); } };
/* טעות מחזירה את היחידה אחרי כמה צניחות אחרות, במקום אחר. אחרי שתי טעויות: צניחה מודרכת, בלי ניקוד */
function prove(it, ok) {
  const F = S.u, [u, k, n] = it; F.n++; F.q.shift(); if (n === 9) return save(); stat('u', ok && !n); if (!ok && !n) S.missU.push(u);
  /* n: 0 ראשונה, 1 חזרה, 2 מודרכת, 3 סיבוב קצר (בלי חזרות). החץ על הלוח רק כשחוזרת פקודה, כי בצניחת רוח הוא היה מגלה את התשובה */
  if (ok || n > 1) { F.p[u][k] = ok && n !== 2 ? 1 : 3; delete F.b[u]; if (!n) F.first++; if (ok) S.pts[0] += [2, 1, 0, 1][n]; } else { if (PROOF[u][k] === 'j') F.b[u] = k + 1; F.q.splice(Math.min(3 + rnd(2), F.q.length), 0, [u, k, n + 1]); } save();
}
const BACK = { coast: 'יחזור', plain: 'יחזור', low: 'תחזור', plat: 'תחזור', mount: 'יחזור', valley: 'יחזור' };
const again1 = u => S.u.b[u] ? ` ${UNITS[u].n.split(' / ')[0]} ${BACK[u]} בעוד כמה צניחות, במקום אחר.` : '';
/* פעם אחת, אחרי הצניחה הראשונה: איך אוספים מצנחים */
const RULE = () => S.u.n === 1 ? `<p class="sub2">כל הצלחה בניסיון הראשון ממלאת מצנח. אוספים ${ALL1}: שניים לכל יחידת נוף, ושלושה למישור חוף.</p>` : '';
const WHY = { coast: 'השטח נמוך ושטוח, וצמוד לים.', plain: 'השטח נמוך ושטוח.', low: 'אלה שיפולי ההר.', plat: 'השטח גבוה ושטוח.', mount: 'זה אזור גבוה, בצבע חום.', valley: 'השטח נמוך, ומשני צידיו אזור גבוה.' };
function wind(it) {
  loop++; const u0 = it[0], [r, x, y] = it[3].w, at = [x, y], box = setMap(mapSVG(r, 'phys'), 1), key = `1w${S.u.n}`;
  panel(`${hudS(0)}<span class="cat">צניחת רוח</span><h2>הרוח סוחפת אתכם</h2><p class="sub">חכו לנחיתה. מיד תצטרכו לומר באיזו יחידת נוף אתם.</p>`, 2);
  const ask = () => {
    setMap(mapSVG(r, 'phys', { pin: at }), 1); let U = chipsFor(u0 === 'plain' || u0 !== 'coast' && mix(key + 'c', [0, 1])[0]).filter(u => u !== 'sea' && (u !== 'desert' || r === 'libya' || r === 'jordan')); if (it[2] === 2) { const o = U.filter(u => u !== u0 && u !== 'desert'); U = U.filter(u => u === u0 || u === o[S.u.n % o.length]); }
    panel(`${hudS(0)}<h2>באיזו יחידת נוף נחתתם?</h2><p class="sub">${it[2] === 2 ? 'צניחה מודרכת: נשארו שתי אפשרויות. ' : ''}בדקו צבע, סביבה ושם.</p><div class="chips" style="--n:3">${U.map((u, n) => `<button data-o="${n}">${UNITS[u].n}</button>`).join('')}</div>`, 2);
    const h = heightAt(r, ...at), hm = r === 'himal' ? '' : `הגובה כאן ${BAND[bandOf(h)][1]}${h < 0 ? '' : ' מטר'}.`; /* גובה ההימליה נשאל בשלב 2 */
    const end = (m, pre) => { $('#ar').innerHTML = areaAt(r, u0, at); const first = !it[2]; prove(it, !m); pts(); fb(pre ? 0 : 1, `${pre || ''}${UNITS[u0].n}. ${hm} ${WHY[u0]}${m && first ? ' יחידת הנוף הזו תחזור בהמשך.' : ''}${it[2] === 2 ? ' צניחה מודרכת לא ממלאת מצנח.' : ''}`, s1, 'לצניחה הבאה'); $('.fb').insertAdjacentHTML('afterend', board(u0) + RULE()); };
    choose(key, U.map(u => [u, u === u0]), (t, m) => end(m), { onMiss: (i, m) => { if (m < 2) return fb(0, u0 === 'valley' && /coast|plain/.test(U[i]) ? 'השטח באמת נמוך וירוק. מה יש ממזרח וממערב לו?' : `${UNITS[U[i]].n}: ${UNITS[U[i]].d} מה הצבע ליד הנקודה, ומה יש מסביב?`);
      $$('[data-o]').forEach(b => { b.disabled = true; if (U[+b.dataset.o] === u0) b.classList.add('good'); }); end(m, 'התשובה הנכונה: '); } });
  };
  S.q.k === key ? ask() : fall(box, at, S.u.n > 2, 0, ask);
}
function end1() {
  const W = weak(); shell(); setMap('', 0); $('.mapcol').classList.add('loose', 'gone');
  if (!S.dn[0]) {
    panel(`${hudS(0)}<h2>${W.length > 1 ? 'עוד רגע שולטים' : 'נשארה יחידה אחת'}</h2><p class="sub">${got6()} מתוך 6 יחידות נוף כבר אצלכם. ${W.length > 1 ? 'לאלה חסרה עוד צניחה בלי עזרה:' : 'לזו חסרה עוד צניחה בלי עזרה:'} <b>${W.map(u => UNITS[u].n).join(', ')}</b>.</p>${board()}<button class="cta end" id="next">סיבוב קצר, ${W.length > 1 ? 'רק עליהן' : 'רק עליה'}</button><button class="ghost" id="bk">לסיים את שלב 1 בכל זאת</button>`, 2);
    $('#next').onclick = () => { const L = W.map(u => S.u.p[u].map((v, k) => v === 3 ? [u, k, 3] : 0).filter(Boolean)); S.u.q = shuf([...L.map(a => a[0]), ...L.map(a => a[1]).filter(Boolean)].slice(0, 6)); S.u.q.forEach(([u, k]) => S.u.p[u][k] = 0); spread(S.u.q, 1); S.u.wr = S.u.q.length; save(); s1(); }; $('#bk').onclick = () => { S.dn[0] = 1; S.u.wr ||= 1; save(); end1(); }; return;
  }
  const e = ender(0); panel(`${hudS(0)}<h2>${W.length ? 'החתך כמעט מלא' : 'שולטים ביחידות הנוף'}</h2><p class="sub">${W.length ? `${W.map(u => UNITS[u].n).join(', ')}: כדאי לחזור אליהן באימון הצניחות.` : 'כל החתך צבוע.'} ${S.u.first} מתוך ${ALL1} צניחות הצליחו בפעם הראשונה.</p>${board()}${S.dn[1] ? '' : `<p class="sub"><b>בשלב 2 צונחים בארבעה מקומות חדשים:</b> ${[...new Set(S.pl.map(i => LANDINGS[i].land))].map((c, _, all) => c + (S.pl.filter(i => LANDINGS[i].land === c).length > 1 ? ' (שני מקומות)' : '')).join(', ')}.</p>`}${e.html}`, 2); e.on();
}

/* ---------- יחידת הנוף של מקום ---------- */
const CHK3 = 'שלוש בדיקות: מה הצבע? מה יש מסביב? איזה שם כתוב?';
/* o: key, hud, cat, lead, done(טעויות), then, lab */
function identify(L, o) {
  const U = chipsFor(L.plain).filter(u => u !== 'sea'); setMap(mapSVG(L.id, 'phys', { pin: M.pin[L.id] }), 1);
  panel(`${o.hud()}${o.cat || ''}<h2>${o.q || 'באיזו יחידת נוף נחתתם?'}</h2><p class="sub">${CHK3}</p><div class="chips" style="--n:3">${U.map((u, n) => `<button data-o="${n}">${UNITS[u].n}</button>`).join('')}</div>`, 2);
  const end = (m, wrong) => { o.done(m); pts(); const A = L.id === 'ustyurt' || L.unit === 'valley' ? L.unit === 'valley' ? areaAt(L.id, 'valley', M.pin[L.id]) : '' : areaAt(L.id, L.unit, M.pin[L.id]); $('#ar').innerHTML = A; fb(wrong ? 0 : 1, `${wrong || ''}${L.why}`, o.then, o.lab); };
  choose(o.key, U.map(u => [u, u === L.unit]), (t, m) => end(m), { onMiss: (n, m) => {
    const t = (L.no && L.no[U[n]]) || UNITS[U[n]].d; if (m < 2) return fb(0, t); $$('[data-o]').forEach(b => { b.disabled = true; if (U[+b.dataset.o] === L.unit) b.classList.add('good'); }); end(2, `התשובה הנכונה: ${UNITS[L.unit].n}. `); } });
}

/* ---------- מאפיין אחד: מיון, בחירת מפה, מציאה ----------
   o: key, hud, sort (לשאול פיזי או אנושי), map (לשאול איזו מפה), m (תוצאות, נשמרות), keep, lab, then, done(תוצאות) */
const SWATCH = { phys: `linear-gradient(90deg,${[1, 2, 3, 4, 5, 7, 8].map((b, n) => `${BAND[b][0]} ${n * 14.3}% ${(n + 1) * 14.3}%`).join(',')})`, econ: `linear-gradient(90deg,${['#f6cece', '#fade78', '#a8ca8c', '#e8eeba', '#f8c48c'].map((c, n) => `${c} ${n * 20}% ${(n + 1) * 20}%`).join(',')})`, clim: `linear-gradient(90deg,${['#fae860', '#f4b868', '#e8787c', '#92cce8', '#bebebe'].map((c, n) => `${c} ${n * 20}% ${(n + 1) * 20}%`).join(',')})`, geol: 'linear-gradient(100deg,#f6d68c 0 46%,#b3261e 46% 50%,#96c4e2 50%)' };
const DN = { p: 'מאפיינים פיזיים', h: 'מאפיינים אנושיים' }, D1 = { p: 'פיזי', h: 'אנושי' }, DD = { p: 'טבעי, ללא מעורבות האדם', h: 'מעשה ידי האדם' };
const KEYL = l => LAND[l] || CLIM[l];
const legend = T => { const k = [...(T.leg || []).map(l => `<span><i style="background:${KEYL(l)[1]}"></i>${KEYL(l)[0]}</span>`), ...(T.sym || []).map(s => `<span>${ic(s[0])}${s[1]}</span>`)]; return k.length ? `<div class="legend"><b>מקרא:</b>${k.join('')}</div>` : ''; };
/* שלוש תיבות לפי סדר העבודה: יחידת נוף, מאפיין, מפה */
const chain3 = (L, t, k) => `<ol class="ch"><li class="d"><small>יחידת נוף</small><b>${UNITS[L.unit].n.split(' / ')[0]}</b></li><li class="${t ? 'd' : 'n'}"><small>מאפיין</small><b>${t ? D1[t] : '?'}</b></li><li class="${k ? 'd' : t ? 'n' : ''}"><small>מפה</small><b>${k ? MAPS[k].n.replace('מפה ', '').replace('מפת ', '') : '?'}</b></li></ol>`;
const band = (t, x) => `<div class="domb ${t}"><b>מאפיין ${D1[t]}</b><span>${x || DD[t]}</span></div>`;
/* המסגרת של המפה הפיזית על מפה שמראה שטח גדול יותר */
const frame = (r, k) => { const a = M.win[r], [x, y] = xy(k, a[1], a[0]), w = 1000 / a[2] * M.win[k][2], h = 1000 / a[3] * M.win[k][3]; return [['#fff', 12], ['#0d2f42', 5.5]].map(c => `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="none" stroke="${c[0]}" stroke-width="${c[1]}"/>`).join(''); };
const sub2 = (r, k) => k === 'clim' || k === 'geol' ? r + '_' + k : r;
function trait(L, n, o) {
  const T = L.tasks[n], m = o.m, go = () => trait(L, n, o), U = UNITS[L.unit], keep = o.keep, ph = () => setMap(mapSVG(L.id, 'phys', { pin: M.pin[L.id] }), 1), where = `${U.n}, ${esc(L.full || L.place)}`; shell();
  if (o.sort && m.s == null) {
    ph(); panel(`${o.hud()}${chain3(L)}<h2>${T.q3 || T.q}</h2><p class="ask">על איזה מאפיין שואלים?</p><div class="two big">${['p', 'h'].map(t => `<button class="dom ${t}" data-d="${t}"><b>${D1[t]}</b><span>${DD[t]}</span></button>`).join('')}</div>`, 2);
    $$('[data-d]').forEach(b => b.onclick = () => { const ok = b.dataset.d === T.t; m.s = ok ? 0 : 1; m.was = b.dataset.d; keep(); ok ? snd.ok() : snd.no(); go(); }); return;
  }
  const bar = band(T.t, o.sort ? `${m.s ? `לא ${D1[m.was]}. ` : 'נכון. '}${DD[T.t]}` : '');
  if (o.map && !m.k) {
    const ks = Object.keys(MAPS), K = o.key + 'm'; ph();
    panel(`${o.hud()}${chain3(L, T.t)}${bar}<h2>${T.q3 || T.q}</h2><p class="ask">באיזו מפה נסתכל?</p><div class="mapcards">${ks.map((k, j) => `<button data-o="${j}"><i style="background:${SWATCH[k]}"></i><b>${MAPS[k].n}</b></button>`).join('')}</div>`, 2); if (o.sort) say(`מאפיין ${D1[T.t]}. ${m.s ? '' : 'נכון.'}`);
    choose(K, ks.map(k => [k, T.map.includes(k)]), () => 0, { onMiss: (j, c) => {
      if (c < 2) return fb(0, `${MAPS[ks[j]].has} חפשו מפה שמראה ${T.what}.`);
      $$('[data-o]').forEach(b => { if (!T.map.includes(ks[+b.dataset.o])) b.disabled = true; }); fb(0, `${MAPS[ks[j]].has} את המידע הזה מוצאים ב${T.map.map(k => MAPS[k].n).join(' או ב')}. הקישו עליה.`); } });
    $$('[data-o]').forEach(b => { const k = ks[+b.dataset.o]; if (T.map.includes(k)) b.onclick = () => { m.mm = Q(K).miss; m.k = k; keep(); snd.ok(); go(); }; }); return;
  }
  /* מציאה: המפה פתוחה ושמה כתוב. סמלים הם יעד לצניחה, וצבעים נקראים במקרא */
  const k = m.k || T.map[0], mk = sub2(L.id, k), K = o.key + 'f', box = setMap(mapSVG(L.id, k, { pin: M.pin[mk], hot: T.hot }), k === 'phys'); if (mk !== L.id) $('#ar').innerHTML = frame(L.id, mk);
  panel(`${o.hud()}${o.map ? chain3(L, T.t, k) : ''}${band(T.t)}<h2><small>${o.map ? esc(L.full || L.place) : where}. ${MAPS[k].n}</small>${o.map && T.q3 || T.q}</h2><p class="sub">${T.hot ? T.ask.replace(/^הקישו על/, 'נחתו על') : T.ask}${mk !== L.id ? ' המסגרת מסמנת את השטח של המפה הפיזית.' : ''}</p>${legend(T)}${T.pick ? optHTML(T.pick, K) : '<button class="cta" id="jump" disabled>צונחים</button>'}`, 2);
  const end = (t, c, h = {}) => { m.f = c; o.done(m, { t: T.t, add: h.add || T.add, say: h.say || T.say, cat: T.cat, sub: T.sub, k, note: T.note }); pts(); $('#jump')?.remove(); fb(1, `${t} <b>זה מאפיין ${D1[T.t]}.</b> ${T.note}`, o.then, o.lab); };
  if (T.pick) return choose(K, T.pick, (t, c) => end(t, c));
  const q = Q(K); let sel = null, lock = 0; const ring = (i, c, f, w = 4) => { const r = $('.ring', $(`.hot[data-i="${i}"]`)); r.setAttribute('stroke', c); r.setAttribute('fill', f); r.setAttribute('stroke-width', w); };
  q.x.forEach(i => ring(i, '#b3261e', '#f6c9c5'));
  $('svg.map').onclick = ev => { if (!ev.target.closest('.hot') && !$('#next') && !$('.help')) tip('הקישו על אחד העיגולים הלבנים שבמפה, ואז על הכפתור.'); };
  $$('.hot').forEach(g => { const i = +g.dataset.i, tap = () => { if (lock || q.x.includes(i) || $('#next') || $('.help')) return; if (sel != null) ring(sel, '#0c4a6b', '#fff', 2.5); sel = i; ring(i, '#cf3a24', '#fff', 6); $('#jump').disabled = false; snd.flip(); }; g.onclick = tap; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel === i ? $('#jump')?.click() : tap(); } }; });
  $('#jump').onclick = () => { if (sel == null || lock) return; lock = 1; $('#jump').disabled = true; $('.fbwrap')?.remove(); const i = sel, h = T.hot[i]; sel = null; fall(box, xy(mk, h.la, h.lo), 1, 0, () => { if (!$('#jump')) return; lock = 0; if (h.ok) { ring(i, '#0a6a72', '#bdebe8'); end(h.fb, q.miss, h); } else { ring(i, '#b3261e', '#f6c9c5'); q.miss++; q.x.push(i); save(); fb(0, h.fb); } }); };
}

/* ---------- שלב 2: מאפיינים ---------- */
const where2 = L => esc(L.short || (L.full || L.place).split(',')[0]);
function s2() {
  const o = S.s2; if (S.dn[1]) return end2(); if (o.i > 3) { S.dn[1] = 1; save(); return end2(); } S.warm = 1; shell(); loop++;
  const i = o.i, L = LANDINGS[S.pl[i]], H = () => hudS(1), nx = n => { o.step = n; save(); }, odd = i % 2, K = `2_${i}`;
  const one = (n, k) => trait(L, S.tk[i][n], { key: K + n, hud: H, m: {}, keep: save, then: s2, lab: n ? 'לתעודת הזהות' : 'למאפיין הבא', done(m, r) { S.pts[1] += [2, 1][m.f] || 0; stat('t', !m.f); S.got[i].push(r); nx(k); } });
  if (!o.step) return arrive(L, K, H, () => identify(L, { key: K + 'u', hud: H, then: s2, lab: odd ? 'למאפיינים' : 'לנימוק', done(m) { S.pts[1] += [2, 1][m] || 0; stat('u', !m); if (m) S.missU.push(L.unit); nx(odd ? 2 : 1); } }));
  if (o.step === 1) return reason(L, { key: K + 'b', hud: H, then: s2, done(m) { if (!m) S.pts[1]++; stat('u', !m); nx(2); } });
  if (o.step === 2) return one(0, 3); if (o.step === 3) return one(1, 4);
  if (o.step === 4) return idCard(i, () => { nx(odd ? 5 : 0); if (!odd) o.i++; save(); s2(); }, odd ? 'לניסוח תשובה' : 'למקום הבא');
  word(L, i, { key: K + 'w', hud: H, then: s2, lab: i < 3 ? 'למקום הבא' : 'לסיום השלב', done(p) { S.pts[1] += p; stat('w', p); o.i++; nx(0); } });
}
/* טסים למקום וצונחים אליו. אם כבר נחתו בו בשלב 1, אומרים זאת */
function arrive(L, key, H, then) {
  if (S.q.k === key + 'u') return then(); const plan = `<h2>טסים אל: ${L.land}</h2><ol class="plan"><li><b>יחידת נוף</b><span>מזהים לפי צבע, סביבה ושם</span></li><li><b>מאפיין פיזי</b><span>${DD.p}</span></li><li><b>מאפיין אנושי</b><span>${DD.h}</span></li></ol>`;
  fly(L, `${H()}${plan}`, () => { const b = setMap(mapSVG(L.id, 'phys'), 1); fall(b, M.pin[L.id], S.s2.i > 0, 0, then); });
}
function reason(L, o) {
  setMap(mapSVG(L.id, 'phys', { pin: M.pin[L.id] }), 1);
  panel(`${o.hud()}<span class="cat">${UNITS[L.unit].n}</span><h2>${L.byq || 'לפי מה קבעתם?'}</h2>${optHTML(L.by, o.key)}`, 2);
  choose(o.key, L.by, (t, m, wrong) => { o.done(m); pts(); fb(wrong ? 0 : 1, wrong ? `${t} מה שקובע: ${L.by.find(b => b[1])[0]}` : L.why, o.then, 'למאפיינים'); }, { once: 1 });
}
/* תעודת הזהות, ומתחתיה דוגמה לתשובה מלאה */
function idCard(i, next, lab) {
  const L = LANDINGS[S.pl[i]], U = UNITS[L.unit], g = S.got[i], h = g.find(r => r.t === 'h') || g[0]; setMap(mapSVG(L.id, 'phys', { pin: M.pin[L.id] }), 1); if (L.id !== 'ustyurt') $('#ar').innerHTML = areaAt(L.id, L.unit, M.pin[L.id]);
  const col = t => g.filter(r => r.t === t).map(r => `<li>${r.add}</li>`).join('') || '<li>אין</li>';
  panel(`${hudS(1)}<h2>תעודת זהות של יחידת נוף</h2><div class="id"><header class="${U.k ? 'dk' : ''}" style="background:${U.c}"><div><span class="ttl">${U.n}</span><small>${esc(L.full || L.place)}</small></div></header><div class="cols"><div class="p"><h3>מאפיין פיזי</h3><ul>${col('p')}</ul></div><div class="h"><h3>מאפיין אנושי</h3><ul>${col('h')}</ul></div></div>${i % 2 ? '' : `<footer><b>כך כותבים תשובה מלאה:</b> ${L.at} ${h.say}.</footer>`}</div><button class="cta" id="next">${lab}</button>`, 2);
  $('#next').onclick = () => { snd.flip(); next(); };
}
/* ניסוח: במקום השני מרכיבים תשובה, ובמקום הרביעי כותבים אותה. התשובה בנויה ממה שהתלמיד אסף */
function word(L, i, o) {
  const g = S.got[i], h = g.find(r => r.t === 'h'), p = g.find(r => r.t === 'p'), free = i === 3; setMap(mapSVG(L.id, 'phys', { pin: M.pin[L.id] }), 1);
  panel(`${o.hud()}<span class="cat">ניסוח תשובה</span><h2 class="sm">ציינו מאפיין אנושי אחד ביחידת הנוף שבה נמצאת הנקודה.</h2><p class="sub">${free ? 'כתבו משפט אחד מלא.' : 'הרכיבו את התשובה: חלק אחד מכל קבוצה.'}</p>`, 1);
  if (!free) return build(o.key, [[[L.at, 1], [START[L.id][0], 0, 'שם המקום לא מספיק. כתבו את יחידת הנוף.'], [START[L.id][1], 0, `איזו יחידת נוף זו? ${L.why}`]], [[h.say, 1], [p.say, 0, `זה מאפיין פיזי (${p.sub}). השאלה ביקשה מאפיין אנושי.`], [...VAGUE[h.cat].slice(0, 1), 0, VAGUE[h.cat][1]]]], (t, m) => { o.done(m ? 0 : 1); pts(); fb(1, 'תשובה מלאה: יש בה יחידת נוף ומאפיין מדויק.', o.then, o.lab); });
  const model = `${L.at} ${h.say}.`, other = Object.keys(UWORD).filter(u => u !== L.unit && !(u === 'plain' && L.unit === 'coast') && !(u === 'coast' && L.unit === 'plain'));
  write(o.key, { need: [['שם יחידת הנוף', UWORD[L.unit]], ['מאפיין אנושי', HUMAN]], model, ok: t => /מפיקים|הפקת|כורים|כריי?ת|מכר(ה|ות)/.test(t) ? 'ההפקה היא מעשה ידי האדם. המחצב עצמו הוא מאפיין פיזי.' : '',
    bad: [[/(מפעלים|מפעל|תעשי+ה)[ .,]*$/, 'חסר סוג התעשייה.'], [/חקלאות( מפותחת)?[ .,]*$/, 'חסר שם הגידול.'], [/(מגדלים|גידול(ים)?( חקלאיים)?)[ .,]*$/, 'חסר שם הגידול.'], [/(גידול|מגדלים) (של )?(צמחים|ברזל|נפט|זהב)/, 'כתבו שם של גידול חקלאי.'], [/(יער\S*|צמחי\S*) (צפופ|דליל)/, 'צמחייה טבעית היא מאפיין פיזי.'], [/דגים ב(ים|נהר)|בקר בר/, 'זה חלק מהטבע. מה עושה כאן האדם?'], [/יש (שם )?אוכלוסי+ה[ .]*$/, 'חסר תיאור: האם הצפיפות גבוהה או נמוכה?'], [t => !HUMAN.test(t) && /נהר|אקלים|לוח|גובה|חם|משקעים|מחצב/.test(t), 'זה מאפיין פיזי. השאלה ביקשה מאפיין אנושי.'], [t => other.some(u => UWORD[u].test(t)) && !UWORD[L.unit].test(t), 'זו לא יחידת הנוף של הנקודה. בדקו צבע, סביבה ושם.']] },
    (t, m, x) => { o.done(m === 'alt' || m < 2 ? 1 : 0); pts(); fb(typeof m === 'string' ? 2 : 1, x, o.then, o.lab); });
}
function end2() {
  shell(); setMap('', 0); $('.mapcol').classList.add('loose', 'gone'); const e = ender(1);
  panel(`${hud(`שלב 2: ${STG[1]}`, 'הושלם')}<h2>אספתם מאפיינים בארבעה מקומות</h2><div class="cards4">${S.pl.map((n, i) => { const L = LANDINGS[n], U = UNITS[L.unit]; return `<div class="mc"><b class="${U.k ? 'dk' : ''}" style="background:${U.c}">${U.n.split(' / ')[0]}, ${where2(L)}</b>${S.got[i].slice().sort((a, b) => (a.t === 'h') - (b.t === 'h')).slice(0, 2).map(r => `<span class="${r.t}">${r.add}</span>`).join('')}</div>`; }).join('')}</div>${e.html}`, 2); e.on();
}

/* ---------- שלב 3: איזו מפה? ---------- */
function s3() {
  const o = S.s3; if (S.dn[2]) return end3(); if (o.i > 5) { S.dn[2] = 1; save(); return end3(); } S.warm = 1; shell(); loop++; const H = () => hudS(2), i = o.i, nx = () => { o.i++; o.m = {}; save(); }, lab = i < 5 ? 'לשאלה הבאה' : 'לסיום השלב';
  if (i === 4) return duo(DUO[S.cmp[0]], { key: '3d', hud: H, then: s3, lab, done(m) { S.pts[2] += [4, 2][m] || 0; stat('m', !m); nx(); } });
  if (i === 5) return pair(PAIR[S.cmp[1]], { key: '3p', hud: H, then: s3, lab, done(m) { S.pts[2] += [4, 2][m] || 0; stat('m', !m); nx(); } });
  const n = i, L = LANDINGS[S.pl[n]];
  trait(L, S.tk[n][2], { key: `3_${i}`, hud: H, sort: 1, map: 1, m: o.m, keep: save, then: s3, lab, done(m, r) { S.pts[2] += (m.s ? 0 : 1) + ([2, 1][m.mm] || 0) + (m.f ? 0 : 1); stat('m', !m.mm); stat('t', !m.f); S.got[n].push(r); nx(); } });
}
/* שתי מפות באותו מקום ובאותו גודל: כפתור מחליף ביניהן, והכוונת נשארת במקום */
const EG = {};
const landOf = r => EG[r] ||= [...E[r].matchAll(/([a-z])(\d*)/g)].map(m => m[1].repeat(+m[2] || 1)).join('');
const landAt = (r, c) => landOf(r)[((c / N | 0) >> 1) * RN + (c % N >> 1)];
const LK = { r: 'rice', d: 'field', f: 'forest', g: 'graze', s: 'sparse', i: 'inten' };
const TOM = { phys: 'למפה הפיזית', econ: 'למפה הכלכלית', clim: 'למפת האקלים', geol: 'למפה הגיאולוגית' };
const swap2 = (a, b) => `<div class="seg two sw2" role="tablist" aria-label="החלפת מפה"><button role="tab" data-e="0">${a}</button><button role="tab" data-e="1">${b}</button></div>`;
const bind2 = (on, set) => $$('.sw2 button').forEach((b, i) => { b.onclick = () => set(i); b.onkeydown = e => { if (/^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); set(1 - on()); $$('.sw2 button')[on()].focus(); } }; });
const mark2 = on => $$('.sw2 button').forEach((b, i) => { b.classList.toggle('sel', i === on); b.setAttribute('aria-selected', i === on); b.tabIndex = i === on ? 0 : -1; });
const cross = c => `<circle r="15" fill="none" stroke="${c}"/><path d="M0-23v13M0 23v-13M-23 0h13M23 0h-13" stroke="${c}"/>`;
const aimAt = p => p ? `<g transform="translate(${p})"><g style="transform:scale(var(--k))"><g stroke-width="5.500">${cross('#fff')}</g><g stroke-width="2.600">${cross('#cf3a24')}</g></g></g>` : '';
const inner = (r, k, x) => mapSVG(r, k, x).replace(/^<svg[^>]*>|<\/svg>$/g, '').replace('<g id="ar"></g>', '');
/* סוג א': פקודת צניחה שמתקיימת רק בהצלבה של המפה הפיזית והכלכלית */
function duo(D, o) {
  const q = Q(o.key), J = { ...D }, u1 = UNITS[D.u].n.split(' / ').pop(); let aim = null, on = 0, seen = q.miss ? 1 : 0, lock = 0;
  const box = setMap(`<svg class="map" viewBox="0 0 1000 1000" role="group" aria-label="מפה. בחרו מקום בהקשה, או בחצים ובמקש רווח"><g id="m0">${inner(D.r, 'phys')}</g><g id="m1" style="opacity:0">${inner(D.r, 'econ')}</g><g id="ar"></g><g id="tr"></g><g id="aim"></g></svg>`, 1), svg = $('svg.map', box); svg.style.cursor = 'crosshair'; svg.style.touchAction = 'none'; svg.tabIndex = 0;
  panel(`${o.hud()}<span class="cat">משווים בין שתי מפות</span>${swap2('מפה פיזית', 'מפה כלכלית')}<h2>${D.t}</h2><div class="lgs"><p class="sub" data-l="0">הקישו על ${u1} לפי הצבע והסרגל, ואז החליפו מפה. הכוונת נשארת במקום.</p><div data-l="1">${legend({ leg: D.leg })}<p class="sub">מתאים? צונחים. לא מתאים? הזיזו את הכוונת, ובדקו אותה שוב במפה הפיזית.</p></div></div><button class="cta" id="jump">למפה הכלכלית</button>`, 2);
  const two = g => i => g.ok(i) && landAt(D.r, i) === D.k;
  const put = () => { mark2(on); $('#m0').style.opacity = 1 - on; $('#m1').style.opacity = on; $('.scale').style.opacity = on ? .25 : 1; $$('[data-l]').forEach((d, i) => d.style.visibility = i === on ? '' : 'hidden'); $('#aim').innerHTML = aimAt(aim); const j = $('#jump'); if (j) { j.disabled = lock || !aim; j.textContent = seen ? 'צונחים' : 'למפה הכלכלית'; } };
  const sw = e => { if (lock) return; on = e; if (e) seen = 1; put(); snd.flip(); hold($('.panel')); }; bind2(() => on, sw);
  const spot = e => { const r = svg.getBoundingClientRect(); aim = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height].map(v => Math.round(Math.max(4, Math.min(996, v * 1000)))); put(); };
  let st = 0; svg.onpointerdown = e => { if (lock || $('#next')) return; st = 1; svg.setPointerCapture(e.pointerId); spot(e); }; svg.onpointermove = e => st && !lock && spot(e); svg.onpointerup = svg.onpointercancel = () => st = 0;
  svg.onkeydown = e => { const d = { ArrowUp: [0, -16], ArrowDown: [0, 16], ArrowLeft: [-16, 0], ArrowRight: [16, 0] }[e.key]; if (lock || $('#next')) return; if (d) { e.preventDefault(); aim = (aim || [500, 500]).map((v, i) => Math.max(4, Math.min(996, v + d[i]))); put(); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); $('#jump').click(); } };
  /* אחרי שתי טעויות: השטח הנכון מסומן, ונוחתים בו */
  const g0 = judge(J, 500, 500), guide = () => { let best = -1, n = 0; for (let i = 0; i < N * N; i += 7) if (two(g0)(i)) { const k = [-9, 9, -9 * N, 9 * N].filter(d => two(g0)(i + d)).length; if (k > n) { n = k; best = i; } } if (best >= 0) { $('#ar').innerHTML = area(J, best, two(g0)); $('#ar').style.opacity = .6; } };
  const line = (ok, a, t) => `<span class="ln ${ok ? 'v' : 'x'}"><b>${a}</b> ${t}</span>`;
  $('#jump').onclick = () => {
    if (!seen) return sw(1); if (!aim || lock) return; lock = 1; put(); $('.fbwrap')?.remove(); const g = judge(J, ...aim), p0 = g.k === 'hit', w = isNaN(g.h), near = p0 ? [0, -1, 1, -N, N, -3, 3, -3 * N, 3 * N].some(d => landAt(D.r, g.c + d) === D.k) : landAt(D.r, g.c) === D.k;
    fall(box, aim, 1, w, () => { if (!$('#jump')) return; lock = 0; if (w) { put(); return note('נחתתם במים. ים אינו יחידת נוף. בחרו מקום ביבשה. הצניחה הזו לא נספרת.'); }
      const H = g.h < 0 ? 'נמוך מפני הים' : `${BAND[bandOf(g.h)][1]} מטר`, lk = { ...LK, ...D.lk }, L1 = LAND[lk[landAt(D.r, g.c)]][0], L2 = LAND[lk[D.k]][0];
      const txt = line(p0, 'במפה הפיזית:', p0 ? `${UNITS[D.u].n.split(' / ')[0]}, ${H}.` : g.k === 'far' ? 'ירוק, אבל לא צמוד לים.' : g.k === 'place' ? `${H}, ${D.off || 'אבל לא ביחידת הנוף הזו'}.` : `${H}. זה לא ${u1}.`) + line(near, 'במפה הכלכלית:', near ? `${L2} (מאפיין ${D.k === 'f' ? 'פיזי' : 'אנושי'}).` : `${L1}. צריך: ${L2}.`);
      if (p0 && near) { $('#ar').style.opacity = 1; $('#ar').innerHTML = area(J, g.c, two(g)); $('#aim').innerHTML = ''; $('#jump').remove(); svg.style.cursor = ''; o.done(q.miss); pts(); return fb(1, `${txt}<span class="ln0">כל השטח המסומן מתאים לשתי המפות.</span>`, o.then, o.lab); }
      q.miss++; save(); if (q.miss > 1) guide(); put(); fb(0, txt + (q.miss > 1 ? '<span class="ln0">שטח מתאים מסומן עכשיו במפה. נחתו בתוכו.</span>' : '')); });
  };
  if (q.miss > 1) guide(); put();
}
/* סוג ב': משפט אחד נכון בשתי המפות. אי אפשר לענות לפני שפותחים את שתיהן */
function pair(D, o) {
  const q = Q(o.key), mk = sub2(D.r, D.k), P = k => { const [x, y] = D.pt ? xy(k, ...D.pt) : M.pin[k]; return { x, y }; }, pin = k => D.pt ? { nums: [{ ...P(k), t: '', on: 1, off: [P(k).x < 300 ? 26 : -26, -22] }] } : { pin: M.pin[k] }; let on = 0, seen = q.miss ? 1 : 0;
  const draw = () => { setMap(mapSVG(D.r, on ? D.k : 'phys', pin(on ? mk : D.r)), !on); if (on && mk !== D.r) $('#ar').innerHTML = frame(D.r, mk); };
  const key = on => on ? legend({ leg: D.leg, sym: D.sym }) : '';
  draw(); panel(`${o.hud()}<span class="cat">משווים בין שתי מפות</span>${swap2('מפה פיזית', MAPS[D.k].n)}<h2>${D.q}</h2><div id="lg"></div><div id="ans"></div>`, 2);
  const show = () => { mark2(on); $('#lg').innerHTML = $('#next') ? '' : key(on); if (seen && !$('.opts')) { $('#ans').outerHTML = `<p class="sub">בחרו משפט שמתאים לשתי המפות.</p>${optHTML(D.o, o.key)}`; choose(o.key, D.o.map(s => [s[0], !s[1]]), (t, m) => { o.done(m); pts(); $('#lg').innerHTML = ''; fb(1, D.end, o.then, o.lab); }, { onMiss: i => { const w = D.o[i][1] === 1 ? 0 : 1; if (on !== w) { on = w; draw(); show(); } fb(0, `המשפט לא מתאים ${TOM[w ? D.k : 'phys']}. ${w ? 'פתחנו אותה שוב: בדקו את המקרא.' : 'פתחנו אותה שוב: בדקו את הצבע לפי הסרגל.'}`); } }); } else if (!seen && !$('#see')) { $('#ans').innerHTML = `<p class="sub">הסתכלו על ${D.pt ? 'הנקודה המסומנת' : 'המקום המסומן'} במפה הפיזית, ואז החליפו מפה.</p><button class="cta" id="see">${TOM[D.k]}</button>`; $('#see').onclick = () => set(1); } SC && (SC.sig = ''); fit(); };
  const set = e => { on = e; if (e) seen = 1; draw(); show(); snd.flip(); hold($('.panel')); }; bind2(() => on, set); show();
}
function end3() {
  shell(); setMap('', 0); $('.mapcol').classList.add('loose', 'gone'); const e = ender(2), R = { phys: [], econ: [], clim: [], geol: [] }; S.got.flat().forEach(r => { if (!R[r.k].includes(r.cat)) R[r.k].push(r.cat); });
  panel(`${hud(`שלב 3: ${STG[2]}`, 'הושלם')}<h2>איזו מפה מראה מה</h2><p class="sub">אלה המאפיינים שמצאתם בכל מפה. בשאלת הבגרות תחליפו מפות לבד.</p><div class="mapcards sm">${Object.keys(MAPS).map(k => `<div><i style="background:${SWATCH[k]}"></i><b>${MAPS[k].n}</b><span>${R[k].join(', ') || MAPS[k].d}</span></div>`).join('')}</div>${e.html}`, 2); e.on();
}

/* ---------- אימון: צניחות ---------- */
function practice() {
  const pool = shuf(JUMPS).sort((a, b) => S.missU.includes(b.u) - S.missU.includes(a.u)), pick = []; while (pick.length < 6) pick.push(pool.splice(Math.max(0, pool.findIndex(j => !pick.length || j.r !== pick[pick.length - 1].r)), 1)[0]);
  let n = 0, hit = 0; const id = Date.now(), next = () => n < 6 ? jump(pick[n], { key: `p${id}-${n}`, hud: () => hud('אימון צניחות', `${n + 1} מתוך 6`), cat: 'פקודת צניחה', mode: 2, award: m => { if (!m) hit++; }, then: () => { n++; next(); }, lab: n < 5 ? 'לצניחה הבאה' : 'לסיכום' }) : end();
  const end = () => { const old = S.best; S.best = Math.max(old, hit); save(); setMap('', 0); $('.mapcol').classList.add('loose', 'gone'); panel(`${hud('אימון צניחות', '')}<h2>${hit} מתוך 6 בניסיון ראשון</h2><p class="sub">${hit > old ? 'זה השיא החדש שלכם.' : `השיא שלכם: ${S.best} מתוך 6.`}</p><button class="cta end" id="next">סיבוב נוסף</button><button class="ghost" id="bk">למסך הפתיחה</button>`, 2); $('#next').onclick = practice; $('#bk').onclick = home; };
  next();
}
/* ---------- אימון: מאפיינים ומפות ----------
   בכל שאלה אותו סדר: יחידת נוף, מאפיין, באיזו מפה נסתכל, מציאה. ב"מעורב" גם ממיינים לבד */
const DL = { p: 'גובה, מחצבים, נהרות, אקלים, גיאולוגיה', h: 'התיישבות, תחבורה, ניצול נהרות, פעילות כלכלית' }, TM = { p: 12, h: 12, x: 16 };
function traits() {
  loop++; enter(); const best = d => S.dm[d] ? `<em>השיא: ${S.dm[d]} מתוך ${TM[d]}</em>` : '';
  app.innerHTML = `<div class="page"><h1>אימון: מאפיינים ומפות</h1><p class="q">ארבעה מקומות בכל סיבוב. בכל מקום: קודם יחידת הנוף, אחר כך המאפיין, ובסוף באיזו מפה נסתכל.</p><div class="doms">${['p', 'h'].map(d => `<button class="dom ${d}" data-d="${d}"><b>${DN[d]}</b><span>${DD[d]}</span><small>${DL[d]}</small>${best(d)}</button>`).join('')}</div><button class="sec" data-d="x">מעורב: ממיינים לבד, פיזי או אנושי ${S.dm.x ? `(השיא: ${S.dm.x} מתוך 16)` : ''}</button><button class="sec" id="mixq">מיון מהיר: פיזי או אנושי?</button>${S.dn[0] ? '' : '<p class="sub">עוד לא שולטים ביחידות הנוף? כדאי להתחיל בשלב 1.</p>'}<button class="ghost back">למסך הפתיחה</button></div>`;
  $$('[data-d]').forEach(b => b.onclick = () => { snd.flip(); domRun(b.dataset.d); }); $('#mixq').onclick = quick; $('.back').onclick = home; fit();
}
function domRun(d) {
  /* ארבעה מקומות שונים, ומאפיינים שעוד לא הופיעו באימון */
  const all = shuf(LANDINGS.flatMap((l, i) => l.tasks.map((t, n) => [i, n, t.t])).filter(v => d === 'x' || v[2] === d)), k = v => v[0] + '.' + v[1], L4 = []; [...all.filter(v => !S.seen.includes(k(v))), ...all].forEach(v => { if (L4.length < 4 && !L4.some(x => x[0] === v[0]) && !(d === 'x' && L4.filter(x => x[2] === v[2]).length > 1)) L4.push(v); }); S.seen = [...S.seen, ...L4.map(k)].slice(-14); save();
  const id = Date.now(), T = d === 'x' ? 'אימון: מאפיינים' : `אימון: ${DN[d]}`, gotR = []; let n = 0, p = 0;
  const next = () => {
    if (n > 3) return end(); loop++; shell(); const [i, t] = L4[n], L = LANDINGS[i], H = () => hud(T, `${n + 1} מתוך 4`), K = `p${id}-${n}`;
    const tr = () => trait(L, t, { key: K, hud: H, sort: d === 'x', map: 1, m, keep: () => 0, then: () => { n++; next(); }, lab: n < 3 ? 'למקום הבא' : 'לסיכום', done(m, r) { p += (d === 'x' && !m.s ? 1 : 0) + (m.mm ? 0 : 1) + (m.f ? 0 : 1); gotR.push([r, L]); } }), m = {};
    identify(L, { key: K + 'u', hud: H, q: 'באיזו יחידת נוף נמצאת הנקודה?', then: tr, lab: 'למאפיין', done(m) { if (!m) p++; } });
  };
  const end = () => {
    S.dm[d] = Math.max(S.dm[d] || 0, p); save(); setMap('', 0); $('.mapcol').classList.add('loose', 'gone');
    panel(`${hud(T, '')}<h2>${p} מתוך ${TM[d]} נקודות</h2><p class="sub">כך עונים: יחידת נוף, מאפיין, ומאיזו מפה.</p><ul class="tr mixed">${gotR.map(([r, L]) => `<li class="${r.t}"><b>${UNITS[L.unit].n.split(' / ')[0]}:</b> ${r.add}. <small>${MAPS[r.k].n}, ${where2(L)}</small></li>`).join('')}</ul><button class="cta end" id="next">סיבוב נוסף, מקומות אחרים</button><button class="ghost" id="bk">לבחירה אחרת</button>`, 2); $('#next').onclick = () => domRun(d); $('#bk').onclick = traits;
  };
  next();
}
/* ארבעה מאפיינים אקראיים מכל היחידות, כל פעם אחרים */
function quick() {
  const pool = shuf(LANDINGS.flatMap(l => l.tasks.map(t => [t.t, t.add, t.sub, t.note]))).filter((v, i, a) => a.findIndex(x => x[1] === v[1]) === i).slice(0, 4);
  shell(); setMap('', 0); $('.mapcol').classList.add('loose', 'gone'); panel(`${hud('מיון מהיר, בלי ניקוד')}<h2>פיזי או אנושי?</h2><p class="sub">פיזי: טבעי, ללא מעורבות האדם. אנושי: מעשה ידי האדם.</p>`, 2); Q('p1q' + Math.random());
  rows(pool.map(g => ({ t: g[1], o: ['פיזי', 'אנושי'], a: g[0] === 'p' ? 0 : 1, n: `מאפיין ${D1[g[0]]} (${g[2]}). ${g[3]}` })), 'לבדיקה', ok => { const k = ok.filter(Boolean).length; fb(k === ok.length ? 1 : 2, k === ok.length ? 'כל המאפיינים במקומם.' : `${k} מתוך ${ok.length} במקומם.`, quick, 'עוד סיבוב'); }, 'ph');
}

/* ---------- שלב 4: שאלת הבגרות ---------- */
function final() {
  loop++; if (S.dn[3]) return S.dn.every(Boolean) ? cert() : end4(); S.warm = 1; shell(); const X = FX(), F = S.fin ||= { step: 0 }; save(); let econ = 0;
  const pts3 = p => { S.pts[3] += p; F.step++; save(); pts(); }, H = l => hud(`שאלת בגרות, סעיף ${l}'`, prog(3));
  const nums = on => X.cities.map((k, i) => { const [x, y] = xy(X.r, k.la, k.lo); return { x, y, t: i + 1, on: i === on, off: k.off, c: F.step > i && i !== on ? '#0c4a6b' : null }; });
  const map = on => setMap(mapSVG(X.r, econ ? 'econ' : 'phys', { nums: nums(on), icons: econ ? X.econ : [] }), !econ);
  const go = () => { loop++; const s = F.step; if (s < 3) return units(s); if (s === 3) return match(X.topo, 'topo'); if (s === 4) return match(X.hydro, 'hydro'); if (s === 5) return geo(); if (s < 9) return human(s - 6); S.dn[3] = 1; save(); S.dn.every(Boolean) ? nameIt() : end4(); };
  const units = s => {
    const K = X.cities[s], U = ['coast', 'low', 'plat', 'mount', 'valley'].map(u => u === 'coast' && K.plain ? 'plain' : u), key = `f${s}`, seen = S.q.k === key; econ = 0; const box = map(s);
    panel(`${H('א')}${s ? '' : `<p class="sub">${X.lead} בשאלה הזו דף הסיכום סגור.</p>`}<h2>מהי יחידת הנוף שבה נמצאת ${K.n}?</h2><div class="chips five" style="--n:2">${U.map((u, n) => `<button data-o="${n}">${UNITS[u].n}</button>`).join('')}</div>`, 0);
    choose(key, U.map(u => [u, u === K.u]), (t, m) => { stat('u', !m); if (m) S.missU.push(K.u); pts3([3, 1][m] || 0); fb(1, K.why, go); }, { onMiss: n => fb(0, K.no[U[n]] || UNITS[U[n]].d), soft: K.soft && [K.soft, K.no[K.soft]] });
    if (!seen && !s) fall(box, xy(X.r, K.la, K.lo), 1, 0, () => 0);
  };
  const match = (T, key) => {
    econ = 0; map(-1); panel(`${H('ב')}${band('p')}<h2>${T.q}</h2><p class="sub">${T.s}</p>`, 0); Q('f' + key);
    rows(X.cities.map((c, n) => ({ t: `${n + 1}. ${c.n}`, o: T.o, a: T.a[n], n: T.note[n] })), 'לבדיקה', ok => { ok.forEach(v => stat('t', v)); const p = ok.filter(Boolean).length; pts3(p); fb(p === 3 ? 1 : 2, p === 3 ? 'שלוש תשובות נכונות.' : `${p} מתוך 3 נכונות. קראו את ההסברים.`, go); });
  };
  const geo = () => { econ = 0; map(2); panel(`${H('ב')}<h2>${X.geo.q}</h2>${optHTML(X.geo.o, 'fgeo')}`, 0); choose('fgeo', X.geo.o, (t, m, w) => { stat('t', !m); pts3(m ? 0 : 1); fb(w ? 0 : 1, `${t}${w ? ' התשובה הנכונה: ' + X.geo.o.find(o => o[1])[0] + '.' : ''}`, go); }, { once: 1 }); };
  const human = n => {
    const W = X.human[n]; econ = 0; map(W.c); panel(`${H('ג')}<h2 class="sm">${W.q}</h2>${swap2('מפה פיזית', 'מפה כלכלית')}<div id="lg"></div>`, 0);
    const set = e => { econ = e; mark2(e); map(W.c); $('#lg').innerHTML = econ ? legend({ sym: X.econSym }) : ''; SC && (SC.sig = ''); fit(); }; bind2(() => econ, set); mark2(0);
    build('fh' + n, W.rows, (t, m) => { stat('w', !m); pts3([2, 1][m] || 0); fb(1, 'תשובה מלאה: יחידת נוף ומאפיין אנושי מדויק.', go, n < 2 ? 'לעיר הבאה' : 'לתעודה'); });
  };
  go();
}
/* מי שהתחיל בשלב 4 חוזר להשלים את השאר, והתעודה בסוף */
function end4() { shell(); setMap('', 0); $('.mapcol').classList.add('loose', 'gone'); const e = ender(3); panel(`${hud(`שלב 4: ${STG[3]}`, 'הושלם')}<h2>סיימתם את שאלת הבגרות</h2><p class="sub">את התעודה מקבלים אחרי שמסיימים את כל ארבעת השלבים.</p>${e.html}`, 2); e.on(); }
/* שם לתעודה, ומשימת רשות באטלס המודפס */
function nameIt() {
  shell(); setMap('', 0); $('.mapcol').classList.add('loose', 'gone');
  panel(`${hud(`שלב 4: ${STG[3]}`, 'הושלם')}<h2>סיימתם את ארבעת השלבים</h2><div class="flds"><label class="fld w" for="nm">איזה שם לכתוב בתעודה? (לא חובה)<input id="nm" maxlength="40" autocomplete="off" value="${esc(S.name)}"></label></div><ul class="tr res">${STG.map((t, n) => `<li><b>שלב ${n + 1}: ${t}</b><span>${S.pts[n]} מתוך ${MAX[n]}</span></li>`).join('')}</ul><button class="cta end" id="next">לתעודה שלי</button><button class="sec" id="solo">קודם משימת רשות באטלס המודפס</button>`, 2);
  $('#nm').oninput = e => { S.name = e.target.value; save(); }; $('#next').onclick = () => { S.dn[3] = 1; save(); cert(); }; $('#solo').onclick = solo;
}
function solo() {
  shell(); setMap('', 0); $('.mapcol').classList.add('loose', 'gone');
  panel(`${hud('משימת רשות, בלי ניקוד')}<h2>מקום חדש, לבד</h2><p class="sub">פתחו את האטלס המודפס, בחרו עיר שלא הייתה במשחק ומלאו. הכרטיס יופיע בתעודה ונשמר רק במכשיר הזה.</p><div class="flds">${SOLO.map((f, n) => `<label class="fld ${n > 1 ? 'w' : ''}" for="${f[0]}">${f[1]}<input id="${f[0]}" maxlength="60" autocomplete="off" value="${esc(S.solo[f[0]] || '')}"></label>`).join('')}</div><div class="ck"><b>לפני שמוסיפים, בדקו:</b><ul>${SOLO_CHECK.map(t => `<li>${t}</li>`).join('')}</ul></div><button class="cta end" id="add" disabled>להוסיף לתעודה</button><button class="ghost" id="no">בלי המשימה, לתעודה</button>`, 2);
  const en = () => { $('#add').disabled = !['so1', 'so3'].every(k => (S.solo[k] || '').trim().length > 1); }; en(); SOLO.forEach(f => $('#' + f[0]).oninput = e => { S.solo[f[0]] = e.target.value; save(); en(); });
  const end = v => { S.soloIn = v; S.dn[3] = 1; save(); cert(); }; $('#add').onclick = () => end(1); $('#no').onclick = () => end(0);
}

/* ---------- תעודה ---------- */
const SK = [['u', 'זיהוי יחידות נוף'], ['t', 'מציאת מאפיינים'], ['m', 'בחירת מפה והשוואה'], ['w', 'ניסוח תשובה מלאה']];
const ADV = { u: 'כדאי לחזור על זיהוי יחידות הנוף', t: 'כדאי לתרגל מאפיינים פיזיים ואנושיים', m: 'כדאי לתרגל: איזו מפה מראה מה', w: 'כדאי לתרגל ניסוח של תשובה מלאה' };
async function cert() {
  S.named = 1; save(); loop++; enter(); const sc = total(); app.innerHTML = '<div class="cert"><p style="margin:auto">מכינים את התעודה</p></div>'; fit();
  try { await Promise.all(['64px "Suez One"', '800 30px Assistant', '600 30px Assistant'].map(f => document.fonts.load(f, 'אב12'))); } catch {}
  if (!$('.cert')) return;
  const so = S.soloIn ? SOLO.filter(f => (S.solo[f[0]] || '').trim()) : [], c = document.createElement('canvas'), W = c.width = 1080, H = c.height = 1420 + (so.length ? 120 + so.length * 50 : 0), x = c.getContext('2d'); x.direction = 'rtl'; x.textAlign = 'center';
  const img = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = M.img.globe; });
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); if (img) x.drawImage(img, 560, 60, 1180, 590, 0, 0, W, 540);
  const g = x.createLinearGradient(0, 230, 0, 520); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, '#fff'); x.fillStyle = g; x.fillRect(0, 230, W, 320);
  x.strokeStyle = '#0d2f42'; x.lineWidth = 4; x.strokeRect(26, 26, W - 52, H - 52); x.lineWidth = 14; for (let i = 0; i < 20; i++) { x.strokeStyle = i % 2 ? '#fff' : '#0d2f42'; const s = (W - 80) / 20; x.beginPath(); x.moveTo(40 + i * s, 40); x.lineTo(40 + (i + 1) * s, 40); x.moveTo(40 + i * s, H - 40); x.lineTo(40 + (i + 1) * s, H - 40); x.stroke(); }
  const T = (t, y, f, col = '#0d2f42', X = W / 2, al = 'center') => { x.font = f; x.fillStyle = col; x.textAlign = al; x.fillText(t, X, y); };
  x.fillStyle = 'rgba(255,255,255,.92)'; x.beginPath(); x.roundRect(170, 110, W - 340, 180, 18); x.fill(); T('נוחתים באטלס', 205, '88px "Suez One"'); T('תעודת סיום', 264, '700 40px Assistant');
  const nm = S.name.trim(); let ns = 68; x.font = `${ns}px "Suez One"`; while (nm && x.measureText(nm).width > W - 130 && ns > 22) x.font = `${ns -= 2}px "Suez One"`; T(nm || 'יחידות נוף ומאפיינים', 440, `${ns}px "Suez One"`, '#cf3a24'); T('על סיום ארבעה שלבים ושאלה במבנה בגרות', 494, '600 34px Assistant');
  T(String(sc), 655, '150px "Suez One"'); T('מתוך 100', 706, '700 36px Assistant');
  const rt = SK.map(k => S.st[k[0]][1] ? S.st[k[0]][0] / S.st[k[0]][1] : 0), lo = rt.indexOf(Math.min(...rt));
  T(rt[lo] < .67 ? ADV[SK[lo][0]] : 'זיהוי, קריאת מפות וניסוח טובים', 770, '700 40px Assistant', '#0a6a72');
  SK.forEach((k, i) => { const y = 838 + i * 52, [a, b] = S.st[k[0]]; T(k[1], y, '700 32px Assistant', '#0d2f42', W - 90, 'right'); x.fillStyle = '#d9e8f0'; x.beginPath(); x.roundRect(240, y - 24, 400, 26, 13); x.fill(); x.fillStyle = '#0c4a6b'; const w = Math.max(26, 400 * rt[i]); x.beginPath(); x.roundRect(640 - w, y - 24, w, 26, 13); x.fill(); T(b ? `${a} מתוך ${b}` : 'עוד לא', y, '700 30px Assistant', '#0d2f42', 90, 'left'); });
  SIX.forEach((u, i) => { const X = W - 200 - i % 3 * 340, Y = 1100 + (i / 3 | 0) * 118, U = UNITS[u], ink = U.k ? '#0d2f42' : '#fff', ok = full(u); x.globalAlpha = ok ? 1 : .55; x.fillStyle = U.c; x.beginPath(); x.roundRect(X - 155, Y - 46, 310, 100, 14); x.fill(); x.globalAlpha = 1; T(U.n, Y, '700 36px Assistant', ok ? ink : '#0d2f42', X); T(ok ? 'שולטים' : `${got(u)} מתוך ${PROOF[u].length}`, Y + 37, '600 26px Assistant', ok ? ink : '#0d2f42', X); });
  let y = 1318; if (so.length) { T('מקום חדש, לבד', y + 20, '700 38px Assistant', '#cf3a24'); y += 74; so.forEach(f => { const t = `${f[1]}: ${S.solo[f[0]].trim()}`; let z = 30; x.font = `600 ${z}px Assistant`; while (x.measureText(t).width > W - 170 && z > 18) x.font = `600 ${--z}px Assistant`; T(t, y, `600 ${z}px Assistant`, '#0d2f42', W - 85, 'right'); y += 50; }); }
  T(`${new Date().toLocaleDateString('he-IL')} · נבנה על ידי נדב שמגר בעזרת בינה מלאכותית`, H - 72, '600 28px Assistant', '#3f6073');
  if (!$('.cert')) return;
  app.innerHTML = `<div class="cert"><div class="pic"><img src="${c.toDataURL('image/png')}" alt="תעודת סיום, ציון ${sc} מתוך 100"></div><div class="row2"><p>${framed ? 'לחיצה ארוכה על התעודה שומרת אותה (במחשב: לחיצה ימנית).' : 'אפשר לשתף את התעודה או לצלם את המסך.'}</p>${framed ? '' : '<button class="cta" id="sh">שיתוף או שמירה כתמונה</button>'}<button class="sec" id="prac">אימון צניחות</button><button class="sec" id="hm">למסך הפתיחה</button></div></div>`;
  $('#hm').onclick = home; $('#prac').onclick = practice; fit();
  const sh = $('#sh'); if (sh) sh.onclick = async () => { const b = await new Promise(r => c.toBlob(r)), f = new File([b], 'נוחתים באטלס.png', { type: 'image/png' }); if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch {} } else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); } };
}

/* לבדיקות אוטומטיות */
window.atlasGame = { get S() { return S; }, set(o) { Object.assign(S, o); save(); }, home, warm, s1, s2, s3, final, nameIt, solo, cert, total, practice, traits, domRun, quick, summary, about, fit, help, jump, judge, area, areaAt, gridOf, landAt, xy, wind, identify, trait, duo, pair, idCard, word, board, end1, end2, end3, stage, prove };
home();
}
