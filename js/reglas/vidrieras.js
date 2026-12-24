// Vidrieras: talleres de vidrio, cinco andamios y un rosetón de 5x5. Reglas y rival automático.
import { al, copia, ent } from './azar.js';
export const COLOR = ['Cobalto', 'Ámbar', 'Rubí', 'Esmeralda', 'Violeta'], ROTO = [1, 1, 2, 2, 2, 3, 3], TOPE = 9;
export const colorEn = (f, c) => (c - f + 5) % 5, colDe = (f, k) => (k + f) % 5, sol = p => (p.ronda - 1) % 5;
function saca(p) { let t = p.bolsa.reduce((a, b) => a + b, 0); if (!t) { p.bolsa = p.caja; p.caja = [0, 0, 0, 0, 0]; t = p.bolsa.reduce((a, b) => a + b, 0); if (!t) return null; } let r = al(p, t); for (let c = 0; c < 5; c++) { if (r < p.bolsa[c]) { p.bolsa[c]--; return c; } r -= p.bolsa[c]; } }
function llena(p) { p.tal = Array.from({ length: 5 }, () => { const l = []; for (let i = 0; i < 4; i++) { const c = saca(p); if (c != null) l.push(c); } return l.sort(); }); p.cen = [0, 0, 0, 0, 0]; p.fich = true; }
export function inicia(z, emp) {
  const p = { z, ronda: 1, bolsa: [20, 20, 20, 20, 20], caja: [0, 0, 0, 0, 0], tal: [], cen: [0, 0, 0, 0, 0], fich: true, turno: emp, sig: emp, j: [0, 1].map(() => ({ lin: Array.from({ length: 5 }, () => ({ c: null, n: 0 })), ven: Array.from({ length: 5 }, () => [0, 0, 0, 0, 0]), sue: [], pts: 0 })), ev: null, acta: null, gana: null }; llena(p); return p;
}
export const cabe = (j, l, c) => l === 5 || ((j.lin[l].c == null || j.lin[l].c === c) && j.lin[l].n <= l && !j.ven[l][colDe(l, c)]);
export function jugadas(p, s) {
  const r = [], j = p.j[s]; const mira = (o, c) => { for (let l = 0; l <= 5; l++) if (cabe(j, l, c)) r.push({ t: 'toma', o, c, l }); };
  p.tal.forEach((t, o) => { for (const c of new Set(t)) mira(o, c); }); p.cen.forEach((n, c) => { if (n) mira('c', c); }); return r;
}
export function vecinos(ven, f, c) { let hh = 1, v = 1; for (let x = c - 1; x >= 0 && ven[f][x]; x--) hh++; for (let x = c + 1; x < 5 && ven[f][x]; x++) hh++; for (let y = f - 1; y >= 0 && ven[y][c]; y--) v++; for (let y = f + 1; y < 5 && ven[y][c]; y++) v++; return (hh > 1 ? hh : 0) + (v > 1 ? v : 0) || 1; }
export function extras(j) { const f = j.ven.filter(r => r.every(Boolean)).length, c = [0, 1, 2, 3, 4].filter(x => j.ven.every(r => r[x])).length, k = [0, 1, 2, 3, 4].filter(q => j.ven.every((r, y) => r[colDe(y, q)])).length; return { f, c, k, t: f * 2 + c * 7 + k * 10 }; }
function monta(p) { // fin de ronda: del andamio al rosetón
  const acta = p.j.map(j => { const a = { p: [], rotos: 0 }; j.lin.forEach((l, f) => { if (l.n <= f) return; const c = colDe(f, l.c); j.ven[f][c] = 1; let g = vecinos(j.ven, f, c); const so = c === sol(p); if (so) g += 2; a.p.push([f, c, g, so ? 1 : 0]); j.pts += g; p.caja[l.c] += f; j.lin[f] = { c: null, n: 0 }; });
    j.sue.slice(0, 7).forEach((x, i) => { a.rotos += ROTO[i]; }); j.sue.forEach(x => { if (x >= 0) p.caja[x]++; }); j.pts = Math.max(0, j.pts - a.rotos); j.sue = []; return a; });
  p.acta = { r: p.ronda, j: acta };
  if (p.j.some(j => j.ven.some(r => r.every(Boolean))) || p.ronda >= TOPE) { p.ext = p.j.map(extras); p.j.forEach((j, i) => { j.pts += p.ext[i].t; }); const d = p.j[0].pts - p.j[1].pts || p.ext[0].f - p.ext[1].f; p.gana = d > 0 ? 0 : d < 0 ? 1 : -1; return; }
  p.ronda++; p.turno = p.sig; llena(p); if (p.tal.every(t => !t.length)) { p.gana = p.j[0].pts > p.j[1].pts ? 0 : p.j[1].pts > p.j[0].pts ? 1 : -1; }
}
export function aplica(p, a, s) {
  if (p.gana != null || s !== p.turno || a.t !== 'toma' || !ent(a.c, 0, 4) || !ent(a.l, 0, 5)) return false; const j = p.j[s]; let n = 0;
  if (a.o === 'c') { n = p.cen[a.c]; if (!n || !cabe(j, a.l, a.c)) return false; p.cen[a.c] = 0; if (p.fich) { p.fich = false; p.sig = s; j.sue.push(-1); } }
  else { if (!ent(a.o, 0, 4)) return false; n = p.tal[a.o].filter(c => c === a.c).length; if (!n || !cabe(j, a.l, a.c)) return false; for (const c of p.tal[a.o]) if (c !== a.c) p.cen[c]++; p.tal[a.o] = []; }
  const ev = { s, o: a.o, c: a.c, n, l: a.l }; if (a.l < 5) { const l = j.lin[a.l], m = Math.min(n, a.l + 1 - l.n); l.c = a.c; l.n += m; n -= m; } ev.roto = n; for (let i = 0; i < n; i++) j.sue.push(a.c); p.ev = ev; p.acta = null;
  if (p.tal.every(t => !t.length) && p.cen.every(x => !x)) monta(p); else p.turno = 1 - s; return true;
}
// ---- rival automático
function valora(p, s) {
  const j = p.j[s], ven = j.ven.map(r => r.slice()); let v = j.pts;
  j.lin.forEach((l, f) => { if (!l.n) return; const c = colDe(f, l.c); if (l.n > f) { ven[f][c] = 1; v += vecinos(ven, f, c) + (c === sol(p) ? 2 : 0); } else { const q = l.n / (f + 1); ven[f][c] = 1; v += q * q * (vecinos(ven, f, c)) * .75 - (f + 1 - l.n) * .12; ven[f][c] = 0; } });
  j.sue.slice(0, 7).forEach((x, i) => { v -= ROTO[i]; }); if (j.sue.includes(-1)) v += 1.2;
  for (let c = 0; c < 5; c++) { const n = ven.filter(r => r[c]).length; v += [0, .15, .5, 1.3, 3, 7][n]; } for (let k = 0; k < 5; k++) { const n = ven.filter((r, y) => r[colDe(y, k)]).length; v += [0, .2, .6, 1.6, 4, 10][n]; }
  for (let f = 0; f < 5; f++) { const n = ven[f].filter(Boolean).length; v += [0, .05, .15, .3, .5, 2][n]; } return v;
}
export function bot(p, s, nivel, rnd = Math.random) {
  const l = jugadas(p, s); let mj = null, mv = -1e9; const ruido = [3.2, .6, .05][nivel];
  for (const a of l) { const q = copia(p); q.sim = 1; const r = q.ronda; aplica(q, a, s); let v = valora(q, s) - .7 * valora(q, 1 - s);
    if (nivel === 2 && q.gana == null && q.ronda === r) { let pe = 1e9; for (const b of jugadas(q, 1 - s)) { const w = copia(q); aplica(w, b, 1 - s); const x = valora(w, s) - .7 * valora(w, 1 - s); if (x < pe) pe = x; } v = .45 * v + .55 * pe; }
    v += rnd() * ruido; if (v > mv) { mv = v; mj = a; } }
  return mj;
}
