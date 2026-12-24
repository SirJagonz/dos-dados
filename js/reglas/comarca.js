// La Comarca: losetas de villa, camino, campo y ermita; cada uno elige entre dos losetas a la vista. Reglas y rival automático.
import { baraja, copia, ent } from './azar.js';
// lados 0 N, 1 E, 2 S, 3 O. seg: [clase, lados, escudo]; clase C villa, R camino, E ermita
export const LOS = [
  { n: 2, s: [['E', []]] }, { n: 2, s: [['E', []], ['R', [2]]] }, { n: 1, s: [['C', [0, 1, 2, 3], 1]] }, { n: 2, s: [['C', [0, 1, 3], 1]] }, { n: 2, s: [['C', [0, 1, 3]], ['R', [2]]] },
  { n: 2, s: [['C', [0, 3], 1]] }, { n: 3, s: [['C', [0, 3]], ['R', [1, 2]]] }, { n: 2, s: [['C', [1, 3]]] }, { n: 1, s: [['C', [0]], ['C', [1]]] }, { n: 1, s: [['C', [0]], ['C', [2]]] },
  { n: 3, s: [['C', [0]]] }, { n: 3, s: [['C', [0]], ['R', [1, 3]]] }, { n: 2, s: [['C', [0]], ['R', [1, 2]]] }, { n: 2, s: [['C', [0]], ['R', [3, 2]]] }, { n: 2, s: [['C', [0]], ['R', [1]], ['R', [2]], ['R', [3]]] },
  { n: 2, s: [['R', [0, 2]]] }, { n: 3, s: [['R', [2, 3]]] }, { n: 1, s: [['R', [1]], ['R', [2]], ['R', [3]]] }];
export const INICIAL = 11, ANCHO = 7, ALTO = 8, PEONES = 6, D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const lados = LOS.map(l => { const e = ['F', 'F', 'F', 'F']; l.s.forEach(([k, q]) => q.forEach(x => { e[x] = k; })); return e; });
export const lado = (t, g, d) => lados[t][(d - g + 4) % 4]; export const gira = (q, g) => q.map(x => (x + g) % 4);
const K = (x, y) => x + ',' + y;
export function inicia(z, emp) {
  const p = { z, mazo: [], map: { '0,0': { t: INICIAL, g: 0, p: null } }, caj: [0, 0, 0, 0], ofe: [], pe: [PEONES, PEONES], pts: emp ? [3, 0] : [0, 3], turno: emp, ev: null, gana: null };
  LOS.forEach((l, i) => { for (let k = 0; k < l.n; k++) p.mazo.push(i); }); baraja(p, p.mazo); p.ofe = [p.mazo.pop(), p.mazo.pop()]; return p;
}
export function encaja(p, t, g, x, y) {
  if (p.map[K(x, y)]) return false; const [x0, y0, x1, y1] = p.caj; if (Math.max(x1, x) - Math.min(x0, x) >= ANCHO || Math.max(y1, y) - Math.min(y0, y) >= ALTO) return false; let v = 0;
  for (let d = 0; d < 4; d++) { const o = p.map[K(x + D[d][0], y + D[d][1])]; if (!o) continue; v++; if (lado(o.t, o.g, (d + 2) % 4) !== lado(t, g, d)) return false; } return v > 0;
}
export function huecos(p, t) { // [x, y, giros válidos]
  const r = new Map(); for (const k of Object.keys(p.map)) { const [a, b] = k.split(',').map(Number); for (const [dx, dy] of D) { const q = K(a + dx, b + dy); if (r.has(q) || p.map[q]) continue; const g = [0, 1, 2, 3].filter(z => encaja(p, t, z, a + dx, b + dy)); r.set(q, [a + dx, b + dy, g]); } } return [...r.values()].filter(x => x[2].length);
}
// recorre un rasgo desde el segmento i de la loseta (x,y)
export function rasgo(p, x, y, i) {
  const t0 = p.map[K(x, y)], k = LOS[t0.t].s[i][0];
  if (k === 'E') { let v = 1; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if ((a || b) && p.map[K(x + a, y + b)]) v++; const c = [0, 0]; if (t0.p && t0.p[1] === i) c[t0.p[0]]++; return { k, n: v, esc: 0, ab: 9 - v, pe: c, segs: [[x, y, i]] }; }
  const vis = new Set([K(x, y) + ':' + i]), cola = [[x, y, i]], los = new Set(), pe = [0, 0]; let ab = 0, esc = 0; const abre = [];
  for (let c = 0; c < cola.length; c++) {
    const [a, b, j] = cola[c], o = p.map[K(a, b)], sg = LOS[o.t].s[j]; los.add(K(a, b)); if (sg[2]) esc++; if (o.p && o.p[1] === j) pe[o.p[0]]++;
    for (const l of gira(sg[1], o.g)) { const na = a + D[l][0], nb = b + D[l][1], v = p.map[K(na, nb)]; if (!v) { ab++; abre.push(K(na, nb)); continue; } const m = LOS[v.t].s.findIndex(s2 => s2[0] === k && gira(s2[1], v.g).includes((l + 2) % 4)), q = K(na, nb) + ':' + m; if (!vis.has(q)) { vis.add(q); cola.push([na, nb, m]); } }
  }
  return { k, n: los.size, esc, ab, abre, pe, segs: cola };
}
export const valor = (r, fin) => (r.k === 'E' ? r.n : r.k === 'R' ? r.n : (fin ? 1 : 2) * (r.n + r.esc));
const duenos = r => (r.pe[0] === r.pe[1] ? (r.pe[0] ? [0, 1] : []) : r.pe[0] > r.pe[1] ? [0] : [1]);
function recoge(p, r, pts, ev) { for (const s of duenos(r)) { p.pts[s] += pts; } if (r.pe[0] + r.pe[1]) ev.push({ k: r.k, pts, q: duenos(r), segs: r.segs.map(x => [x[0], x[1]]) }); r.segs.forEach(([x, y, i]) => { const o = p.map[K(x, y)]; if (o.p && o.p[1] === i) { p.pe[o.p[0]]++; o.p = null; } }); }
const algunaCabe = p => p.ofe.some(t => huecos(p, t).length);
export function repone(p) { let n = 0; while (p.ofe.length < 2 && p.mazo.length) p.ofe.push(p.mazo.pop()); while (p.ofe.length && !algunaCabe(p) && n++ < 40) { p.ofe = []; while (p.ofe.length < 2 && p.mazo.length) p.ofe.push(p.mazo.pop()); } }
export function libres(p, x, y) { const o = p.map[K(x, y)]; return LOS[o.t].s.map((_, i) => i).filter(i => { const r = rasgo(p, x, y, i); return !r.pe[0] && !r.pe[1]; }); }
export function pon(p, a) { p.map[K(a.x, a.y)] = { t: p.ofe[a.i], g: a.g, p: null }; const c = p.caj; p.caj = [Math.min(c[0], a.x), Math.min(c[1], a.y), Math.max(c[2], a.x), Math.max(c[3], a.y)]; }
export function aplica(p, a, s) {
  if (p.gana != null || s !== p.turno || a.t !== 'pon' || !ent(a.i, 0, p.ofe.length - 1) || !ent(a.g, 0, 3) || !ent(a.x, -9, 9) || !ent(a.y, -9, 9) || !encaja(p, p.ofe[a.i], a.g, a.x, a.y)) return false;
  const t = p.ofe[a.i], caj = p.caj; pon(p, a); if (a.p != null) { if (!p.pe[s] || !ent(a.p, 0, LOS[t].s.length - 1) || !libres(p, a.x, a.y).includes(a.p)) { delete p.map[K(a.x, a.y)]; p.caj = caj; return false; } p.map[K(a.x, a.y)].p = [s, a.p]; p.pe[s]--; }
  p.ofe.splice(a.i, 1); const ev = [], ya = new Set();
  LOS[t].s.forEach((sg, i) => { if (sg[0] === 'E') return; const r = rasgo(p, a.x, a.y, i), id = r.segs.map(q => q.join()).sort()[0]; if (ya.has(id) || r.ab) return; ya.add(id); recoge(p, r, valor(r, false), ev); });
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const o = p.map[K(a.x + dx, a.y + dy)]; if (o && o.p && LOS[o.t].s[o.p[1]][0] === 'E') { const r = rasgo(p, a.x + dx, a.y + dy, o.p[1]); if (!r.ab) recoge(p, r, 9, ev); } }
  p.ev = { s, x: a.x, y: a.y, cob: ev }; repone(p); p.turno = 1 - s; if (!p.ofe.length) final(p); return true;
}
function final(p) { const ev = []; p.fin = [0, 0]; const an = p.pts.slice(); for (const k of Object.keys(p.map)) { const o = p.map[k]; if (!o.p) continue; const [x, y] = k.split(',').map(Number), r = rasgo(p, x, y, o.p[1]); recoge(p, r, valor(r, true), ev); } p.fin = p.pts.map((v, i) => v - an[i]); p.gana = p.pts[0] > p.pts[1] ? 0 : p.pts[1] > p.pts[0] ? 1 : -1; }
// ---- rival automático
function valora(p, s) { // expectativa con lo que hay sobre el mapa
  const q = Math.min(1, p.mazo.length / 18); let v = p.pts[s] - p.pts[1 - s]; const ya = new Set();
  for (const k of Object.keys(p.map)) { const o = p.map[k]; if (!o.p) continue; const [x, y] = k.split(',').map(Number), r = rasgo(p, x, y, o.p[1]); const id = r.k + r.segs.map(z => z.join()).sort()[0]; if (ya.has(id)) continue; ya.add(id);
    const fin = valor(r, true), lleno = valor(r, false); let pr; if (r.k === 'E') { pr = 0; v += (duenos(r).includes(s) ? 1 : -1) * (r.n + (9 - r.n) * .55 * q); continue; }
    const hue = new Set(r.abre).size; pr = q * [1, .72, .45, .25, .12][Math.min(4, hue)]; const e = fin * (1 - pr) + (lleno + (r.k === 'C' ? 1.5 : .7)) * pr, d = duenos(r); if (d.length === 1) v += d[0] === s ? e : -e; else v += 0; }
  const w = n => [0, 1.6, 2.7, 3.5, 4.1, 4.5, 4.7][n]; return v + (w(p.pe[s]) - w(p.pe[1 - s])) * q * 1.6;
}
export function opciones(p, s) { const r = []; p.ofe.forEach((t, i) => { if (i && t === p.ofe[0]) return; for (const [x, y, gs] of huecos(p, t)) for (const g of gs) { r.push({ t: 'pon', i, g, x, y }); if (p.pe[s]) { const c = p.caj; pon(p, { i, g, x, y }); const l = libres(p, x, y); delete p.map[K(x, y)]; p.caj = c; for (const q of l) r.push({ t: 'pon', i, g, x, y, p: q }); } } }); return r; }
export function bot(p, s, nivel, rnd = Math.random) {
  const ruido = [4.5, 1, .05][nivel]; let l = opciones(p, s).map(a => { const q = copia(p); aplica(q, a, s); return [valora(q, s) + rnd() * ruido, a, q]; }).sort((a, b) => b[0] - a[0]);
  if (nivel === 2) { l = l.slice(0, 7).map(([v, a, q]) => { if (q.gana != null) return [v, a]; let pe = 1e9; for (const b of opciones(q, 1 - s).filter((_, i) => i % 2 === 0 || q.mazo.length < 12)) { const w = copia(q); aplica(w, b, 1 - s); const x = valora(w, s); if (x < pe) pe = x; } return [.4 * v + .6 * pe, a]; }).sort((a, b) => b[0] - a[0]); }
  return l[0][1];
}
