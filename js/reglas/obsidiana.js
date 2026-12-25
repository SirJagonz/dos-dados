// 41 · Obsidiana: tres eras, una pirámide de cartas y tres maneras de ganar. Reglas y rival automático.
import { baraja, barajaCon, ent } from './azar.js';
export const RES = ['Madera', 'Piedra', 'Obsidiana', 'Jade', 'Plumas'], TIPO = ['Materia', 'Taller', 'Templo', 'Saber', 'Mercado', 'Guerra', 'Linaje'], SIGNO = ['Sol', 'Luna', 'Lucero', 'Maíz', 'Caracola', 'Flor'];
const L = 'MPOJL', co = t => { const r = [0, 0, 0, 0, 0]; for (const c of t || '') r[L.indexOf(c)]++; return r; };
// n nombre, t tipo, c cacao, r materias, e efectos, da/de cadena, i estampa
const C = (n, t, c, r, e, x = {}) => ({ n, t, c, r: co(r), e, ...x });
export const CARTA = [
  C('Tala', 0, 0, '', { m: co('M') }, { i: 'bosque' }), C('Claro del bosque', 0, 1, '', { m: co('M') }, { i: 'bosque' }), C('Cantera', 0, 0, '', { m: co('P') }, { i: 'cantera' }), C('Losas', 0, 1, '', { m: co('P') }, { i: 'cantera' }), C('Veta negra', 0, 0, '', { m: co('O') }, { i: 'volcan' }), C('Ladera del volcán', 0, 1, '', { m: co('O') }, { i: 'volcan' }), C('Taller de jade', 1, 1, '', { m: co('J') }, { i: 'jade' }), C('Plumajeros', 1, 1, '', { m: co('L') }, { i: 'plumas' }),
  C('Embarcadero', 4, 3, '', { fijo: [0] }, { i: 'canoas' }), C('Rampas', 4, 3, '', { fijo: [1] }, { i: 'rampa' }), C('Porteadores', 4, 3, '', { fijo: [2] }, { i: 'porteador' }), C('Puesto de cacao', 4, 0, '', { din: 4 }, { da: 'a', i: 'cacao' }),
  C('Atalaya', 5, 0, '', { g: 1 }, { i: 'atalaya' }), C('Casa de lanzas', 5, 0, 'O', { g: 1 }, { da: 'b', i: 'lanzas' }), C('Empalizada', 5, 0, 'M', { g: 1 }, { da: 'c', i: 'muralla' }), C('Campo de honderos', 5, 2, '', { g: 1 }, { da: 'd', i: 'honda' }),
  C('Tejedora', 3, 0, 'L', { sy: 0, v: 1 }, { i: 'telar' }), C('Herbolario', 3, 0, 'J', { sy: 1, v: 1 }, { i: 'hierbas' }), C('Casa de escribas', 3, 2, '', { sy: 2 }, { da: 'e', i: 'codice' }), C('Curandero', 3, 2, '', { sy: 3 }, { da: 'f', i: 'copal' }),
  C('Altar', 2, 0, '', { v: 3 }, { da: 'g', i: 'altar' }), C('Temazcal', 2, 0, 'P', { v: 3 }, { da: 'h', i: 'temazcal' }), C('Cancha', 2, 0, 'M', { v: 3 }, { da: 'i', i: 'cancha' }),
  // era II
  C('Selva alta', 0, 2, '', { m: co('MM') }, { i: 'bosque' }), C('Gran cantera', 0, 2, '', { m: co('PP') }, { i: 'cantera' }), C('Boca del volcán', 0, 2, '', { m: co('OO') }, { i: 'volcan' }), C('Lapidarios', 1, 0, '', { m: co('J') }, { i: 'jade' }), C('Aviario', 1, 0, '', { m: co('L') }, { i: 'plumas' }),
  C('Mercado grande', 4, 0, '', { din: 6 }, { de: 'a', i: 'cacao', da: 'o' }), C('Casa de artesanos', 4, 3, 'O', { op: [3, 4] }, { i: 'jade' }), C('Caravana', 4, 2, 'JL', { op: [0, 1, 2] }, { i: 'porteador' }), C('Aduana', 4, 4, '', { fijo: [3, 4] }, { i: 'canoas' }),
  C('Muralla', 5, 0, 'PP', { g: 2 }, { i: 'muralla' }), C('Guardia jaguar', 5, 3, '', { g: 1 }, { de: 'b', i: 'jaguar' }), C('Patrulla del río', 5, 0, 'OM', { g: 1 }, { de: 'c', i: 'canoas' }), C('Honderos de élite', 5, 0, 'PML', { g: 2 }, { de: 'd', i: 'honda' }), C('Plaza de armas', 5, 0, 'OOJ', { g: 2 }, { da: 'p', i: 'tambor' }),
  C('Archivo', 3, 0, 'PMJ', { sy: 2, v: 2 }, { de: 'e', i: 'codice' }), C('Casa de remedios', 3, 0, 'OOP', { sy: 3, v: 2 }, { de: 'f', i: 'copal' }), C('Escuela', 3, 0, 'MLL', { sy: 1, v: 1 }, { da: 'j', i: 'hierbas' }), C('Casa del tinte', 3, 0, 'MJJ', { sy: 0, v: 1 }, { da: 'k', i: 'telar' }),
  C('Palacio de justicia', 2, 0, 'MMJ', { v: 5 }, { i: 'palacio' }), C('Estela', 2, 0, 'OO', { v: 4 }, { de: 'i', da: 'l', i: 'estela' }), C('Templo del maíz', 2, 0, 'ML', { v: 4 }, { de: 'g', da: 'm', i: 'maiz' }), C('Acequia', 2, 0, 'PPP', { v: 5 }, { de: 'h', i: 'acequia' }), C('Tribuna', 2, 0, 'PM', { v: 4 }, { da: 'n', i: 'cancha' }),
  // era III
  C('Academia', 3, 0, 'PMJJ', { sy: 4, v: 3 }, { i: 'codice' }), C('Casa de los astros', 3, 0, 'MMJL', { sy: 4, v: 3 }, { i: 'observatorio' }), C('Escuela de escribas', 3, 0, 'OJL', { sy: 5, v: 2 }, { de: 'j', i: 'hierbas' }), C('Observatorio', 3, 0, 'PLL', { sy: 5, v: 2 }, { de: 'k', i: 'observatorio' }),
  C('Lonja', 4, 0, 'LL', { v: 3, por: [1, 3] }, { i: 'cacao' }), C('Puerto', 4, 0, 'MJL', { v: 3, por: [0, 2] }, { i: 'canoas' }), C('Armería', 4, 0, 'PPJ', { v: 3, por: [5, 1] }, { i: 'lanzas' }), C('Casa del fuego', 4, 0, 'OOJ', { v: 3, por: [4, 1] }, { de: 'o', i: 'copal' }), C('Gran cancha', 4, 0, 'OPM', { v: 3, por: ['mon', 2] }, { i: 'cancha' }),
  C('Arsenal', 5, 0, 'OOOMM', { g: 3 }, { i: 'lanzas' }), C('Ejército pagado', 5, 8, '', { g: 3 }, { i: 'jaguar' }), C('Fortaleza', 5, 0, 'PPOL', { g: 2 }, { i: 'muralla' }), C('Flota de guerra', 5, 0, 'MMMJ', { g: 2 }, { i: 'canoas' }), C('Casa del águila', 5, 0, 'OOPP', { g: 2 }, { de: 'p', i: 'aguila' }),
  C('Gran palacio', 2, 0, 'OPMJL', { v: 7 }, { i: 'palacio' }), C('Plaza mayor', 2, 0, 'PPPMM', { v: 7 }, { i: 'altar' }), C('Obelisco', 2, 0, 'PPJ', { v: 5 }, { i: 'estela' }), C('Chinampas', 2, 0, 'OOMM', { v: 6 }, { de: 'l', i: 'acequia' }), C('Templo mayor', 2, 0, 'OMLL', { v: 6 }, { de: 'm', i: 'templo' }), C('Consejo de ancianos', 2, 0, 'OOPL', { v: 5 }, { de: 'n', i: 'consejo' }),
  // linajes: puntos (y cacao) según quien más tenga
  C('Linaje de canteros', 6, 0, 'PPOMJ', { li: ['mon'], x: 2 }, { i: 'cantera' }), C('Linaje de mercaderes', 6, 0, 'OMJL', { li: [4], x: 1, d: 1 }, { i: 'porteador' }), C('Linaje de escribas', 6, 0, 'OOMM', { li: [3], x: 1, d: 1 }, { i: 'consejo' }), C('Linaje de sacerdotes', 6, 0, 'MMOJ', { li: [2], x: 1, d: 1 }, { i: 'templo' }), C('Linaje de guerreros', 6, 0, 'PPOL', { li: [5], x: 1, d: 1 }, { i: 'jaguar' }), C('Linaje de mineros', 6, 0, 'OPJL', { li: [0, 1], x: 1, d: 1 }, { i: 'volcan' }), C('Linaje de tesoreros', 6, 0, 'PPMM', { li: ['din'], x: 1 }, { i: 'cacao' })];
const ERA = [[0, 23], [23, 46], [46, 66]], LINAJE = [66, 73];
export const MONU = [
  { n: 'Calendario de piedra', r: co('MMMJL'), e: { cod: 1, v: 4 } }, { n: 'Gran Pirámide', r: co('PPPL'), e: { v: 9 } }, { n: 'Cabeza Colosal', r: co('OOOJ'), e: { g: 2, v: 3 } }, { n: 'Calzada del Lago', r: co('MPLL'), e: { op: [0, 1, 2], v: 4 } }, { n: 'Puerto de Canoas', r: co('OPMM'), e: { op: [3, 4], otra: 1, v: 2 } }, { n: 'Acueducto', r: co('MMJL'), e: { din: 6, otra: 1, v: 3 } },
  { n: 'Tumba del Rey', r: co('OOJJ'), e: { resc: 1, v: 2 } }, { n: 'Altar de la Tormenta', r: co('PMOLL'), e: { rompe: 0, g: 1, v: 3 } }, { n: 'Estela de la Serpiente', r: co('PPMJ'), e: { rompe: 1, g: 1, v: 3 } }, { n: 'Plaza del Trueque', r: co('OOPL'), e: { din: 3, quita: 3, otra: 1, v: 3 } }, { n: 'Observatorio del Caracol', r: co('OPJJ'), e: { otra: 1, v: 6 } }, { n: 'Juego de Pelota Real', r: co('POOMJ'), e: { g: 1, otra: 1, v: 3 } }];
export const DON = [['Calendario sagrado', 'Vale por un signo de saber distinto.'], ['Andamios', 'Tus monumentos cuestan 2 materias menos.'], ['Estuco', 'Tus templos cuestan 2 materias menos.'], ['Portazgo', 'Cobras el cacao que el rival gasta en comprar materias.'], ['Tambores de guerra', 'Tus cartas de guerra avanzan 1 más.'], ['Favor divino', 'Tus monumentos dan otro turno.'], ['Barrios nuevos', '6 de cacao ahora y 4 más por cada carta que construyas por cadena.'], ['Milpas', '6 de cacao y 4 puntos.'], ['Gran códice', '7 puntos.'], ['El cero', '3 puntos por cada don que tengas, incluido este.']];
// ---- la pirámide de cada era
const FILAS = [[2, 3, 4, 5, 6], [6, 5, 4, 3, 2], [2, 3, 4, 2, 4, 3, 2]];
export const SITIO = FILAS.map(f => f.flatMap((n, r) => Array.from({ length: n }, (_, k) => ({ r, x: n === 2 && f.length === 7 && r === 3 ? (k ? 1 : -1) : k - (n - 1) / 2, oculta: r % 2 === 1 }))));
const TAPA = SITIO.map(l => l.map(a => l.map((b, i) => (b.r === a.r + 1 && Math.abs(b.x - a.x) < .6 ? i : -1)).filter(i => i >= 0)));
export const libre = (p, i) => !p.ya[i] && TAPA[p.era][i].every(k => p.ya[k]);
export const libres = p => p.fila.map((_, i) => i).filter(i => libre(p, i));

function reparte(p) {
  const [a, b] = ERA[p.era], l = baraja(p, Array.from({ length: b - a }, (_, i) => a + i)); if (p.era === 2) l.splice(17, 9, ...baraja(p, Array.from({ length: 7 }, (_, i) => LINAJE[0] + i)).slice(0, 3)), baraja(p, l);
  p.fila = l.slice(0, 20); p.ya = Array(20).fill(0); p.ve = SITIO[p.era].map(q => (q.oculta ? 0 : 1));
}
export function inicia(z, emp) {
  const p = { z, era: 0, fila: [], ya: [], ve: [], turno: emp, emp, din: [7, 7], car: [[], []], mon: [[], []], bom: [], ofm: [], gue: 0, bot: [[1, 1], [1, 1]], dones: [], dres: [], don: [[], []], des: [], fase: 'monumento', pend: [], otra: false, ev: null, gana: null, por: null };
  const m = baraja(p, MONU.map((_, i) => i)); p.ofm = m.slice(0, 4); p.bom = m.slice(4, 8); const d = baraja(p, DON.map((_, i) => i)); p.dones = d.slice(0, 5).sort((a, b) => a - b); p.dres = d.slice(5); reparte(p); return p;
}
// ---- cuentas
export const cuantas = (p, s, k) => (k === 'mon' ? p.mon[s].filter(m => m.k).length : k === 'din' ? Math.floor(p.din[s] / 3) : p.car[s].filter(c => CARTA[c].t === k).length);
export function produce(p, s) { const m = [0, 0, 0, 0, 0], op = [], fijo = [0, 0, 0, 0, 0]; for (const c of p.car[s]) { const e = CARTA[c].e; if (e.m) for (let i = 0; i < 5; i++) m[i] += e.m[i]; if (e.op) op.push(e.op); if (e.fijo) e.fijo.forEach(i => { fijo[i] = 1; }); } for (const q of p.mon[s]) if (q.k && MONU[q.m].e.op) op.push(MONU[q.m].e.op); return { m, op, fijo }; }
export function signos(p, s) { const n = [0, 0, 0, 0, 0, 0]; for (const c of p.car[s]) if (CARTA[c].e.sy != null) n[CARTA[c].e.sy]++; return n; }
export const distintos = (p, s) => signos(p, s).filter(Boolean).length + (p.don[s].includes(0) ? 1 : 0);
export function precio(p, s, r, c, menos = 0) { // {tot, compra}: cacao total y parte que se va en comprar materias
  const a = produce(p, s), b = produce(p, 1 - s).m, uni = []; for (let i = 0; i < 5; i++) for (let k = a.m[i]; k < r[i]; k++) uni.push([a.fijo[i] ? 1 : 2 + b[i], i]);
  uni.sort((x, y) => y[0] - x[0]); let mejor = 1e9; const usa = (l, k) => { if (k === a.op.length) { const t = l.slice(menos).reduce((q, x) => q + x[0], 0); if (t < mejor) mejor = t; return; } let hubo = false, v = new Set(); l.forEach((x, i) => { if (a.op[k].includes(x[1]) && !v.has(x[1])) { v.add(x[1]); hubo = true; usa(l.filter((_, j) => j !== i), k + 1); } }); if (!hubo) usa(l, k + 1); }; usa(uni, 0); return { tot: c + mejor, compra: mejor };
}
export const cadena = (p, s, id) => { const d = CARTA[id].de; return !!d && p.car[s].some(c => CARTA[c].da === d); };
export function coste(p, s, id) { if (cadena(p, s, id)) return { tot: 0, compra: 0, cad: true }; const c = CARTA[id]; return precio(p, s, c.r, c.c, c.t === 2 && p.don[s].includes(2) ? 2 : 0); }
export const costeMon = (p, s, m) => precio(p, s, MONU[m].r, 0, p.don[s].includes(1) ? 2 : 0);
export const venta = (p, s) => 2 + cuantas(p, s, 4);
export const levantados = p => p.mon[0].concat(p.mon[1]).filter(m => m.k).length;
export function puntos(p, s) {
  const r = { templos: 0, saber: 0, mercado: 0, linajes: 0, monumentos: 0, dones: 0, guerra: 0, cacao: Math.floor(p.din[s] / 3) };
  for (const c of p.car[s]) { const q = CARTA[c]; if (q.t === 2) r.templos += q.e.v; else if (q.t === 3) r.saber += q.e.v || 0; else if (q.t === 4) r.mercado += q.e.v || 0; else if (q.t === 6) r.linajes += q.e.x * Math.max(...[0, 1].map(i => q.e.li.reduce((a, k) => a + cuantas(p, i, k), 0))); }
  for (const m of p.mon[s]) if (m.k) r.monumentos += MONU[m.m].e.v; if (p.don[s].includes(7)) r.dones += 4; if (p.don[s].includes(8)) r.dones += 7; if (p.don[s].includes(9)) r.dones += 3 * p.don[s].length;
  const g = s ? -p.gue : p.gue; r.guerra = g >= 6 ? 10 : g >= 3 ? 5 : g >= 1 ? 2 : 0; r.total = Object.values(r).reduce((a, b) => a + b, 0); return r;
}
// ---- acciones
function avanza(p, s, n, ev) { const d = s ? -1 : 1; for (let i = 0; i < n && Math.abs(p.gue) < 9; i++) { p.gue += d; const g = s ? -p.gue : p.gue, o = 1 - s; if (g === 3 && p.bot[o][0]) { p.bot[o][0] = 0; p.din[o] = Math.max(0, p.din[o] - 2); ev.bot = 2; } if (g === 6 && p.bot[o][1]) { p.bot[o][1] = 0; p.din[o] = Math.max(0, p.din[o] - 5); ev.bot = 5; } if (g >= 9) { p.gana = s; p.por = 'guerra'; } } if (n) ev.g = n; }
function saber(p, s) { if (distintos(p, s) >= 6) { p.gana = s; p.por = 'saber'; } }
function levanta(p, s, id, ev) { // pone la carta y cobra sus efectos
  const c = CARTA[id], e = c.e; p.car[s].push(id); if (e.din) p.din[s] += e.din; if (e.por) p.din[s] += e.por[1] * cuantas(p, s, e.por[0]); if (e.li && e.d) p.din[s] += e.d * Math.max(...[0, 1].map(i => e.li.reduce((a, k) => a + cuantas(p, i, k), 0)));
  if (e.g) avanza(p, s, e.g + (p.don[s].includes(4) ? 1 : 0), ev); if (e.sy != null) { saber(p, s); if (signos(p, s)[e.sy] === 2 && p.dones.length) p.pend.push('don'); }
}
function paga(p, s, k) { p.din[s] -= k.tot; if (k.compra && p.don[1 - s].includes(3)) p.din[1 - s] += k.compra; }
function coge(p, i) { p.ya[i] = 1; SITIO[p.era].forEach((_, k) => { if (!p.ya[k] && !p.ve[k] && libre(p, k)) p.ve[k] = 1; }); }
function sigue(p) { // cierra el turno cuando no queda nada pendiente
  if (p.gana != null) return; if (p.pend.length) { p.fase = p.pend.shift(); if ((p.fase === 'rompe0' || p.fase === 'rompe1') && !p.car[1 - p.turno].some(c => CARTA[c].t === +p.fase[5])) return sigue(p); if (p.fase === 'rescata' && !p.des.length) return sigue(p); if (p.fase === 'don' && !p.dones.length) return sigue(p); return; }
  p.fase = 'juega'; if (p.ya.every(Boolean)) {
    if (p.era === 2) { const a = puntos(p, 0), b = puntos(p, 1), d = a.total - b.total || a.templos - b.templos; p.gana = d > 0 ? 0 : d < 0 ? 1 : -1; p.por = 'prestigio'; return; }
    p.era++; p.otra = false; p.turno = p.gue < 0 ? 0 : p.gue > 0 ? 1 : 1 - p.turno; reparte(p); return; }
  if (p.otra) p.otra = false; else p.turno = 1 - p.turno;
}
const DRAFT = [0, 1, 1, 0, 1, 0, 0, 1];
export function aplica(p, a, s) {
  if (p.gana != null || s !== p.turno || !a) return false;
  if (p.fase === 'monumento') { const i = p.ofm.indexOf(a.m); if (a.t !== 'elige' || i < 0) return false; p.ofm.splice(i, 1); p.mon[s].push({ m: a.m, k: 0 }); const n = p.mon[0].length + p.mon[1].length; if (n === 4) { p.ofm = p.bom; p.bom = []; } if (n === 8) { p.fase = 'juega'; p.pend = []; p.turno = p.emp; } else p.turno = DRAFT[n] ? 1 - p.emp : p.emp; p.ev = { s, t: 'elige', m: a.m }; return true; }
  if (p.fase === 'don') { const i = p.dones.indexOf(a.d); if (a.t !== 'don' || i < 0) return false; p.dones.splice(i, 1); toma(p, s, a.d); p.ev = { s, t: 'don', d: a.d }; sigue(p); return true; }
  if (p.fase === 'codice') { if (a.t !== 'don' || !p.dres.slice(0, 3).includes(a.d)) return false; p.dres = p.dres.filter(d => d !== a.d); toma(p, s, a.d); p.ev = { s, t: 'don', d: a.d }; sigue(p); return true; }
  if (p.fase === 'rompe0' || p.fase === 'rompe1') { const l = p.car[1 - s], i = l.indexOf(a.c); if (a.t !== 'rompe' || i < 0 || CARTA[a.c].t !== +p.fase[5]) return false; l.splice(i, 1); p.des.push(a.c); p.ev = { s, t: 'rompe', c: a.c }; sigue(p); return true; }
  if (p.fase === 'rescata') { const i = p.des.indexOf(a.c); if (a.t !== 'rescata' || i < 0) return false; p.des.splice(i, 1); const ev = { s, t: 'rescata', c: a.c }; levanta(p, s, a.c, ev); p.ev = ev; sigue(p); return true; }
  if (p.fase !== 'juega' || !ent(a.i, 0, 19) || !libre(p, a.i)) return false; const id = p.fila[a.i];
  if (a.t === 'construye') { const k = coste(p, s, id); if (k.tot > p.din[s]) return false; paga(p, s, k); if (k.cad && p.don[s].includes(6)) p.din[s] += 4; const ev = { s, t: a.t, c: id, k: k.tot }; coge(p, a.i); levanta(p, s, id, ev); p.ev = ev; sigue(p); return true; }
  if (a.t === 'vende') { const v = venta(p, s); p.din[s] += v; p.des.push(id); coge(p, a.i); p.ev = { s, t: a.t, c: id, k: v }; sigue(p); return true; }
  if (a.t === 'monumento') {
    if (!ent(a.m, 0, 3)) return false; const q = p.mon[s][a.m]; if (!q || q.k || levantados(p) >= 7) return false; const k = costeMon(p, s, q.m); if (k.tot > p.din[s]) return false; paga(p, s, k); q.k = 1; coge(p, a.i); const e = MONU[q.m].e, ev = { s, t: a.t, m: q.m, c: id, k: k.tot };
    if (e.din) p.din[s] += e.din; if (e.quita) p.din[1 - s] = Math.max(0, p.din[1 - s] - e.quita); if (e.g) avanza(p, s, e.g, ev); if (e.otra || p.don[s].includes(5)) p.otra = true; if (e.rompe != null) p.pend.push('rompe' + e.rompe); if (e.resc) p.pend.push('rescata'); if (e.cod) p.pend.push('codice'); p.ev = ev; sigue(p); return true;
  }
  return false;
}
function toma(p, s, d) { p.don[s].push(d); if (d === 6 || d === 7) p.din[s] += 6; if (d === 0) saber(p, s); }
export const guerraDe = (p, s) => (s ? -p.gue : p.gue);

// ---- rival automático
export const K = { cacao: .36, prod: 1, cad: 1.1, sab: 1, gue: .75, mon: 2.6, don: 3.2 };
const SAB = [0, .5, 1.5, 3.4, 7.5, 17, 999], clona = p => ({ ...p, fila: p.fila, ya: p.ya.slice(), ve: p.ve.slice(), din: p.din.slice(), car: [p.car[0].slice(), p.car[1].slice()], mon: p.mon.map(l => l.map(m => ({ ...m }))), ofm: p.ofm.slice(), bom: p.bom.slice(), bot: p.bot.map(b => b.slice()), dones: p.dones.slice(), dres: p.dres.slice(), don: p.don.map(d => d.slice()), des: p.des.slice(), pend: (p.pend || []).slice() });
function lado(p, s, k) {
  const rem = ((2 - p.era) * 20 + p.ya.filter(q => !q).length) / 60, a = produce(p, s); let v = puntos(p, s).total - Math.floor(p.din[s] / 3) + Math.min(p.din[s], 14) * k.cacao + Math.max(0, p.din[s] - 14) * .3;
  a.m.forEach((n, i) => { v += k.prod * rem * [0, 4.4, 7, 8.4, 9][Math.min(4, n)] * (i > 2 ? 1.1 : 1); }); v += k.prod * rem * (a.op.length * 4.6 + a.fijo.reduce((q, x) => q + x, 0) * 2.4);
  for (const c of p.car[s]) if (CARTA[c].da) v += k.cad * rem * (CARTA[c].t === 4 ? .7 : 1.2); const si = signos(p, s); v += k.sab * SAB[Math.min(6, distintos(p, s))]; if (p.dones.length) si.forEach((n, i) => { if (n === 1 && !(i < 4 && p.era === 2)) v += .8 * rem + .1; });
  const g = guerraDe(p, s); if (g > 0) v += k.gue * g + (g >= 5 ? (g - 4) * 1.4 : 0); for (const d of p.don[s]) v += d === 9 || d === 8 || d === 7 ? 0 : k.don * rem * [0, 1.2, 1.1, 1, 1.4, 1.5, 1.1][d]; if (levantados(p) < 7) for (const m of p.mon[s]) if (!m.k) v += k.mon * rem; return v;
}
const mide = (p, s, k) => (p.gana != null ? (p.gana < 0 ? 0 : p.gana === s ? 900 : -900) : lado(p, s, k) - lado(p, 1 - s, k));
export function opciones(p) {
  const s = p.turno, r = []; if (p.fase === 'monumento') return p.ofm.map(m => ({ t: 'elige', m })); if (p.fase === 'don') return p.dones.map(d => ({ t: 'don', d })); if (p.fase === 'codice') return p.dres.slice(0, 3).map(d => ({ t: 'don', d })); if (p.fase === 'rompe0' || p.fase === 'rompe1') return p.car[1 - s].filter(c => CARTA[c].t === +p.fase[5]).map(c => ({ t: 'rompe', c })); if (p.fase === 'rescata') return p.des.map(c => ({ t: 'rescata', c }));
  const mo = levantados(p) < 7 ? p.mon[s].map((q, m) => (!q.k && costeMon(p, s, q.m).tot <= p.din[s] ? m : -1)).filter(m => m >= 0) : []; for (const i of libres(p)) { if (coste(p, s, p.fila[i]).tot <= p.din[s]) r.push({ t: 'construye', i }); r.push({ t: 'vende', i }); for (const m of mo) r.push({ t: 'monumento', i, m }); } return r;
}
function imagina(p, rnd) { // baraja lo que está boca abajo con las que no salieron
  const q = clona(p); if (p.fase === 'monumento') return q; const vis = new Set([...p.car[0], ...p.car[1], ...p.des, ...p.fila.filter((_, i) => p.ve[i])]), [a, b] = ERA[p.era], l = Array.from({ length: b - a }, (_, i) => a + i); if (p.era === 2) for (let i = LINAJE[0]; i < LINAJE[1]; i++) l.push(i); const po = barajaCon(rnd, l.filter(c => !vis.has(c))); q.fila = p.fila.map((c, i) => (p.ve[i] || p.ya[i] ? c : po.pop())); return q;
}
export function bot(p, s, nivel, rnd = Math.random, k = K, ms = 500) {
  if (p.fase === 'monumento') { const v = [5, 6, 5, 6, 8, 8, 5, 6, 5, 8, 8, 9]; return { t: 'elige', m: p.ofm.slice().sort((a, b) => v[b] + rnd() * 2 - v[a] - rnd() * 2)[0] }; }
  const w = imagina(p, rnd), ruido = [7, 1.6, .15][nivel], ops = opciones(w).map(a => { const q = clona(w); aplica(q, a, s); return [mide(q, s, k) + rnd() * ruido, a, q]; }).sort((a, b) => b[0] - a[0]); if (nivel < 2 || ops.length === 1) return ops[0][1];
  const top = ops.slice(0, 14).map(([v, a, q]) => { let x = v; if (q.gana == null) { const t = q.turno; let b = t === s ? -1e9 : 1e9; for (const r of opciones(q)) { const z = clona(q); aplica(z, r, t); const y = mide(z, s, k); if (t === s ? y > b : y < b) b = y; } x = .4 * v + .6 * b; } return [x, a, 0, 0]; }).sort((a, b) => b[0] - a[0]).slice(0, 6); if (top[0][0] > 500) return top[0][1];
  const fin = Date.now() + ms, ligera = w => { let mj = null, mv = -1e9; const t = w.turno; for (const a of opciones(w)) { const q = clona(w); aplica(q, a, t); const v = mide(q, t, k) + rnd() * 2; if (v > mv) { mv = v; mj = a; } } return mj; };
  for (let i = 0; i < 60 && Date.now() < fin; i++) { const w = imagina(p, rnd); w.z = (rnd() * 1e9) | 0; for (const o of top) { const q = clona(w); o[3]++; if (!aplica(q, o[1], s)) { o[2] -= 60; continue; } let n = 0; while (q.gana == null && n++ < 16) if (!aplica(q, ligera(q), q.turno)) break; o[2] += Math.max(-120, Math.min(120, mide(q, s, k))); } }
  return top.sort((a, b) => b[2] / b[3] + .25 * b[0] - a[2] / a[3] - .25 * a[0])[0][1];
}
