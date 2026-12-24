// Torres de Marfil: mover, construir, trepar al tercer piso; ocho escuelas con poder. Reglas y rival automático.
import { al, baraja, copia, ent } from './azar.js';
export const ESCUELA = [
  ['Viento', 'Puede moverse a la casilla de un mago rival: cambian de sitio.'], ['Marea', 'Puede empujar a un mago rival vecino una casilla en línea recta y ocupar su sitio.'], ['Relámpago', 'Puede dar un segundo paso, sin volver a la casilla de salida.'], ['Piedra', 'Puede añadir una segunda planta en la misma casilla, pero no un tejado.'],
  ['Raíz', 'Puede construir bajo sus propios pies y subir con la planta. Así no se gana.'], ['Cúpula', 'Puede poner un tejado a cualquier altura.'], ['Escarcha', 'Si sube de piso, el rival no puede subir en su turno siguiente.'], ['Abismo', 'También gana si baja dos pisos de golpe.']];
export const VEC = Array.from({ length: 25 }, (_, i) => { const x = i % 5, y = Math.floor(i / 5), r = []; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if ((a || b) && x + a >= 0 && x + a < 5 && y + b >= 0 && y + b < 5) r.push(i + a + b * 5); return r; });
const VS = VEC.map(v => new Set(v)), tras = (a, b) => { const x = (b % 5) * 2 - (a % 5), y = Math.floor(b / 5) * 2 - Math.floor(a / 5); return x >= 0 && x < 5 && y >= 0 && y < 5 ? y * 5 + x : -1; };
export function inicia(z, emp) { const p = { z, h: Array(25).fill(0), t: Array(25).fill(0), m: [[], []], esc: [null, null], ofe: [], fase: 'escuela', emp, turno: 1 - emp, hielo: null, ev: null, gana: null }; p.ofe = baraja(p, [0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 4).sort(); return p; }
export const quien = (p, c) => (p.m[0].includes(c) ? 0 : p.m[1].includes(c) ? 1 : null);
export function pasos(p, s, d) { // destinos de un paso desde d
  const sube = p.hielo === s ? 0 : 1, e = p.esc[s], r = []; for (const c of VEC[d]) { if (p.t[c] || p.h[c] > p.h[d] + sube) continue; const q = quien(p, c); if (q == null) r.push(c); else if (q !== s) { if (e === 0) r.push(c); else if (e === 1) { const z = tras(d, c); if (z >= 0 && !p.t[z] && quien(p, z) == null) r.push(c); } } } return r;
}
function anda(p, s, i, c) { const d = p.m[s][i], q = quien(p, c); if (q != null) { const j = p.m[q].indexOf(c); p.m[q][j] = p.esc[s] === 0 ? d : tras(d, c); } p.m[s][i] = c; return p.h[c] - p.h[d]; }
const ganaPaso = (p, s, d, c) => (p.h[c] === 3 && p.h[d] < 3) || (p.esc[s] === 7 && p.h[d] - p.h[c] >= 2);
export function obras(p, s, i) { // [casilla, extra]
  const d = p.m[s][i], e = p.esc[s], r = []; for (const c of VEC[d]) { if (p.t[c] || quien(p, c) != null) continue; r.push([c, 0]); if (e === 3 && p.h[c] <= 1) r.push([c, 1]); if (e === 5 && p.h[c] < 3) r.push([c, 1]); } if (e === 4 && p.h[d] < 3) r.push([d, 0]); return r;
}
export function caminos(p, s, i) { const d = p.m[s][i], r = pasos(p, s, d).map(c => [c]); if (p.esc[s] === 2) for (const [c] of r.slice()) { if (p.h[c] === 3) continue; const q = { ...p, m: p.m.map(x => x.slice()) }; q.m[s][i] = c; for (const c2 of pasos(q, s, c)) if (c2 !== d) r.push([c, c2]); } return r; }
export function jugadas(p, s) {
  const r = []; for (const i of [0, 1]) { const d0 = p.m[s][i]; for (const cam of caminos(p, s, i)) { const m0 = p.m; p.m = [m0[0].slice(), m0[1].slice()]; let g = false, d = d0; for (const c of cam) { if (ganaPaso(p, s, d, c)) g = true; anda(p, s, i, c); d = c; } if (g) r.push({ t: 'juega', i, a: cam }); else for (const [c, x] of obras(p, s, i)) r.push({ t: 'juega', i, a: cam, c, x }); p.m = m0; } } return r;
}
function construye(p, c, x, e) { if (e === 5 && x) p.t[c] = 1; else { for (let k = 0; k <= (x ? 1 : 0); k++) if (p.h[c] >= 3) p.t[c] = 1; else p.h[c]++; } }
function ejecuta(p, a, s) { let sube = false, g = false, d = p.m[s][a.i]; for (const c of a.a) { if (ganaPaso(p, s, d, c)) g = true; if (anda(p, s, a.i, c) > 0) sube = true; d = c; } if (g) return true; construye(p, a.c, a.x, p.esc[s]); p.hielo = p.esc[s] === 6 && sube ? 1 - s : null; return false; }
export function aplica(p, a, s) {
  if (p.gana != null || s !== p.turno) return false;
  if (p.fase === 'escuela') { if (a.t !== 'escuela' || !p.ofe.includes(a.e) || p.esc.includes(a.e)) return false; p.esc[s] = a.e; p.turno = p.emp; if (p.esc[0] != null && p.esc[1] != null) p.fase = 'coloca'; return true; }
  if (p.fase === 'coloca') { if (a.t !== 'coloca' || !ent(a.c, 0, 24) || quien(p, a.c) != null) return false; p.m[s].push(a.c); if (p.m[s].length === 2) { p.turno = 1 - s; if (p.m[1 - s].length === 2) p.fase = 'juega'; } return true; }
  if (a.t !== 'juega' || !Array.isArray(a.a)) return false; const l = jugadas(p, s), x = l.find(b => b.i === a.i && b.a.join() === a.a.join() && b.c === a.c && !b.x === !a.x); if (!x) return false; const de = p.m[s][a.i];
  if (ejecuta(p, x, s)) { p.gana = s; p.ev = { s, de, a: x.a, por: p.h[x.a[x.a.length - 1]] === 3 ? 'cima' : 'abismo' }; return true; }
  p.ev = { s, de, a: x.a, c: x.c }; p.turno = 1 - s; if (!jugadas(p, 1 - s).length) { p.gana = s; p.ev.por = 'atasco'; } return true;
}
// ---- rival automático
const ALT = [0, 3, 8, 0], CEN = VEC.map(v => v.length);
function valora(p, s) {
  let v = 0; for (const x of [0, 1]) { const g = x === s ? 1 : -1; for (const c of p.m[x]) { v += g * (ALT[p.h[c]] + CEN[c] * .18); for (const n of VEC[c]) { if (p.t[n]) { v -= g * .25; continue; } const dh = p.h[n] - p.h[c]; if (dh <= 1) v += g * (p.h[n] === 3 ? 6 : p.h[n] === 2 ? 1.3 : p.h[n] === 1 ? .5 : .1); else v -= g * .2; } } } return v;
}
export function bot(p, s, nivel, rnd = Math.random, ms = [60, 220, 800][nivel]) {
  if (p.fase === 'escuela') { const o = p.ofe.filter(e => !p.esc.includes(e)); return { t: 'escuela', e: o[Math.floor(rnd() * o.length)] }; }
  if (p.fase === 'coloca') { const o = [12, 11, 13, 7, 17, 6, 8, 16, 18].filter(c => quien(p, c) == null); return { t: 'coloca', c: o[Math.floor(rnd() * Math.min(4, o.length))] }; }
  const q = copia(p), fin = Date.now() + ms, prof = [1, 2, 8][nivel], ruido = [5, .8, .15][nivel]; let corta = false;
  const prueba = (a, x, f) => { const h = q.h.slice(), t = q.t.slice(), m = [q.m[0].slice(), q.m[1].slice()], hi = q.hielo; const g = ejecuta(q, a, x), r = f(g); q.h = h; q.t = t; q.m = m; q.hielo = hi; return r; };
  const orden = (l, x) => l.map(a => { const c = a.a[a.a.length - 1]; return [(a.c == null ? 99 : 0) + (q.h[c] - q.h[q.m[x][a.i]]) * 3 + q.h[c] + (a.c != null && q.h[a.c] === 3 ? 2 : 0), a]; }).sort((u, w) => w[0] - u[0]).map(u => u[1]);
  const baja = (x, d, alfa, beta) => { if (d <= 0) return valora(q, x); if (Date.now() > fin) { corta = true; return 0; } const l = jugadas(q, x); if (!l.length) return -900 - d; let mj = -1e9; for (const a of orden(l, x)) { const v = prueba(a, x, g => (g ? 1000 + d : -baja(1 - x, d - 1, -beta, -alfa))); if (v > mj) mj = v; if (v > alfa) alfa = v; if (alfa >= beta || corta) break; } return mj; };
  let raiz = orden(jugadas(q, s), s), mejor = raiz[0]; for (let d = 1; d <= prof; d++) { let alfa = -1e9; const nu = []; for (const a of raiz) { const v = prueba(a, s, g => (g ? 1000 + d : -baja(1 - s, d - 1, -1e9, -alfa + ruido + .01))) + rnd() * ruido; if (corta) break; nu.push([v, a]); if (v > alfa) alfa = v; } if (corta) { if (nu.length && nu[0][0] > -500 && d > 2) { /* la primera ya era la mejor de la vuelta anterior */ nu.sort((a, b) => b[0] - a[0]); mejor = nu[0][1]; } break; } nu.sort((a, b) => b[0] - a[0]); mejor = nu[0][1]; raiz = nu.map(x => x[1]); if (nu[0][0] > 900) break; } return mejor;
}
