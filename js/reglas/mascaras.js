// Máscaras: siete puentes de Venecia, tres cartas por lado. Reglas y rival automático.
import { al, baraja, barajaCon, ent } from './azar.js';
export const N = 7, COMODIN = 54, FAM = ['Leones', 'Góndolas', 'Gatos', 'Lunas', 'Rosas', 'Llaves'], TIPO = ['Suma', 'Escalera', 'Familia', 'Trío', 'Gran escalera'];
export const fam = c => Math.floor(c / 9), val = c => (c % 9) + 1;

export function inicia(z, emp) {
  const p = { z, mazo: Array.from({ length: 54 }, (_, i) => i), mano: [[], []], pu: Array.from({ length: N }, () => ({ c: [[], []], d: null, pri: null })), mas: [{ a: 1, m: 1, c: 1 }, { a: 1, m: 1, c: 1 }], can: [], turno: emp, ev: null, pasa: 0, gana: null, por: null };
  baraja(p, p.mazo); for (let i = 0; i < 6; i++) for (const s of [0, 1]) p.mano[s].push(p.mazo.pop()); p.mano.forEach(m => m.sort((a, b) => a - b)); return p;
}
function fuerza3(a, b, c) { // tipo*100 + suma
  const fa = Math.floor(a / 9), va = a % 9, fb = Math.floor(b / 9), vb = b % 9, fc = Math.floor(c / 9), vc = c % 9, f = fa === fb && fb === fc, su = va + vb + vc + 3;
  const mx = va > vb ? (va > vc ? va : vc) : (vb > vc ? vb : vc), mn = va < vb ? (va < vc ? va : vc) : (vb < vc ? vb : vc), r = mx - mn === 2 && va !== vb && vb !== vc && va !== vc;
  return (f && r ? 400 : va === vb && vb === vc ? 300 : f ? 200 : r ? 100 : 0) + su;
}
export function fuerza(l) {
  const w = l.indexOf(COMODIN); if (w < 0) return fuerza3(l[0], l[1], l[2]);
  const [a, b] = l.filter((_, i) => i !== w); let m = 0; for (let x = 0; x < 54; x++) { const f = fuerza3(a, b, x); if (f > m) m = f; } return m;
}
export const tipoDe = l => TIPO[Math.floor(fuerza(l) / 100)];
// lo mejor que puede llegar a ser un lado incompleto con las cartas «lib»
export function mejor(l, lib) {
  const k = 3 - l.length; if (!k) return fuerza(l); let m = 0; const n = lib.length;
  if (k === 1) { for (let i = 0; i < n; i++) { const f = fuerza([...l, lib[i]]); if (f > m) m = f; } return m; }
  if (k === 2) { const a = l[0]; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const f = a < 54 && lib[i] < 54 && lib[j] < 54 ? fuerza3(a, lib[i], lib[j]) : fuerza([a, lib[i], lib[j]]); if (f > m) m = f; } return m; }
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let q = j + 1; q < n; q++) { const f = lib[q] < 54 ? fuerza3(lib[i], lib[j], lib[q]) : fuerza([lib[i], lib[j], lib[q]]); if (f > m) m = f; } return m;
}
const vistas = p => new Set([...p.pu.flatMap(u => u.c.flat()), ...p.can]);
const ocultas = p => { const v = vistas(p); return Array.from({ length: 54 }, (_, i) => i).filter(c => !v.has(c)); };
export const abierto = (p, b, s) => p.pu[b].d == null && p.pu[b].c[s].length < 3;
export const puedeJugar = (p, s) => p.mano[s].length > 0 && p.pu.some((_, b) => abierto(p, b, s));

function resuelve(p) {
  const oc = ocultas(p); const nuevos = [];
  p.pu.forEach((u, b) => {
    if (u.d != null) return; const [x, y] = u.c;
    if (x.length === 3 && y.length === 3) { const a = fuerza(x), c = fuerza(y); u.d = a > c ? 0 : c > a ? 1 : u.pri; nuevos.push(b); }
    else for (const s of [0, 1]) if (u.c[s].length === 3) { const o = 1 - s, lib = p.mas[o].a ? [...oc, COMODIN] : oc; if (mejor(u.c[o], lib) <= fuerza(u.c[s])) { u.d = s; nuevos.push(b); } }
  });
  const d = p.pu.map(u => u.d);
  for (const s of [0, 1]) {
    if (d.filter(x => x === s).length >= 4) { p.gana = s; p.por = 'cuatro'; }
    for (let b = 0; b + 2 < N; b++) if (d[b] === s && d[b + 1] === s && d[b + 2] === s) { p.gana = s; p.por = 'tres'; }
  }
  return nuevos;
}
function cierra(p) { // nadie puede jugar más
  p.pu.forEach(u => { if (u.d == null) { const [a, b] = u.c; u.d = a.length === 3 && b.length < 3 ? 0 : b.length === 3 && a.length < 3 ? 1 : a.length > b.length ? 0 : b.length > a.length ? 1 : u.pri ?? 0; } });
  const n = p.pu.filter(u => u.d === 0).length; p.gana = n >= 4 ? 0 : 1; p.por = 'cuatro';
}
export function aplica(p, a, s) {
  if (p.gana != null || s !== p.turno) return false; const ev = { s, t: a.t };
  if (a.t === 'pasa') { if (puedeJugar(p, s)) return false; p.pasa++; ev.res = []; p.ev = ev; p.turno = 1 - s; if (p.pasa >= 2) cierra(p); return true; }
  if (!ent(a.b, 0, N - 1)) return false; const u = p.pu[a.b];
  if (a.t === 'pon') {
    const i = p.mano[s].indexOf(a.c); if (i < 0 || !abierto(p, a.b, s)) return false; p.mano[s].splice(i, 1); u.c[s].push(a.c); if (u.c[s].length === 3 && u.pri == null) u.pri = s;
    if (p.mazo.length) { p.mano[s].push(p.mazo.pop()); p.mano[s].sort((x, y) => x - y); } Object.assign(ev, { b: a.b, c: a.c });
  } else if (a.t === 'arle') { if (!p.mas[s].a || !abierto(p, a.b, s)) return false; p.mas[s].a = 0; u.c[s].push(COMODIN); if (u.c[s].length === 3 && u.pri == null) u.pri = s; ev.b = a.b; }
  else if (a.t === 'medico') { const l = u.c[1 - s]; if (!p.mas[s].m || u.d != null || !ent(a.i, 0, l.length - 1)) return false; p.mas[s].m = 0; const c = l.splice(a.i, 1)[0]; if (c !== COMODIN) p.can.push(c); if (u.pri === 1 - s) u.pri = u.c[s].length === 3 ? s : null; Object.assign(ev, { b: a.b, c }); }
  else if (a.t === 'colom') { const l = u.c[s]; if (!p.mas[s].c || u.d != null || !ent(a.i, 0, l.length - 1) || !ent(a.a, 0, N - 1) || a.a === a.b || !abierto(p, a.a, s)) return false; p.mas[s].c = 0; const c = l.splice(a.i, 1)[0]; if (u.pri === s) u.pri = u.c[1 - s].length === 3 ? 1 - s : null; const v = p.pu[a.a]; v.c[s].push(c); if (v.c[s].length === 3 && v.pri == null) v.pri = s; Object.assign(ev, { b: a.b, a: a.a, c }); }
  else return false;
  p.pasa = 0; ev.res = resuelve(p); p.ev = ev; p.turno = 1 - s; if (p.gana == null && p.pu.every(x => x.d != null)) cierra(p); return true;
}

// ---- rival automático: estima la probabilidad de ganar cada puente con muestras de lo que no ve
function ganarPartida(pr) { // probabilidad de cuatro puentes o tres seguidos, con puentes independientes
  let t = 0; for (let m = 0; m < 128; m++) { let q = 1, n = 0, seg = 0, ok = false; for (let b = 0; b < 7; b++) { if (m >> b & 1) { q *= pr[b]; n++; if (++seg === 3) ok = true; } else { q *= 1 - pr[b]; seg = 0; } if (!q) break; } if (ok || n >= 4) t += q; } return t;
}
export function bot(p, s, nivel, rnd = Math.random) {
  if (!puedeJugar(p, s)) return { t: 'pasa' };
  const o = 1 - s, mano = p.mano[s], v = vistas(p), lib = Array.from({ length: 54 }, (_, i) => i).filter(c => !v.has(c) && !mano.includes(c)), M = [10, 22, 44][nivel];
  const mu = Array.from({ length: M }, () => { const l = barajaCon(rnd, lib.slice()); return { mia: l.slice(0, 3), suya: l.slice(3, 9) }; });
  const probs = (b, mi, su, extra) => { // extra: cartas de la mano que me quedan
    const u = p.pu[b]; if (u.d != null) return u.d === s ? 1 : 0; let g = 0; const fm = mi.length === 3 ? fuerza(mi) : null, fs = su.length === 3 ? fuerza(su) : null;
    for (const q of mu) { const a = fm ?? mejor(mi, [...extra, ...q.mia].slice(0, 7)), c = fs ?? mejor(su, q.suya); g += a > c ? 1 : a === c ? (mi.length === 3 && su.length < 3 ? 1 : .5) : 0; } return g / M;
  };
  const base = p.pu.map((u, b) => probs(b, u.c[s], u.c[o], mano)), ops = [], ruido = [.22, .05, 0][nivel];
  const mira = (act, cambios, coste = 0) => { const pr = base.slice(); for (const [b, x] of cambios) pr[b] = x; ops.push([ganarPartida(pr) - coste + rnd() * ruido, act]); };
  for (const c of mano) { const queda = mano.filter(x => x !== c); for (let b = 0; b < N; b++) if (abierto(p, b, s)) mira({ t: 'pon', c, b }, [[b, probs(b, [...p.pu[b].c[s], c], p.pu[b].c[o], queda)]], p.pu[b].c[s].length === 0 ? .004 : 0); }
  if (nivel > 0) {
    const caro = .10 - .012 * Math.max(0, 14 - p.mazo.length);
    if (p.mas[s].a) for (let b = 0; b < N; b++) if (abierto(p, b, s) && p.pu[b].c[s].length === 2) mira({ t: 'arle', b }, [[b, probs(b, [...p.pu[b].c[s], COMODIN], p.pu[b].c[o], mano)]], caro);
    if (p.mas[s].m) p.pu.forEach((u, b) => { if (u.d == null) u.c[o].forEach((c, i) => mira({ t: 'medico', b, i }, [[b, probs(b, u.c[s], u.c[o].filter((_, k) => k !== i), mano)]], caro)); });
    if (p.mas[s].c) p.pu.forEach((u, b) => { if (u.d == null) u.c[s].forEach((c, i) => { const q = probs(b, u.c[s].filter((_, k) => k !== i), u.c[o], mano); for (let a2 = 0; a2 < N; a2++) if (a2 !== b && abierto(p, a2, s) && p.pu[a2].c[s].length === 2) mira({ t: 'colom', b, i, a: a2 }, [[b, q], [a2, probs(a2, [...p.pu[a2].c[s], c], p.pu[a2].c[o], mano)]], caro); }); });
  }
  ops.sort((x, y) => y[0] - x[0]); return ops[0][1];
}
