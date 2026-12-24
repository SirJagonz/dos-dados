// 08 · Aquelarre — Knister: una suma por ronda y un estante de 5×5 para cada bruja.
import { COL, ico, pieza } from '../util.js';
import { lateCaja, letra, mancha, pulsa, tinta } from '../mano.js';
import { boton, habla, lienzo, pantalla } from './comun.js';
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
    const Q = 55, st = ctx.st, m = st.mal, ui = ctx.ui, puedo = ctx.propia && !ctx.lectura, suma = ctx.d ? ctx.d[0] + ctx.d[1] : null;
    const obliga = m && m.by !== ctx.asiento && j.g.some((v, i) => v == null && enLinea(m, i)), puedeMal = ctx.propia && ctx.dos && j.mal && ctx.d && !st.mal && !st.hecho[1 - ctx.asiento] && !st.fin;
    if (!puedeMal) ui.mal = false;
    const svg = lienzo('08', 344, 344, 'Estante de cinco por cinco');
    for (let i = 0; i < 25; i++) {
      const x = 8 + (i % 5) * Q, y = 8 + Math.floor(i / 5) * Q, libre = j.g[i] == null, ok = puedo && libre && (!obliga || enLinea(m, i));
      if (obliga && enLinea(m, i)) svg.append(mancha(x + 2, y + 2, Q - 4, Q - 9, COL[m.by], .3));
      if (!libre) svg.append(pieza('frasco' + ((j.g[i] * 5) % 6), x + Q / 2, y + 23, 45), letra(x + Q / 2, y + 41, j.g[i], 25, { titulo: true, halo: '#fffdf6' }));
      if (ok) svg.append(pulsa(x, y, Q, Q, () => ctx.envia({ t: 'pon', i })));
    }
    for (const l of LINEAS) {
      const llena = l.c.every(i => j.g[i] != null), p = llena ? puntosLinea(j.g, l) : '·', [x, y] = l.tipo === 'f' ? [308, 36.5 + l.i * Q] : l.tipo === 'c' ? [35.5 + l.i * Q, 309] : [303 + l.i * 28, 283];
      svg.append(letra(x, y, p, 17, { titulo: true, color: l.tipo === 'd' ? '#f4ead2' : llena ? '#1e1a18' : '#a89a80' })); if (l.tipo === 'd') svg.append(tinta(l.i ? `M${x - 13} ${y}l8-9` : `M${x - 13} ${y - 9}l8 9`, 1.6, '#f4ead2'));
      if (ui.mal && l.tipo !== 'd') svg.append(l.tipo === 'f' ? lateCaja(288, y - 17, 40, 24, '#cb3f31') : lateCaja(x - 19, 290, 38, 28, '#cb3f31'), l.tipo === 'f' ? pulsa(284, y - 26, 52, Q - 2, () => { ui.mal = false; ctx.envia({ t: 'maleficio', tipo: 'f', i: l.i }); }) : pulsa(x - 27, 284, Q, 44, () => { ui.mal = false; ctx.envia({ t: 'maleficio', tipo: 'c', i: l.i }); }));
    }
    const abajo = [], aviso2 = m ? `¡Maleficio de ${ctx.nombre(m.by)} en la ${m.tipo === 'f' ? 'fila' : 'columna'} ${m.i + 1}! ` : '';
    if (ctx.pie) abajo.push(ctx.pie); else if (puedo) abajo.push(habla(ctx.d, aviso2, ui.mal ? 'Toca la etiqueta de la fila o columna donde tendrá que escribir tu rival.' : `Suma ${suma}: toca el hueco donde guardas ese frasco.`));
    if (puedeMal) abajo.push(boton([ico('gato', 30), ui.mal ? 'Dejarlo para luego' : 'Lanzar el maleficio (una vez)'], () => { ui.mal = !ui.mal; ctx.redibuja(); }, ui.mal ? 'elegido' : ''));
    pantalla(root, { tablero: svg, abajo, alto: 98, cartel: ctx.cartel });
  }
};
export default compartido(def);
