// Toda a arte do jogo é desenhada por código, pixel a pixel.
import { OBJ, PAL, ELENCO } from './elenco.js';
export { ELENCO };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const tom = (h, f) => '#' + hex(h).map(v => Math.max(0, Math.min(255, Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1)))).toString(16).padStart(2, '0')).join('');
export class Px {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  p(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  g(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.d[y * this.w + x]; }
  r(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, c); }
  e(cx, cy, rx, ry, c, f) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && (!f || f(x, y))) this.p(x, y, c); }
  poly(pt, c, f) {
    const ys = pt.map(p => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const X = [];
      for (let i = 0; i < pt.length; i++) { const [a, b] = pt[i], [u, v] = pt[(i + 1) % pt.length]; if ((b <= y && v > y) || (v <= y && b > y)) X.push(a + (y - b) / (v - b) * (u - a)); }
      X.sort((a, b) => a - b);
      for (let i = 0; i + 1 < X.length; i += 2) for (let x = Math.round(X[i]); x <= Math.round(X[i + 1]); x++) if (!f || f(x, y)) this.p(x, y, c);
    }
  }
  l(x0, y0, x1, y1, c, t = 1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) this.r(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t, c); }
  sobre(de) { return (x, y) => [].concat(de).includes(this.g(x, y)); }
  contorno(c) { const o = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!this.g(x, y) && (this.g(x - 1, y) || this.g(x + 1, y) || this.g(x, y - 1) || this.g(x, y + 1))) o.push([x, y]); o.forEach(([x, y]) => this.p(x, y, c)); return this; }
  mapa(m, x, y, pal) { m.forEach((l, j) => [...l].forEach((ch, i) => pal[ch] && this.p(x + i, y + j, pal[ch]))); }
  canvas() {
    const c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
    const g = c.getContext('2d'), im = g.createImageData(this.w, this.h);
    this.d.forEach((v, i) => { if (v) { const [a, b, d] = hex(v); im.data.set([a, b, d, 255], i * 4); } });
    g.putImageData(im, 0, 0); return c;
  }
}
const K = '#1a1026';

// ---------------- CURRALO, O APRESENTADOR ----------------
const cacheS = {};
export function apresentador({ boca = 0, olho = 0, braco = 0, gala = 0 } = {}) {
  const k = [boca, olho, braco, gala].join(); if (cacheS[k]) return cacheS[k];
  const s = new Px(140, 160), cx = 62;
  const P = '#f0b088', P1 = '#d98c66', P2 = '#b5654a', PH = '#ffd0a8', C = '#6b3a20', C1 = '#8f5430', C2 = '#40200f', CH = '#b87a48';
  const T = gala ? '#2a2638' : '#24408e', T1 = gala ? '#181424' : '#182c68', TH = gala ? '#4c4664' : '#3c62c4', W = '#f8f4ff', W1 = '#c8c0e0', Y = '#f8c830', R = '#c01830';
  const manga = (a, b, c) => { s.l(a[0], a[1], b[0], b[1], T, 15); s.l(b[0], b[1], c[0], c[1], T, 13); s.l(a[0] + 12, a[1] + 2, b[0] + 12, b[1] + 2, T1, 3); };
  if (braco === 1) { manga([90, 92], [106, 84], [108, 58]); s.r(107, 53, 15, 5, W); s.e(114, 46, 7, 7, P); s.r(107, 36, 3, 9, P); s.r(111, 34, 3, 10, P); s.r(115, 34, 3, 10, P); s.r(119, 37, 3, 8, P); s.r(103, 44, 6, 3, P); s.e(117, 48, 3, 4, P1); }
  if (braco === 2) { manga([90, 92], [110, 92], [112, 72]); s.r(111, 67, 15, 5, W); s.e(118, 61, 7, 6, P); s.e(121, 62, 3, 4, P1); s.poly([[104, 58], [136, 44], [126, 62], [118, 56]], '#58b868'); s.poly([[104, 58], [136, 44], [118, 56]], '#98e8a0'); s.l(112, 55, 124, 51, '#f8f8d0'); }
  // corpo
  s.poly([[44, 80], [80, 80], [100, 90], [107, 104], [109, 160], [15, 160], [17, 104], [24, 90]], T);
  s.poly([[94, 90], [100, 90], [107, 104], [109, 160], [96, 160]], T1);
  s.poly([[24, 90], [30, 88], [24, 104], [22, 160], [16, 160], [17, 104]], TH);
  if (braco === 0) s.poly([[92, 108], [96, 108], [97, 160], [94, 160]], T1);
  s.poly([[28, 110], [31, 110], [31, 160], [28, 160]], T1);
  // camisa, lapela, gravata
  s.poly([[48, 78], [76, 78], [70, 112], [62, 128], [54, 112]], W); s.poly([[68, 80], [76, 78], [70, 112], [62, 128], [64, 104]], W1);
  s.poly([[48, 78], [42, 82], [38, 100], [46, 104], [44, 108], [62, 134], [62, 128], [52, 104]], TH); s.poly([[76, 78], [82, 82], [86, 100], [78, 104], [80, 108], [62, 134], [62, 128], [72, 104]], T1);
  s.l(42, 83, 38, 100, K); s.l(38, 100, 46, 104, K); s.l(82, 83, 86, 100, K); s.l(86, 100, 78, 104, K);
  s.poly([[58, 84], [66, 84], [67, 90], [70, 112], [62, 124], [55, 112], [57, 90]], R); s.poly([[58, 84], [66, 84], [64, 90], [60, 90]], '#e84858');
  for (let i = 0; i < 4; i++) s.l(57, 98 + i * 7, 67, 93 + i * 7, Y);
  if (gala) { // smoking: camisa branca e gravata-borboleta
    s.poly([[55, 84], [69, 84], [70, 112], [62, 127], [54, 112]], W); s.poly([[66, 84], [70, 84], [70, 112], [62, 127], [65, 108]], W1); s.r(61, 104, 2, 2, K); s.r(61, 112, 2, 2, K);
  }
  s.poly([[80, 112], [92, 110], [91, 114], [81, 116]], W); s.poly([[82, 112], [85, 106], [88, 111]], Y);
  s.r(60, 138, 4, 4, Y); s.r(60, 152, 4, 4, Y);
  // pescoço e colarinho
  s.r(52, 68, 21, 13, P1); s.r(52, 74, 21, 6, P2); s.poly([[46, 77], [53, 75], [61, 86], [54, 90]], W); s.poly([[78, 77], [72, 75], [63, 86], [70, 90]], W1);
  // microfone no peito, a marca registrada
  s.l(47, 80, 56, 98, '#707088', 2); s.l(76, 80, 67, 98, '#505068', 2);
  s.r(57, 97, 11, 20, '#303040'); s.r(58, 97, 3, 20, '#585870'); s.r(56, 108, 13, 2, Y);
  s.e(62, 93, 8, 7, '#9898b0'); s.e(60, 91, 5, 4, '#d0d0e8');
  for (let y = 87; y < 100; y += 2) for (let x = 54 + (y % 4 ? 1 : 0); x < 71; x += 2) if (s.g(x, y) === '#9898b0') s.p(x, y, '#585870');
  if (gala) { s.poly([[50, 78], [61, 82], [61, 86], [50, 90]], R); s.poly([[75, 78], [64, 82], [64, 86], [75, 90]], '#901020'); s.r(60, 81, 5, 6, '#e84858'); }
  // cabelo de trás, orelhas, rosto
  s.poly([[35, 32], [89, 32], [91, 52], [87, 56], [37, 56], [33, 52]], C2); s.e(35, 48, 5, 7, P1); s.e(89, 48, 5, 7, P2); s.p(34, 48, P2); s.p(90, 48, C2);
  s.e(cx, 46, 25, 26, P); s.poly([[38, 50], [86, 50], [82, 66], [74, 74], [50, 74], [42, 66]], P);
  s.poly([[78, 30], [87, 44], [86, 54], [82, 66], [74, 74], [66, 75], [76, 66], [80, 54]], P1, s.sobre(P));
  s.e(46, 54, 5, 4, PH, s.sobre(P)); s.e(50, 33, 9, 3, PH, s.sobre(P));
  // careca reluzente, com cabelinho só dos lados
  s.e(cx, 33, 25, 25, P); s.poly([[74, 11], [82, 18], [87, 30], [87, 44], [81, 42], [80, 28]], P1, s.sobre(P));
  s.e(52, 18, 9, 5, PH); s.e(50, 17, 5, 3, '#ffffff'); s.r(60, 13, 4, 2, '#ffffff');
  s.l(50, 29, 74, 29, P1); s.l(54, 25, 70, 25, P1);
  s.poly([[35, 32], [39, 30], [40, 40], [39, 50], [35, 48]], C); s.poly([[89, 32], [85, 30], [84, 40], [85, 50], [89, 48]], C2);
  // sobrancelhas e olhos
  const oy = braco ? -1 : 0;
  s.l(44, 38 + oy, 55, 36 + oy, C2, 2); s.l(68, 36 + oy, 79, 38 + oy, C2, 2);
  const O = x => { if (olho) { s.l(x - 5, 44, x + 4, 44, K); s.l(x - 4, 43, x + 3, 43, P2); } else { s.e(x, 43, 5, 3, W); s.r(x - 1, 41, 4, 5, '#3a2010'); s.p(x, 42, W); s.l(x - 5, 40, x + 4, 40, K); } s.l(x - 4, 48, x + 3, 48, P1); };
  O(50); O(74);
  s.l(39, 43, 42, 44, P1); s.l(39, 47, 42, 46, P1); s.l(82, 44, 85, 43, P2); s.l(82, 46, 85, 47, P2);
  // nariz
  s.l(60, 42, 59, 50, P1); s.e(62, 52, 5, 4, P1); s.e(61, 51, 4, 3, PH); s.p(59, 54, P2); s.p(65, 54, P2);
  // sorrisão
  s.l(48, 54, 45, 62, P2); s.l(76, 54, 79, 62, P2);
  if (boca === 0) { s.poly([[48, 58], [76, 58], [72, 65], [66, 68], [58, 68], [52, 65]], K); s.poly([[50, 59], [74, 59], [71, 64], [65, 66], [59, 66], [53, 64]], W); for (let x = 54; x < 74; x += 4) s.l(x, 59, x, 64, W1); }
  else if (boca === 1) { s.poly([[48, 57], [76, 57], [73, 67], [66, 72], [58, 72], [51, 67]], K); s.poly([[50, 58], [74, 58], [73, 62], [51, 62]], W); for (let x = 54; x < 74; x += 4) s.l(x, 58, x, 61, W1); s.e(62, 69, 6, 2, '#d84858'); }
  else { s.e(62, 64, 8, 6, K); s.r(57, 59, 11, 3, W); s.e(62, 68, 4, 2, '#d84858'); }
  s.l(58, 74, 66, 74, P2);
  s.contorno(K); return cacheS[k] = s.canvas();
}

// ---------------- PERSONAGENS ----------------
const cacheA = {};
export function avatar(id, triste = 0) {
  const k = id + triste; if (cacheA[k]) return cacheA[k];
  const a = ELENCO[id] || ELENCO.penetra;
  const s = new Px(44, 42), P = a.pele, P1 = tom(P, .82), P2 = tom(P, .62), PH = tom(P, 1.35), C = a.cor, C1 = tom(C, .68), CH = tom(C, 1.25), R = a.roupa, R1 = tom(R, .7), RH = tom(R, 1.3), cx = 18;
  const w = '#f8f4ff';
  if (a.cab === 'cachorro') {
    s.e(18, 38, 12, 10, P); s.e(18, 17, 11, 11, P); s.poly([[7, 8], [2, 14], [3, 24], [8, 22], [11, 10]], C); s.poly([[29, 8], [34, 14], [33, 24], [28, 22], [25, 10]], C1);
    s.e(18, 22, 7, 6, '#f8e0b8'); s.e(18, 19, 3, 2, K); s.r(13, 14, 2, 3, K); s.r(22, 14, 2, 3, K); s.p(13, 14, w); s.p(22, 14, w);
    s.l(18, 21, 18, 24, K); s.l(14, 24, 22, 24, K); if (!triste) s.r(16, 25, 4, 4, '#e86078'); s.r(9, 29, 18, 3, R); s.r(17, 31, 3, 3, '#f8c830');
    s.mapa(OBJ.osso, 30, 28, PAL); s.contorno(K); return cacheA[k] = s.canvas();
  }
  if (a.cab === 'longo' || a.cab === 'longo2') { s.e(cx, 17, 13, 14, C1); s.r(5, 16, 27, 16, C1); if (a.cab === 'longo2') s.r(6, 16, 4, 17, C); }
  if (a.cab === 'mullet') s.r(7, 18, 23, 11, C1);
  if (a.cab === 'crespo') s.e(cx, 12, 14, 12, C);
  if (a.cab === 'cacheado') for (const [x, y] of [[8, 12], [7, 18], [29, 12], [30, 18], [10, 7], [26, 7], [18, 5]]) s.e(x, y, 4, 4, C);
  if (a.cab === 'coque') s.e(cx, 3, 5, 4, C);
  // corpo
  s.poly([[9, 30], [27, 30], [33, 34], [34, 42], [2, 42], [3, 34]], R); s.poly([[27, 30], [33, 34], [34, 42], [28, 42]], R1); s.l(4, 34, 9, 31, RH);
  s.r(14, 25, 9, 7, P1); s.r(14, 28, 9, 2, P2);
  if (a.tipo === 'jaleco') { s.poly([[13, 30], [23, 30], [18, 42]], '#48a0b8'); s.l(13, 30, 17, 41, '#a8a8c8'); s.l(23, 30, 19, 41, '#a8a8c8'); s.r(6, 36, 5, 1, '#d83040'); s.r(8, 34, 1, 5, '#d83040'); }
  if (a.tipo === 'terno') { s.poly([[13, 30], [23, 30], [18, 42]], w); s.poly([[17, 31], [20, 31], [21, 38], [18, 42], [16, 38]], id === 'aquiles' ? '#f8c830' : '#d83040'); s.l(12, 31, 17, 42, RH); s.l(24, 31, 19, 42, R1); }
  if (a.tipo === 'camisa') { s.poly([[13, 30], [23, 30], [18, 35]], P1); s.l(12, 31, 18, 36, RH); s.l(24, 31, 18, 36, R1); }
  if (a.tipo === 'time') { for (let x = 5; x < 33; x += 6) s.poly([[x, 31], [x + 2, 31], [x + 2, 42], [x, 42]], w, s.sobre([R, R1])); s.poly([[14, 30], [22, 30], [18, 34]], P1); }
  if (a.tipo === 'moletom') { s.poly([[8, 30], [28, 30], [24, 35], [12, 35]], R1); s.l(15, 35, 15, 39, w); s.l(21, 35, 21, 39, w); }
  if (a.tipo === 'armadura') { s.e(6, 34, 5, 4, '#c0c0d8'); s.e(30, 34, 5, 4, '#9090a8'); s.r(17, 31, 2, 11, '#f8c830'); s.l(9, 36, 27, 36, '#505068'); }
  if (a.corrente) { s.l(13, 31, 18, 37, '#f8c830'); s.l(23, 31, 18, 37, '#f8c830'); s.r(17, 36, 3, 3, '#f8c830'); }
  // cabeça
  if (a.orelhas) { s.e(6, 9, 5, 5, '#a8a0a8'); s.e(6, 9, 3, 3, '#f0a0b0'); s.e(30, 9, 5, 5, '#a8a0a8'); s.e(30, 9, 3, 3, '#f0a0b0'); }
  s.e(7, 19, 2, 3, P1); s.e(29, 19, 2, 3, P2); s.e(cx, 16, 11, 12, P); s.poly([[8, 17], [28, 17], [25, 26], [21, 29], [15, 29], [11, 26]], P);
  s.poly([[26, 8], [30, 17], [25, 26], [21, 29], [19, 29], [24, 23], [26, 16]], P1, s.sobre(P));
  const top = (p, c = C) => s.poly(p, c);
  switch (a.cab) {
    case 'careca': s.e(13, 8, 3, 2, '#ffffff'); s.p(17, 6, '#ffffff'); s.r(7, 14, 2, 5, C); s.r(28, 14, 2, 5, C1); break;
    case 'topete': top([[7, 16], [6, 8], [12, 3], [24, 1], [31, 6], [29, 16], [27, 11], [20, 9], [11, 10], [9, 16]]); s.l(12, 6, 24, 3, CH); break;
    case 'curto': top([[7, 16], [7, 8], [13, 4], [23, 4], [29, 8], [29, 16], [27, 10], [9, 10]]); s.l(12, 6, 20, 5, CH); break;
    case 'degrade': top([[9, 9], [10, 3], [26, 3], [28, 9], [26, 9], [11, 9]]); s.l(12, 4, 22, 4, CH); s.r(7, 10, 2, 7, tom(P, .7)); s.r(27, 10, 2, 7, tom(P, .6)); break;
    case 'mullet': top([[7, 18], [6, 8], [13, 3], [24, 3], [30, 8], [30, 18], [27, 11], [18, 12], [9, 11]]); s.l(12, 6, 22, 5, CH); break;
    case 'franja': top([[6, 18], [6, 8], [13, 3], [24, 3], [30, 8], [30, 18], [28, 14], [22, 13], [15, 14], [9, 13]]); s.l(12, 6, 22, 5, CH); break;
    case 'longo': case 'longo2': top([[6, 24], [6, 8], [13, 2], [24, 2], [31, 8], [31, 24], [28, 13], [19, 7], [9, 14]]); s.l(11, 7, 17, 4, CH); break;
    case 'arrepiado': top([[7, 15], [5, 6], [10, 8], [11, 1], [16, 6], [19, 0], [22, 6], [27, 1], [27, 8], [32, 6], [29, 15], [26, 10], [10, 10]]); break;
    case 'cacheado': for (const [x, y] of [[11, 9], [15, 7], [20, 7], [25, 9]]) { s.e(x, y, 3, 3, C); s.p(x - 1, y - 1, CH); } break;
    case 'crespo': top([[7, 15], [8, 7], [18, 4], [28, 7], [29, 15], [26, 10], [10, 10]]); s.e(12, 5, 3, 2, CH); s.l(6, 9, 30, 9, '#f8c830'); break;
    case 'coque': top([[6, 18], [7, 8], [14, 4], [23, 4], [29, 8], [30, 18], [26, 11], [18, 8], [10, 11]]); break;
    case 'bone': top([[7, 12], [8, 5], [15, 2], [23, 2], [28, 5], [29, 12]]); s.r(5, 11, 18, 3, C1); s.e(18, 7, 3, 2, w); break;
    case 'obra': top([[6, 12], [8, 5], [14, 1], [22, 1], [28, 5], [30, 12]]); s.r(4, 11, 28, 2, tom(C, .75)); s.r(16, 1, 4, 10, CH); break;
    case 'capacete': top([[5, 22], [5, 9], [12, 2], [24, 2], [31, 9], [31, 22], [28, 24], [28, 12], [8, 12], [8, 24]]); s.l(11, 6, 18, 4, w); s.r(7, 11, 22, 2, '#303048'); break;
    case 'fone': top([[7, 14], [7, 8], [13, 4], [23, 4], [29, 8], [29, 14], [26, 9], [10, 9]]); s.l(6, 10, 12, 2, '#f8c830', 2); s.l(12, 1, 24, 1, '#f8c830', 2); s.l(24, 2, 30, 10, '#f8c830', 2); s.r(4, 14, 4, 9, '#e03050'); s.r(28, 14, 4, 9, '#a01838'); break;
  }
  // rosto
  const sob = ['bone', 'obra', 'capacete'].includes(a.cab) ? '#3a2010' : a.cab === 'careca' ? C : C1;
  s.r(11, 14, 5, 1, sob); s.r(20, 14, 5, 1, sob);
  if (triste) { s.l(11, 17, 14, 20, K); s.l(14, 17, 11, 20, K); s.l(21, 17, 24, 20, K); s.l(24, 17, 21, 20, K); }
  else { s.r(11, 17, 4, 3, w); s.r(21, 17, 4, 3, w); s.r(13, 17, 2, 3, K); s.r(22, 17, 2, 3, K); }
  s.r(17, 20, 3, 2, P2); s.p(17, 20, PH);
  if (a.barba) s.poly([[8, 21], [12, 23], [24, 23], [28, 21], [25, 27], [21, 30], [15, 30], [11, 27]], C1, s.sobre([P, P1]));
  if (a.bigode) s.r(13, 22, 11, 2, '#3a2010');
  if (triste) { s.l(14, 26, 16, 24, K); s.l(16, 24, 20, 24, K); s.l(20, 24, 22, 26, K); } else { s.r(14, 24, 9, 1, K); s.r(15, 25, 7, 1, w); s.r(16, 26, 5, 1, K); }
  if (a.oculos) { for (const x of [10, 20]) { s.l(x, 16, x + 6, 16, K); s.l(x, 21, x + 6, 21, K); s.l(x, 16, x, 21, K); s.l(x + 6, 16, x + 6, 21, K); } s.l(16, 18, 20, 18, K); }
  if (a.escuros) { s.r(10, 16, 7, 5, K); s.r(20, 16, 7, 5, K); s.r(9, 16, 19, 1, K); s.l(11, 17, 13, 17, '#7878a8'); s.l(21, 17, 23, 17, '#7878a8'); }
  const o = new Px(12, 12); o.mapa(OBJ[a.obj], 0, 0, PAL);
  for (let y = -1; y < 13; y++) for (let x = -1; x < 13; x++) if (!o.g(x, y) && (o.g(x - 1, y) || o.g(x + 1, y) || o.g(x, y - 1) || o.g(x, y + 1))) s.p(31 + x, 29 + y, K);
  s.mapa(OBJ[a.obj], 31, 29, PAL);
  s.contorno(K); return cacheA[k] = s.canvas();
}
const urls = {};
export const img = (id, triste) => urls[id + (triste ? 1 : 0)] ??= avatar(id, triste ? 1 : 0).toDataURL();

// moeda Aurílio
export function moeda(f = 0) {
  const s = new Px(24, 24), r = [10, 7, 2, 7][f % 4];
  s.e(12, 12, r, 10, '#f8c830');
  if (r > 2) { s.e(12, 12, r - 2, 8, '#c88010'); s.e(12, 12, r - 3, 7, '#f8d850'); if (r > 8) { s.poly([[7, 17], [11, 6], [13, 6], [17, 17], [15, 17], [14, 14], [10, 14], [9, 17]], '#a05808'); s.r(11, 11, 3, 2, '#f8d850'); } s.l(6, 7, 8, 5, '#ffffff'); }
  return s.contorno(K).canvas();
}

// ---------------- MIDAS AWARDS ----------------
// a estatueta: um careca dourado
export function trofeu() {
  const s = new Px(40, 76), O = '#f8c830', O1 = '#c08010', O2 = '#805008', H = '#fff0a0';
  s.e(20, 10, 7, 8, O); s.e(23, 11, 4, 7, O1); s.e(17, 6, 3, 2, '#ffffff'); s.r(16, 10, 2, 2, O2); s.r(21, 10, 2, 2, O2); s.l(17, 14, 22, 14, O2);
  s.r(17, 17, 6, 4, O1); s.poly([[8, 21], [32, 21], [34, 26], [28, 40], [26, 60], [14, 60], [12, 40], [6, 26]], O); s.poly([[24, 21], [32, 21], [34, 26], [28, 40], [26, 60], [21, 60], [24, 38]], O1);
  s.l(9, 24, 14, 39, H); s.l(16, 42, 16, 58, H); s.l(20, 44, 20, 60, O2);
  // segurando a moeda de Aurílio
  s.l(8, 27, 15, 34, O1, 4); s.l(31, 27, 23, 34, O2, 4); s.e(20, 33, 7, 7, O2); s.e(20, 33, 6, 6, H); s.poly([[17, 37], [19, 29], [21, 29], [23, 37], [21, 37], [20, 33], [19, 37]], O2);
  s.r(11, 60, 18, 4, O); s.r(22, 60, 7, 4, O1); s.r(8, 64, 24, 10, '#302840'); s.r(8, 64, 24, 2, '#584c70'); s.r(14, 67, 12, 5, O); s.r(15, 69, 10, 1, O2);
  return s.contorno(K).canvas();
}
export function envelope(aberto) {
  const s = new Px(84, 74), y = 24, C = '#f4e4c0', C1 = '#d8bc88', C2 = '#b08c50';
  if (aberto) { s.poly([[3, y + 2], [42, 1], [81, y + 2]], C1); s.r(12, 6, 60, 40, '#ffffff'); s.r(14, 8, 56, 36, '#fff8e0'); s.r(20, 13, 44, 3, '#c08010'); s.r(26, 20, 32, 2, '#d0b080'); s.r(22, 25, 40, 2, '#d0b080'); }
  s.r(2, y, 80, 48, C); s.r(2, y + 44, 80, 4, C2); s.l(2, y + 47, 34, y + 22, C1, 2); s.l(80, y + 47, 49, y + 22, C1, 2);
  if (aberto) { s.poly([[2, y], [42, y + 28], [82, y], [82, y + 4], [42, y + 32], [2, y + 4]], C1); } else { s.poly([[2, y], [82, y], [42, y + 30]], C1); s.l(2, y, 42, y + 30, C2); s.l(82, y, 42, y + 30, C2); s.e(42, y + 25, 9, 9, '#901020'); s.e(41, y + 24, 7, 7, '#d02840'); s.poly([[37, y + 28], [37, y + 20], [39, y + 20], [41, y + 24], [43, y + 20], [45, y + 20], [45, y + 28], [43, y + 28], [43, y + 24], [41, y + 27], [39, y + 24], [39, y + 28]], '#f8c830'); }
  return s.contorno(K).canvas();
}

// ---------------- PALCO ----------------
export function palco(g, W, H, t, modo = 0) {
  const pal = modo === 2 ? ['#0c0818', '#2e1e10', '#80101e', '#a01828'] : modo === 3 ? ['#241404', '#7a5208', '#a86c10', '#d09820'] : modo ? ['#300818', '#701028', '#b02030', '#f05030'] : ['#180c38', '#2c1460', '#48208c', '#7030b8'];
  g.fillStyle = pal[0]; g.fillRect(0, 0, W, H);
  const cx = W * .5, cy = H * .42;
  for (let i = 0; i < 24; i += 2) { const a = i / 24 * Math.PI * 2 + t * .05; g.fillStyle = pal[1]; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * W, cy + Math.sin(a) * W); g.lineTo(cx + Math.cos(a + .262) * W, cy + Math.sin(a + .262) * W); g.fill(); }
  for (let k = 0; k < 3; k++) { const R = 92 + k * 30; for (let i = 0; i <= 36; i++) { const a = Math.PI + i / 36 * Math.PI, x = Math.round(cx + Math.cos(a) * R * 1.55), y = Math.round(H * .8 + Math.sin(a) * R * 1.15), on = (i + k + Math.floor(t * 5)) % 3 === 0; g.fillStyle = on ? '#fff0a0' : '#a06010'; g.fillRect(x - 1, y - 1, 3, 3); if (on) { g.fillStyle = '#f8c830'; g.fillRect(x - 2, y, 5, 1); g.fillRect(x, y - 2, 1, 5); } } }
  const fy = Math.round(H * .8);
  for (let y = fy; y < H; y++) { const z = (y - fy + 3) / 18; for (let x = 0; x < W; x += 2) { const u = Math.floor((x - cx) / (22 * z) + 100), v = Math.floor(9 / z); g.fillStyle = (u + v) % 2 ? pal[3] : pal[2]; g.fillRect(x, y, 2, 1); } }
  g.fillStyle = '#f8c830'; g.fillRect(0, fy - 2, W, 2); g.fillStyle = '#a06010'; g.fillRect(0, fy, W, 1);
  for (const l of [0, 1]) for (let i = 0; i < 5; i++) { const w = 7, x = l ? W - (i + 1) * w : i * w, h = Math.round(H * .8 - i * i * 5); g.fillStyle = '#b02038'; g.fillRect(x, 0, w, h); g.fillStyle = l ? '#801028' : '#e03848'; g.fillRect(x + 1, 0, 2, h); g.fillStyle = '#801028'; g.fillRect(x + w - 2, 0, 2, h); g.fillStyle = '#f8c830'; g.fillRect(x, h - 3, w, 3); }
  for (let x = 0; x < W; x += 16) { g.fillStyle = '#b02038'; g.fillRect(x, 0, 16, 7); g.fillRect(x + 2, 7, 12, 3); g.fillRect(x + 5, 10, 6, 2); g.fillStyle = '#f8c830'; g.fillRect(x + 5, 12, 6, 1); g.fillRect(x + 2, 10, 3, 1); g.fillRect(x + 11, 10, 3, 1); }
}
