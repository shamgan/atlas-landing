/* נוחתים באטלס: סמלים, גלובוס, מפות ורשת גבהים */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- סמלים ---------- */
const IC = {
  rice: '<path d="M12 21V8M12 8c-4-1-5-4-4-6 2 0 4 2 4 6ZM12 8c4-1 5-4 4-6-2 0-4 2-4 6ZM12 14c-5 0-7-3-6.500-5.500C9 8.500 12 10 12 14ZM12 14c5 0 7-3 6.500-5.500C15 8.500 12 10 12 14Z" fill="#c9a227" stroke="#6b4e00" stroke-width="1.200"/>',
  tea: '<path d="M12 21c0-6 0-9 0-12M12 12C6 12 4 8 5 4c5 0 7 3 7 8ZM12 9c0-4 2-6 7-6 0 5-3 7-7 7" fill="#3f8f45" stroke="#1d4f22" stroke-width="1.200"/>',
  wheat: '<path d="M12 22V6" stroke="#7a5200" stroke-width="1.500"/><path d="M12 7c-2-1-2-4 0-6 2 2 2 5 0 6ZM11 12c-3 0-4-2-4-4 3 0 4 2 4 4ZM13 12c3 0 4-2 4-4-3 0-4 2-4 4ZM11 17c-3 0-4-2-4-4 3 0 4 2 4 4ZM13 17c3 0 4-2 4-4-3 0-4 2-4 4Z" fill="#e0a92b" stroke="#7a5200"/>',
  ship: '<path d="M3 14h18l-3 6H6Z" fill="#0c4a6b"/><path d="M8 13V8h6v5M14 8V4h3v9" fill="#fff" stroke="#0c4a6b" stroke-width="1.600"/><path d="M2 22c2-1 3 1 5 0s3 1 5 0 3 1 5 0 3 1 5 0" fill="none" stroke="#3b93c9" stroke-width="1.500"/>',
  oil: '<path d="M12 2 6 21h12Z" fill="#1d1d1d"/><path d="M9 12h6M8 16h8" stroke="#fff" stroke-width="1.400"/>',
  gas: '<path d="M12 9 7 22h10Z" fill="#fff" stroke="#1d1d1d" stroke-width="1.700"/><path d="M9.300 16.500h5.400" stroke="#1d1d1d" stroke-width="1.400"/><path d="M12 1c2.500 2.500 3.500 4 2.500 6-.6 1.200-1.600 1.600-2.500 1.600S10.100 8.200 9.500 7C8.500 5 9.500 3.500 12 1Z" fill="#2f86d6"/>',
  refine: '<rect x="4" y="5" width="16" height="15" fill="#ffd84d" stroke="#1d1d1d" stroke-width="1.700"/><path d="M4 20 20 5" stroke="#1d1d1d" stroke-width="1.700"/>',
  pipe: '<path d="M2 15h14" stroke="#1d1d1d" stroke-width="2.600" stroke-dasharray="6 2.500"/><path d="m15 9 7 6-7 6Z" fill="#1d1d1d"/>',
  plane: '<path d="M12 2c1.500 0 2 2 2 4v3l8 5v2l-8-2v4l3 2v2l-5-1.500L7 22v-2l3-2v-4l-8 2v-2l8-5V6c0-2 .500-4 2-4Z" fill="#c4177f"/>',
  car: '<path d="M3 16v-4l3-1 2-4h8l2 4 3 1v4Z" fill="#c4177f"/><circle cx="7.500" cy="17" r="2.500" fill="#1d1d1d"/><circle cx="16.500" cy="17" r="2.500" fill="#1d1d1d"/>',
  iron: '<path d="M12 4 21 20H3Z" fill="#1d1d1d"/>',
  coal: '<rect x="4" y="5" width="16" height="15" fill="#1d1d1d"/>',
  road: '<path d="M1 12h22" stroke="#7a5b00" stroke-width="8"/><path d="M1 12h22" stroke="#ffd23d" stroke-width="5.500"/>',
  rail: '<path d="M1 12h22" stroke="#b3246b" stroke-width="2.800"/><path d="M4 7v10M9 7v10M14 7v10M19 7v10" stroke="#b3246b" stroke-width="2"/>',
  dot: '<circle cx="12" cy="12" r="6" fill="#2b7fb8" stroke="#fff" stroke-width="2"/>',
  cotton: '<path d="M12 22v-8" stroke="#4d6b2a" stroke-width="2"/><g fill="#fff" stroke="#57636b" stroke-width="1.200"><circle cx="8" cy="10" r="4"/><circle cx="16" cy="10" r="4"/><circle cx="12" cy="6.500" r="4"/></g>',
  dates: '<path d="M12 22c-1-6 0-9 0-13" stroke="#7a4b1d" stroke-width="2.400" fill="none"/><path d="M12 9C9 5 5 5 2 8c4-1 7 0 10 1ZM12 9c3-4 7-4 10-1-4-1-7 0-10 1ZM12 9c-1-4-4-6-7-6 3 2 5 3 7 6ZM12 9c1-4 4-6 7-6-3 2-5 3-7 6Z" fill="#3f8f45"/><path d="M9 11v4M15 11v4" stroke="#8a3c12" stroke-width="3" stroke-linecap="round"/>',
  citrus: '<circle cx="12" cy="13" r="8" fill="#f08a1d" stroke="#8f4700" stroke-width="1.200"/><path d="M12 5c1-3 4-3 6-2-1 2-3 3-6 2Z" fill="#3f8f45"/>',
  olive: '<path d="M3 20C9 16 15 10 20 3" stroke="#5a6b2c" stroke-width="1.800" fill="none"/><ellipse cx="9" cy="10" rx="3" ry="4.500" fill="#5d7a2a" transform="rotate(30 9 10)"/><ellipse cx="16" cy="14" rx="3" ry="4.500" fill="#5d7a2a" transform="rotate(60 16 14)"/>',
  port: '<path d="M12 3v17M6 9h12M4 14c1 5 5 7 8 7s7-2 8-7M4 14l-2 3M4 14l3 2M20 14l2 3M20 14l-3 2" fill="none" stroke="#0c4a6b" stroke-width="2.200" stroke-linecap="round"/><circle cx="12" cy="4" r="2.300" fill="#fff" stroke="#0c4a6b" stroke-width="1.800"/>',
  dam: '<path d="M3 5h18l-3 15H6Z" fill="#8a949b" stroke="#2b3b45" stroke-width="1.600"/><path d="M8 9v8M12 9v8M16 9v8" stroke="#5db4e6" stroke-width="2.600"/>',
  grapes: '<g fill="#7b3f98" stroke="#4a1f60" stroke-width=".8"><circle cx="8" cy="10" r="3"/><circle cx="14" cy="10" r="3"/><circle cx="11" cy="14" r="3"/><circle cx="17" cy="13" r="2.600"/><circle cx="12" cy="19" r="3"/></g><path d="M12 7c0-3 2-5 6-5-1 3-3 4-6 5Z" fill="#3f8f45"/>',
  cow: '<path d="M5 8h11l4-2v4l-1.500 2v8h-2.500v-5H9v5H6.500v-7L4 11Z" fill="#8a4b2a" stroke="#3f1d0c"/><path d="M19 5.500 21 4M17.500 6 17 4" stroke="#3f1d0c" stroke-width="1.400"/><circle cx="11" cy="10.500" r="1.800" fill="#fff"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="1.500" fill="#c4177f"/><rect x="9.500" y="9.500" width="5" height="5" fill="#fff"/><path d="M9 6V2.500M12 6V2.500M15 6V2.500M9 21.500V18M12 21.500V18M15 21.500V18M6 9H2.500M6 12H2.500M6 15H2.500M21.500 9H18M21.500 12H18M21.500 15H18" stroke="#c4177f" stroke-width="1.700"/>',
  potato: '<path d="M4 14c-1-4 2-8 7-8.500s9 1.500 9.500 5.500-2.500 8-8 8.500S5 18 4 14Z" fill="#c9974d" stroke="#6b4518" stroke-width="1.300"/><path d="M8 11h1.500M13 9h1.500M11 15h1.500M16 13h1.500" stroke="#6b4518" stroke-width="1.800" stroke-linecap="round"/>',
  cane: '<path d="M8 22 9 5M13 22V3M18 22 16.500 6" stroke="#6f9a33" stroke-width="3"/><path d="M6.500 11h4M6.500 16h4M11 9h4M11 15h4M15.500 12h3.500M15.500 17h3.500" stroke="#35530f" stroke-width="1.200"/><path d="M9 6C7 3 5 3 3 4M13 4c2-3 5-2 6-1" stroke="#4d7a1c" stroke-width="1.800" fill="none"/>',
  gold: '<path d="M6 19 8.500 9h7L18 19Z" fill="#f0c02c" stroke="#7a5b00" stroke-width="1.400"/><path d="M8.500 9 10 6h6l-.5 3" fill="#ffe27a" stroke="#7a5b00" stroke-width="1.200"/>',
  flower: '<path d="M12 22V12M12 18c-3 0-5-1-6-4M12 19c3 0 5-1 6-4" stroke="#3f8f45" stroke-width="2" fill="none"/><path d="M6.500 4 9 6l3-4 3 4 2.500-2c.5 5-1.500 8.500-5.500 8.500S6 9 6.500 4Z" fill="#d9304c" stroke="#7a1022"/>',
  arrow: '<path d="M1 9h11V3l11 9-11 9v-6H1Z" fill="#0d2f42"/>',
  plateline: '<path d="M1 12h22" stroke="#b3261e" stroke-width="3.500"/>',
  volc: '<path d="M12 5 20 19H4Z" fill="#b3261e" stroke="#fff"/>'
};
const ic = (k, s = 24) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${IC[k] || IC.dot}</svg>`;
const YES = '<svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="12" fill="#0a6a72"/><path d="m7 13.500 4 4 8-9" fill="none" stroke="#fff" stroke-width="3"/></svg>';
const NO = '<svg viewBox="0 0 26 26" aria-hidden="true"><rect x="1" y="1" width="24" height="24" rx="4" fill="#b3261e"/><path d="m8 8 10 10M18 8 8 18" stroke="#fff" stroke-width="3"/></svg>';
const PARA = `<svg viewBox="0 0 200 270" aria-hidden="true">
<path d="M14 92C14 36 52 8 100 8s86 28 86 84c-9-9-20-9-29 0-9-9-19-9-28 0-9-9-20-9-29 0-9-9-20-9-29 0-9-9-19-9-28 0-9-9-20-9-29 0Z" fill="#fff"/>
<path d="M43 92C43 46 66 14 100 8 52 8 14 36 14 92c9-9 20-9 29 0ZM71 92c0-44 10-72 29-84-34 6-57 38-57 84 9-9 19-9 28 0Z" fill="#cf3a24" fill-rule="evenodd"/>
<path d="M71 92c0-44 10-72 29-84 19 12 29 40 29 84-9-9-20-9-29 0-9-9-20-9-29 0Z" fill="#fff"/><path d="M129 92c0-44-10-72-29-84 34 6 57 38 57 84-9-9-19-9-28 0Z" fill="#cf3a24"/>
<path d="M157 92c0-46-23-78-57-84 48 0 86 28 86 84-9-9-20-9-29 0Z" fill="#a52a17"/>
<g stroke="#0d2f42" stroke-width="1.600" fill="none"><path d="M14 92 88 190M43 92l47 98M71 92l22 96M129 92l-22 96M157 92l-47 98M186 92l-74 98"/></g>
<path d="M84 186h32l5 34H79Z" fill="#f2a71b"/><path d="M84 186h11l-3 34H79Z" fill="#d98d08"/>
<path d="M81 219h18l-3 38H84ZM101 219h18l-3 38h-12Z" fill="#0c4a6b"/><path d="M80 254h17v8H78ZM104 254h16l3 8h-19Z" fill="#0d2f42"/>
<path d="M85 190 72 206l14 9M115 190l13 16-14 9" fill="none" stroke="#d98d08" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M78 203c8-4 16-3 22 2 6-5 14-6 22-2v17c-8-4-16-3-22 2-6-5-14-6-22-2Z" fill="#fff" stroke="#0d2f42" stroke-width="1.800"/><path d="M82 207c6-2 11-1 15 2v7c-5-3-10-3-15-1Z" fill="#84c468"/><path d="M103 209c4-3 9-4 15-2v8c-6-2-10-2-15 1Z" fill="#58aadc"/>
<circle cx="100" cy="172" r="15" fill="#e9b58c"/><path d="M84 172a16 16 0 0 1 32 0l-2-1c-9-3-19-3-28 0Z" fill="#cf3a24"/><path d="M86 173h28v5H86Z" fill="#0d2f42"/><path d="M95 183c3 2 7 2 10 0" stroke="#6b3a1c" stroke-width="1.800" fill="none"/></svg>`;

/* ---------- גלובוס ---------- */
const globe = (() => {
  const cv = document.createElement('canvas'); let gl, U, ready = 0, lon = .6, lat = .35, R = .9, cx = .5, cy = .5;
  cv.setAttribute('aria-hidden', 'true');
  const wait = new Promise(res => {
    gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: true });
    if (!gl) return res(0);
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision highp float;uniform sampler2D t;uniform vec2 c,ll;uniform float R;
void main(){vec2 p=(gl_FragCoord.xy-c)/R;float d=length(p);if(d>1.){float g=pow(max(0.,1.-(d-1.)/.13),2.2)*.6;gl_FragColor=vec4(g);return;}
vec3 n=vec3(p,sqrt(max(0.,1.-d*d)));float C=cos(ll.y),S=sin(ll.y);vec3 q=vec3(n.x,n.y*C+n.z*S,n.z*C-n.y*S);
vec2 uv=vec2(fract((ll.x+atan(q.x,q.z))/6.2831853+.5),.5-asin(clamp(q.y,-1.,1.))/3.14159265);
vec3 k=texture2D(t,uv).rgb;float l=dot(n,normalize(vec3(-.5,.6,.72)));k*=.5+.58*max(l,0.)+.06;k=mix(k,vec3(.9,.97,1.),pow(d,7.)*.45);
float e=smoothstep(1.,1.-1.6/R,d);gl_FragColor=vec4(k*e,e);}`));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { gl = null; return res(0); }
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    U = { c: gl.getUniformLocation(p, 'c'), ll: gl.getUniformLocation(p, 'll'), R: gl.getUniformLocation(p, 'R') };
    const im = new Image(); im.onerror = () => res(0);
    im.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      ready = 1; res(1);
    }; im.src = M.img.globe;
  });
  return {
    cv, wait, get ok() { return ready; },
    set(o) { if ('lon' in o) lon = o.lon; if ('lat' in o) lat = o.lat; if ('R' in o) R = o.R; if ('cx' in o) cx = o.cx; if ('cy' in o) cy = o.cy; },
    get at() { return { lon, lat, R }; },
    draw() {
      if (!ready || !cv.isConnected) return;
      const D = Math.min(2, devicePixelRatio || 1), w = Math.round(cv.clientWidth * D), h = Math.round(cv.clientHeight * D); if (!w || !h) return;
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U.c, cx * w, cy * h); gl.uniform2f(U.ll, lon, lat); gl.uniform1f(U.R, R * Math.min(w, h) / 2); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
})();
let loop = 0;
const run = f => { const id = ++loop; let t0 = performance.now(); const go = t => { if (id !== loop) return; if (f((t - t0) / 1000) !== false) requestAnimationFrame(go); }; requestAnimationFrame(go); };

/* ---------- מפה ---------- */
let NUMS = 0; /* מספרי גובה על המפה, למי שמתקשה להבדיל בין צבעים */
const xy = (k, la, lo) => { const w = M.win[k]; return [(lo - w[0]) * w[2], (w[1] - la) * w[3]]; };
/* צבעי הגובה: ירוק, ירקרק, צהוב-חום, ומ-1000 מטר חום ברור */
const BAND = [['#46a058', 'מתחת לפני הים'], ['#86c468', '0 עד 100'], ['#aad47c', '100 עד 200'], ['#d4e49e', '200 עד 500'], ['#ecce74', '500 עד 1000'], ['#be703a', '1000 עד 1500'], ['#ac5c2a', '1500 עד 2000'], ['#984c20', '2000 עד 3000'], ['#843c18', '3000 עד 5000'], ['#6c2e12', 'מעל 5000']];
const LIM = [0, 100, 200, 500, 1000, 1500, 2000, 3000, 5000];
const scaleBar = on => `<div class="scale" aria-hidden="true">${BAND.map((b, i) => `<i style="background:${b[0]}" class="${on && on.includes(i) ? 'on' : ''}">${i ? `<b>${LIM[i - 1]}</b>` : '<em>נמוך<br>מהים</em>'}</i>`).join('')}</div>`;
const label = ([t, la, lo, c, pos], k) => {
  const [x, y] = xy(k, la, lo), z = { c: 13.5, C: 14.5, s: 14, m: 15, r: 13.5, n: 16, p: 16 }[c];
  const city = c === 'c' || c === 'C', r = c === 'C' ? 5 : 3.6, below = pos === 'b' || pos === 'B';
  const dx = city && !below ? (pos === 'l' ? -1 : 1) : 0, dy = pos === 'B' ? 27 : below ? (c === 'm' ? 24 : 18) : 4.5;
  const extra = c === 's' || c === 'r' ? 'fill="#1b5f93" font-style="italic"' : c === 'n' ? 'fill="#3b4650" letter-spacing=".3em"' : c === 'm' ? 'letter-spacing=".14em"' : c === 'p' ? 'fill="#5a1a12"' : '';
  const line = t.split('|').map((w, i) => `<text class="lb" ${extra} text-anchor="${dx > 0 ? 'end' : dx < 0 ? 'start' : 'middle'}" style="font-size:calc(var(--k)*${z}px);stroke-width:calc(var(--k)*4px);transform:translate(calc(var(--k)*${dx * 9}px),calc(var(--k)*${dy + i * 15}px))">${esc(w)}</text>`).join('');
  return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})">${city ? `<circle style="r:calc(var(--k)*${r}px);stroke-width:calc(var(--k)*1.3px)" fill="${c === 'C' ? '#cf3a24' : '#fff'}" stroke="#16222b"/>` : ''}${line}</g>`;
};
function mapSVG(reg, kind, o = {}) {
  const k = kind === 'clim' || kind === 'geol' ? reg + '_' + kind : reg, v = M.vec[k] || {}, L = (PLACES[k] || { L: [] }).L;
  let s = `<image href="${M.img[reg + '_' + kind]}" width="1000" height="1000"/>`;
  const P = (d, c, w, x = '') => d ? `<path d="${d}" fill="none" stroke="${c}" style="stroke-width:calc(var(--k)*${w}px)" stroke-linejoin="round" ${x}/>` : '';
  const rv = P(v.river, '#2f7fb8', 1.8), rd = kind === 'phys' || kind === 'econ' ? P(v.road, '#9a6b10', 2.2) + P(v.road, '#ffdf6b', 1.2) : '';
  s += PLACES[k]?.top ? rd + P(v.river, '#dcecf5', 3) + rv : rv + rd;
  if (v.rail && kind !== 'clim') s += P(v.rail, '#fff', 3.4) + P(v.rail, '#b3246b', 1.7) + P(v.rail, '#b3246b', 5, 'stroke-dasharray="3 17"');
  if (kind === 'geol') s += P(v.plate, '#fff', 4.5) + P(v.plate, '#b3261e', 2.4) + (v.volc || []).map(p => `<path d="M0-9 9 7H-9Z" transform="translate(${p})" fill="#b3261e" stroke="#fff" stroke-width="1.500"/>`).join('');
  if (kind === 'phys' && NUMS) {
    /* המספרים מדלגים על שמות, על הנעץ ועל סמלים. בטלפון פיקסל אחד הוא בערך 3 יחידות מפה */
    const box = L.flatMap(([t, la, lo, c, pos]) => { const [x, y] = xy(k, la, lo), rows = t.split('|'), z = { c: 13.5, C: 14.5, s: 14, m: 15, r: 13.5, n: 16 }[c] || 14, w = Math.max(...rows.map(r => r.length)) * z * (c === 'n' ? 2.5 : c === 'm' ? 2 : 1.65), city = c === 'c' || c === 'C', below = pos === 'b' || pos === 'B', mid = !city || below;
      return [[mid ? x - w / 2 : pos === 'l' ? x - 30 - w : x - 15, mid ? x + w / 2 : pos === 'l' ? x + 15 : x + 30 + w, y - 45, y + (below ? 65 : 20) + (rows.length - 1) * 45]]; });
    if (o.pin) box.push([o.pin[0] - 50, o.pin[0] + 50, o.pin[1] - 110, o.pin[1] + 45]);
    (o.nums || []).forEach(n => { const [a, b] = n.off || [0, -30]; box.push([n.x + a * 3 - 45, n.x + a * 3 + 45, n.y + b * 3 - 45, n.y + b * 3 + 45], [n.x - 25, n.x + 25, n.y - 25, n.y + 25]); });
    (o.hot || []).forEach(h => { const [x, y] = xy(k, h.la, h.lo); box.push([x - 55, x + 55, y - 55, y + 55]); });
    for (let a = 0; a < 81; a++) {
      const x = 60 + a % 9 * 110, y = 60 + (a / 9 | 0) * 110, m = heightAt(reg, x, y), w = m < 0 ? 62 : 40;
      if ((a % 9 + (a / 9 | 0)) % 2 || isNaN(m) || box.some(b => x + w > b[0] && x - w < b[1] && y + 8 > b[2] && y - 30 < b[3])) continue;
      s += `<text class="lb nb" x="${x}" y="${y}" text-anchor="middle" style="font-size:calc(var(--k)*11.5px);stroke-width:calc(var(--k)*3px)">${m < 0 ? 'מתחת 0' : Math.max(10, Math.round(m / 50) * 50)}</text>`;
    }
  }
  (PLACES[k]?.A || []).forEach(a => { const [x, y] = xy(k, a[0], a[1]); s += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><g style="transform:scale(var(--k)) rotate(${a[2]}deg)"><path d="M${-22 * (a[3] || 1)}-4H6v-8L24 0 6 12V4H${-22 * (a[3] || 1)}Z" fill="#0d2f42" stroke="#fff" stroke-width="2"/></g></g>`; });
  if (o.line) s += o.line;
  s += '<g id="ar"></g>';
  (o.icons || []).forEach(h => { const [x, y] = xy(k, h.la, h.lo); s += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><g style="transform:scale(var(--k))"><circle r="13" fill="#fff" stroke="#0c4a6b" stroke-width="1.500"/><g transform="translate(-9 -9) scale(.75)">${IC[h.i]}</g></g></g>`; });
  s += L.filter(l => !(o.nolabel && l[3] !== 's')).map(l => label(l, k)).join('');
  if (o.pin) {
    const [x, y] = o.pin;
    s += `<g transform="translate(${x} ${y})"><circle class="pulse" style="r:calc(var(--k)*13px)" fill="none" stroke="#cf3a24" stroke-width="8"/><g style="transform:scale(calc(var(--k)*1))"><path d="M0 0c-3-9-11-13-11-22a11 11 0 0 1 22 0C11-13 3-9 0 0Z" fill="#cf3a24" stroke="#fff" stroke-width="2"/><path d="M-6-22a6 6 0 0 1 12 0Z" fill="#fff"/><path d="M-6-22 0-14 6-22" fill="none" stroke="#fff" stroke-width="1.400"/></g></g>`;
  }
  (o.hot || []).forEach((h, i) => {
    const [x, y] = xy(k, h.la, h.lo);
    s += `<g class="hot" data-i="${i}" tabindex="0" role="button" aria-label="${esc(h.n)}" transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><g style="transform:scale(var(--k))"><circle r="25" fill="transparent"/><circle class="ring" r="17" fill="#fff" stroke="#0c4a6b" stroke-width="2.500"/><g transform="translate(-12 -12)">${IC[h.i]}</g></g></g>`;
  });
  /* נקודה קטנה על המקום, והמספר לידה, כדי שהצבע שבנקודה יישאר גלוי */
  (o.nums || []).forEach((n, i) => {
    const [ox, oy] = n.off || [0, -30], f = n.c || (n.on ? '#cf3a24' : '#fff'), ink = n.c || n.on ? '#fff' : '#0d2f42';
    s += `<g class="${n.tap ? 'hot' : ''}" ${n.tap ? `data-n="${i}" tabindex="0" role="button" aria-label="נקודה ${n.t ?? i + 1}"` : ''} transform="translate(${n.x} ${n.y})"><g style="transform:scale(var(--k))">${n.on ? '<circle class="pulse" r="9" fill="none" stroke="#cf3a24" stroke-width="3"/>' : ''}<path d="M0 0 ${ox} ${oy}" stroke="#fff" stroke-width="4.500"/><path d="M0 0 ${ox} ${oy}" stroke="#0d2f42" stroke-width="2"/><circle r="4.500" fill="#cf3a24" stroke="#fff" stroke-width="1.800"/><g transform="translate(${ox} ${oy})"><circle r="25" fill="transparent"/><circle class="ring" r="12.500" fill="${f}" stroke="${n.c || n.on ? '#fff' : '#0d2f42'}" stroke-width="2"/><text y="5" text-anchor="middle" font-size="14" font-weight="800" font-family="Assistant" fill="${ink}">${n.t ?? i + 1}</text></g></g></g>`;
  });
  return `<svg class="map" viewBox="0 0 1000 1000" role="group" aria-label="מפה">${s}</svg>`;
}
/* יחס בין יחידות המפה לפיקסלים, כדי שתוויות וסמלים יישארו בגודל קריא בכל מסך */
const kOf = w => (1000 / Math.max(120, w) * (w > 560 ? Math.max(1.35, w / 480) : 1)).toFixed(3);
const ro = new ResizeObserver(es => es.forEach(e => e.target.style.setProperty('--k', kOf(e.contentRect.width))));
let MAPW = 300; /* רוחב המפה בפיקסלים. הפונקציה fit ב-game.js קובעת אותו */
const setMap = (html, scale, on) => {
  const c = $('.mapcol'); c.className = 'mapcol'; c.innerHTML = `${scale ? scaleBar(on) : ''}<div class="mapbox">${html}</div>`;
  const b = $('.mapbox'); b.style.width = MAPW + 'px'; b.style.setProperty('--k', kOf(b.clientWidth)); ro.disconnect(); ro.observe(b); return b;
};
/* ---------- רשת גבהים: המשחק יודע מה הגובה בכל מקום במפה ---------- */
const RAW = {}, RN = 125;
const raw = r => RAW[r] ||= (() => { const b = atob(G[r]), h = new Float32Array(RN * RN); for (let i = 0; i < h.length; i++) { const v = b.charCodeAt(i); h[i] = v === 255 ? NaN : v === 254 ? -50 : v * 25; } return h; })();
/* גובה במטרים בנקודה (0 עד 1000), או -1 במים */
function heightAt(r, x, y) {
  const g = raw(r), cl = v => Math.max(0, Math.min(RN - 1.001, v)), u = cl(x / 8 - .5), v = cl(y / 8 - .5), i = u | 0, j = v | 0, f = u - i, k = v - j;
  if (isNaN(g[Math.min(RN - 1, Math.round(v)) * RN + Math.min(RN - 1, Math.round(u))])) return NaN;
  let s = 0, w = 0; [[i, j, (1 - f) * (1 - k)], [i + 1, j, f * (1 - k)], [i, j + 1, (1 - f) * k], [i + 1, j + 1, f * k]].forEach(([a, b, q]) => { const h = g[b * RN + a]; if (!isNaN(h)) { s += h * q; w += q; } });
  return w ? s / w : NaN;
}
/* ---------- חתך גובה ---------- */
let PR = 'line'; /* האזור שעליו נמתח החתך */
const hAt = (x, y) => { const h = heightAt(PR, x, y); return isNaN(h) ? NaN : h < 0 ? -200 : h; }; /* NaN ים. יבשה שנמוכה מפני הים (בקעת הירדן) מצוירת מתחת לקו האפס */
function profile(A, B, nums = [], upto = 1) {
  const W = 1000, H = 370, N = 200, mx = 1500, Y = h => H - 40 - (h || 0) / mx * (H - 120); let d = '', sea = '';
  /* A בצד ימין (החוף) ו-B בצד שמאל, כמו במפה */
  const flip = A[0] > B[0]; const X = t => flip ? W * (1 - t) : W * t;
  for (let i = 0; i <= N; i++) { const t = i / N; if (t > upto) break; const h = hAt(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t); d += `${i ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(h).toFixed(1)}`; if (isNaN(h)) sea += `<rect x="${X(t) - 3}" y="${Y(0)}" width="6" height="40" fill="#58aadc"/>`; }
  const clip = d + `L${X(Math.min(1, upto)).toFixed(1)} ${H}L${X(0)} ${H}Z`, b = [[0, 100, 1], [100, 200, 2], [200, 500, 3], [500, 1000, 4], [1000, 1500, 5], [1500, 2000, 6]];
  return `<svg class="prof" viewBox="0 0 ${W} ${H}" role="img" aria-label="חתך גובה לאורך הקו"><defs><clipPath id="pc"><path d="${clip}"/></clipPath></defs>
${[200, 500, 1000].map(h => `<path d="M0 ${Y(h)}H${W}" stroke="#9fbccb" stroke-width="2" stroke-dasharray="6 8"/>`).join('')}
<g clip-path="url(#pc)"><rect y="${Y(0)}" width="${W}" height="40" fill="${BAND[1][0]}"/>${b.map(r => `<rect y="${Y(r[1])}" width="${W}" height="${Y(r[0]) - Y(r[1]) + 1}" fill="${BAND[r[2]][0]}"/>`).join('')}</g>${sea}<path d="${d}" fill="none" stroke="#5b3512" stroke-width="6" stroke-linejoin="round"/>${[200, 500, 1000].map(h => `<text x="${flip ? W * .79 : W - 8}" y="${Y(h) - 7}" font-size="38" font-weight="700" fill="#2f4f61" stroke="#e9f5fb" stroke-width="7" paint-order="stroke" text-anchor="start" font-family="Assistant">${h} מ'</text>`).join('')}
<text x="${flip ? W - 8 : 8}" y="${H - 9}" font-size="34" font-weight="800" fill="#0d2f42" text-anchor="${flip ? 'start' : 'end'}" font-family="Assistant">0 מ'</text>
${nums.map((n, i) => { const h = hAt(A[0] + (B[0] - A[0]) * n.t, A[1] + (B[1] - A[1]) * n.t), x = X(n.t), y = Y(h); return `<g transform="translate(${x} ${y - 32})"><path d="M0 12V30" stroke="#0d2f42" stroke-width="4"/><circle r="25" fill="${n.c || (n.on ? '#cf3a24' : '#fff')}" stroke="#0d2f42" stroke-width="3"/><text y="11" text-anchor="middle" font-size="32" font-weight="800" font-family="Assistant" fill="${n.c || n.on ? '#fff' : '#0d2f42'}">${i + 1}</text></g>`; }).join('')}</svg>`;
}
