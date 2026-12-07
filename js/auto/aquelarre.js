// 08 · Aquelarre — Knister: una suma por ronda y un estante de 5×5 para cada bruja.
import { h, s } from '../util.js';
import { aviso, boton } from './comun.js';
import { compartido } from './marcos.js';

const LINEAS = [];
for (let r = 0; r < 5; r++) LINEAS.push({ c: [0, 1, 2, 3, 4].map(i => r * 5 + i), tipo: 'f', i: r, x: 1 });
for (let c = 0; c < 5; c++) LINEAS.push({ c: [0, 1, 2, 3, 4].map(i => i * 5 + c), tipo: 'c', i: c, x: 1 });
LINEAS.push({ c: [0, 6, 12, 18, 24], tipo: 'd', i: 0, x: 2 }, { c: [4, 8, 12, 16, 20], tipo: 'd', i: 1, x: 2 });
export function conjuro(v) { // cinco números -> [puntos, nombre]
  const n = {}; for (const x of v) n[x] = (n[x] || 0) + 1;
  const c = Object.values(n).sort((a, b) => b - a), o = [...v].sort((a, b) => a - b);
  if (c[0] === 5) return [10, 'Quinteto'];
  if (c.length === 5 && o[4] - o[0] === 4) return o.includes(7) ? [8, 'Escalera con 7'] : [12, 'Escalera sin 7'];
  if (c[0] === 3 && c[1] === 2) return [8, 'Full'];
  if (c[0] === 4) return [6, 'Cuarteto'];
  if (c[0] === 3) return [3, 'Trío'];
  if (c[0] === 2 && c[1] === 2) return [3, 'Doble pareja'];
  if (c[0] === 2) return [1, 'Pareja'];
  return [0, ''];
}
export const puntosLinea = (g, l) => (l.c.every(i => g[i] != null) ? conjuro(l.c.map(i => g[i]))[0] * l.x : 0);
export const total = j => LINEAS.reduce((a, l) => a + puntosLinea(j.g, l), 0);
const enLinea = (m, i) => (m.tipo === 'f' ? Math.floor(i / 5) === m.i : i % 5 === m.i);

const def = {
  n: 8, rondas: 25, dados: 2,
  init: () => ({ g: Array(25).fill(null), mal: true }),
  total,
  rango: p => (p >= 65 ? 'Reina del Aquelarre.' : p >= 50 ? 'Gran Bruja.' : p >= 35 ? 'Hechicera.' : 'Aprendiz.'),
  alTirar(st) { st.mal = null; },
  apply(st, seat, a) {
    const j = st.j[seat], dos = st.dentro[0] && st.dentro[1];
    if (a.t === 'maleficio') {
      if (!dos || !j.mal || st.mal || st.hecho[1 - seat] || (a.tipo !== 'f' && a.tipo !== 'c') || !Number.isInteger(a.i) || a.i < 0 || a.i > 4) return false;
      j.mal = false; st.mal = { by: seat, tipo: a.tipo, i: a.i }; return true;
    }
    if (a.t === 'pon') {
      if (st.hecho[seat] || !Number.isInteger(a.i) || a.i < 0 || a.i > 24 || j.g[a.i] != null) return false;
      const m = st.mal;
      if (m && m.by !== seat && j.g.some((v, i) => v == null && enLinea(m, i)) && !enLinea(m, a.i)) return false;
      j.g[a.i] = st.d[0] + st.d[1]; return 'fin';
    }
    return false;
  },
  render(root, j, ctx) {
    const Q = 52, st = ctx.st, m = st.mal, puedo = ctx.propia && !ctx.lectura, suma = ctx.d ? ctx.d[0] + ctx.d[1] : null;
    const obliga = m && m.by !== ctx.asiento && j.g.some((v, i) => v == null && enLinea(m, i));
    const svg = s('svg', { viewBox: `-2 -2 ${6 * Q + 4} ${6 * Q + 4}`, class: 'tablero cuadrado', role: 'img', 'aria-label': 'Estante de cinco por cinco' });
    for (let i = 0; i < 25; i++) {
      const x = (i % 5) * Q, y = Math.floor(i / 5) * Q, diag = i % 6 === 0 || (i % 4 === 0 && i > 0 && i < 24), libre = j.g[i] == null, ok = puedo && libre && (!obliga || enLinea(m, i));
      svg.append(s('rect', { x, y, width: Q, height: Q, fill: obliga && enLinea(m, i) ? '#ffe9e6' : '#fff', stroke: '#111', 'stroke-width': diag ? 3 : 1 }));
      if (!libre) svg.append(s('text', { x: x + Q / 2, y: y + Q / 2 + 8, 'text-anchor': 'middle', 'font-size': 23, 'font-weight': 700 }, String(j.g[i])));
      if (ok) svg.append(s('rect', { x, y, width: Q, height: Q, fill: 'transparent', class: 'toca', onclick: () => ctx.envia({ t: 'pon', i }) }));
    }
    for (const l of LINEAS) {
      const p = puntosLinea(j.g, l), llena = l.c.every(i => j.g[i] != null);
      const [x, y] = l.tipo === 'f' ? [5 * Q + Q / 2, l.i * Q + Q / 2] : l.tipo === 'c' ? [l.i * Q + Q / 2, 5 * Q + Q / 2] : l.i === 0 ? [5 * Q + Q / 2, 5 * Q + Q / 2] : [5 * Q + Q / 2, 5 * Q + Q / 2 + 18];
      if (l.tipo !== 'd') svg.append(s('text', { x, y: y + 6, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: llena ? '#111' : '#aaa' }, llena ? String(p) : '·'));
    }
    const dg = LINEAS.filter(l => l.tipo === 'd').map(l => (l.c.every(i => j.g[i] != null) ? puntosLinea(j.g, l) : '·'));
    svg.append(s('text', { x: 5 * Q + Q / 2, y: 5 * Q + 22, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700 }, `╲ ${dg[0]}`), s('text', { x: 5 * Q + Q / 2, y: 5 * Q + 40, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700 }, `╱ ${dg[1]}`));
    const partes = [];
    if (suma != null) partes.push(h('div', { class: 'tirada' }, h('b', { class: 'gran' }, String(suma)), h('small', {}, puedo ? 'Toca la casilla donde escribes esta suma.' : 'La suma de esta ronda.')));
    if (m) partes.push(aviso(`¡Maleficio de ${ctx.nombre(m.by)}! En la ${m.tipo === 'f' ? 'fila' : 'columna'} ${m.i + 1}.`, 'alerta'));
    partes.push(svg, h('p', { class: 'nota' }, 'Pareja 1 · Doble pareja 3 · Trío 3 · Cuarteto 6 · Full 8 · Escalera con 7: 8 · Quinteto 10 · Escalera sin 7: 12 · Diagonales ×2'));
    if (ctx.propia && ctx.dos && j.mal && ctx.d && !st.mal && !st.hecho[1 - ctx.asiento] && !st.fin) {
      partes.push(h('div', { class: 'fila' }, h('small', {}, 'Maleficio (una vez): obliga al rival a escribir en…'), ...[0, 1, 2, 3, 4].map(i => boton(`F${i + 1}`, () => ctx.envia({ t: 'maleficio', tipo: 'f', i }), 'mini')), ...[0, 1, 2, 3, 4].map(i => boton(`C${i + 1}`, () => ctx.envia({ t: 'maleficio', tipo: 'c', i }), 'mini'))));
    }
    root.replaceChildren(...partes);
  }
};
export default compartido(def);
