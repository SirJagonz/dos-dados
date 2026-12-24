// 24 · La Gran Gira — On Tour: treinta pueblos, quince tiradas y una ruta que no puede bajar.
import { COL, ico, pieza, ruta, s } from '../util.js';
import { aro, lateAro, lateCaja, letra, linea, pulsaAro, tinta } from '../mano.js';
import { boton, fila, habla, lienzo, otra, pantalla } from './comun.js';
import { compartido } from './marcos.js';

const COMARCA = ['Valhondo', 'Riomayor', 'Peñalba', 'Campoazul', 'Sierraluna', 'Marantiga'], ESQ = ['TL', 'TR', 'BL', 'BR', 'C'];
const BASE = { TL: [22, 24], TR: [88, 22], BL: [20, 84], BR: [90, 86], C: [55, 54] };
const id = (k, e) => k + e, ARISTAS = [];
for (let k = 0; k < 6; k++) {
  for (const e of ['TL', 'TR', 'BL', 'BR']) ARISTAS.push([id(k, 'C'), id(k, e)]);
  for (const [a, b] of [['TL', 'TR'], ['TR', 'BR'], ['BR', 'BL'], ['BL', 'TL']]) ARISTAS.push([id(k, a), id(k, b)]);
  if (k % 3 < 2) ARISTAS.push([id(k, 'TR'), id(k + 1, 'TL')], [id(k, 'BR'), id(k + 1, 'BL')]);
  if (k < 3) ARISTAS.push([id(k, 'BL'), id(k + 3, 'TL')], [id(k, 'BR'), id(k + 3, 'TR')]);
}
export const PUEBLOS = [0, 1, 2, 3, 4, 5].flatMap(k => ESQ.map(e => id(k, e)));
const VEC = Object.fromEntries(PUEBLOS.map(p => [p, ARISTAS.filter(a => a.includes(p)).map(a => (a[0] === p ? a[1] : a[0]))]));
const comarca = p => +p[0];
export function mejorGira(m) { // ruta más larga sin repetir y sin que los números bajen; la estrella vale lo que convenga
  let mejor = [], pasos = 0; const usado = new Set();
  const rec = (p, ult, ruta) => {
    if (ruta.length > mejor.length) mejor = [...ruta];
    if (++pasos > 150000) return;
    for (const q of VEC[p]) { const v = m[q]; if (v == null || v === 'X' || usado.has(q)) continue; if (v !== '*' && v < ult) continue; usado.add(q); ruta.push(q); rec(q, v === '*' ? ult : v, ruta); ruta.pop(); usado.delete(q); }
  };
  for (const p of PUEBLOS) { const v = m[p]; if (v == null || v === 'X') continue; usado.add(p); rec(p, v === '*' ? 0 : v, [p]); usado.delete(p); }
  return mejor;
}
const libres = (j, k) => PUEBLOS.filter(p => j.m[p] == null && (k == null || comarca(p) === k));
// tareas de la ronda para una hoja: números por escribir (cada uno en su comarca) y, con dobles, una estrella
function tareas(d) { const [a, b] = d; return a === b ? [{ v: a * 10 + b, k: b - 1 }, { v: '*', k: null }] : [{ v: a * 10 + b, k: b - 1 }, { v: b * 10 + a, k: a - 1 }]; }

const def = {
  n: 24, rondas: 15, dados: 2,
  init: () => ({ m: {}, pend: [] }),
  total: j => mejorGira(j.m).length,
  rango: p => (p >= 20 ? 'La gira del siglo.' : p >= 15 ? 'Gran circo.' : p >= 10 ? 'Compañía ambulante.' : 'Titiriteros.'),
  alTirar(st) { for (const i of [0, 1]) if (st.dentro[i]) { st.j[i].pend = tareas(st.d).filter(() => libres(st.j[i]).length > 0); if (!st.j[i].pend.length) st.hecho[i] = true; } },
  apply(st, seat, a) {
    const j = st.j[seat];
    if (a.t !== 'pon' || st.hecho[seat] || !j.pend.length || !Number.isInteger(a.i) || a.i < 0 || a.i >= j.pend.length || !PUEBLOS.includes(a.p) || j.m[a.p] != null) return false;
    const ta = j.pend[a.i];
    if (ta.k == null || libres(j, ta.k).length === 0) j.m[a.p] = ta.k == null ? '*' : 'X';   // estrella, o comarca llena: se tacha un pueblo de otra
    else { if (comarca(a.p) !== ta.k) return false; j.m[a.p] = ta.v; }
    j.pend.splice(a.i, 1);
    if (!libres(j).length) j.pend = [];
    return j.pend.length ? true : 'fin';
  },
  render(root, j, ctx) {
    const W = 112, HH = 168, B2 = { TL: [25, 44], TR: [87, 39], BL: [23, 131], BR: [89, 135], C: [56, 87] }, ui = ctx.ui, puedo = ctx.propia && !ctx.lectura && j.pend.length > 0, gira = mejorGira(j.m);
    if (!puedo || ui.i == null || ui.i >= j.pend.length) ui.i = 0;
    const ta = puedo ? j.pend[ui.i] : null, llena = ta && ta.k != null && libres(j, ta.k).length === 0, pos = p => { const kk = comarca(p), [x, y] = B2[p.slice(1)]; return [4 + (kk % 3) * W + x, 4 + Math.floor(kk / 3) * HH + y]; }, svg = lienzo('24', 344, 344, 'Seis comarcas con cinco pueblos cada una unidos por carreteras');
    for (let kk = 0; kk < 6; kk++) { const x = 4 + (kk % 3) * W, y = 4 + Math.floor(kk / 3) * HH; if (ta && ta.k === kk && !llena) svg.append(lateCaja(x + 4, y + 4, W - 8, HH - 8, COL[0], 3)); svg.append(letra(x + W / 2, y + 17, `${kk + 1} ${COMARCA[kk]}`, 13.5, { titulo: true })); }
    const enGira = (a, b) => { const i = gira.indexOf(a); return i >= 0 && (gira[i + 1] === b || gira[i - 1] === b); };
    for (const [a, b] of ARISTAS) if (enGira(a, b)) svg.append(tinta(linea(...pos(a), ...pos(b), 1.4), 5, COL[ctx.asiento] || COL[0], { opacity: .85 }));
    for (const p of PUEBLOS) {
      const [x, y] = pos(p), v = j.m[p], ok = puedo && v == null && (ta.k == null || llena ? (llena ? comarca(p) !== ta.k : true) : comarca(p) === ta.k);
      if (gira.includes(p)) svg.append(s('circle', { cx: x, cy: y, r: 15, fill: '#fffdf6' }), tinta(aro(x, y, 15.5), 3, COL[ctx.asiento] || COL[0]));
      if (v === '*') svg.append(pieza('estrellita', x, y, 26)); else if (v === 'X') svg.append(tinta(`M${x - 7} ${y - 7}l14 14M${x + 7} ${y - 7}l-14 14`, 2.8, '#8d3240')); else if (v != null) svg.append(letra(x, y + 7, v, 20, { titulo: true }));
      if (ok) svg.append(lateAro(x, y, 16, COL[0], 3), pulsaAro(x, y, 21, () => { const i = ui.i; ui.i = 0; ctx.envia({ t: 'pon', i, p }); }));
    }
    const abajo = [];
    if (ctx.pie) abajo.push(ctx.pie);
    else if (puedo) abajo.push(habla(ctx.d, '', ta.k == null ? 'Dobles: una estrella en cualquier pueblo libre.' : llena ? `La comarca ${ta.k + 1} está llena: tacha un pueblo de otra.` : `Escribe el ${ta.v} en la comarca ${ta.k + 1}.`),
      fila(j.pend.map((q, i) => boton(q.v === '*' ? [ico('estrellita', 28), 'Estrella'] : `El ${q.v} en ${COMARCA[q.k]}`, () => { ui.i = i; ctx.redibuja(); }, ui.i === i ? 'elegido' : ''))));
    pantalla(root, { tablero: svg, abajo, alto: 98, cartel: ctx.cartel });
  }
};
export default compartido(def);
