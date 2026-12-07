// 24 · La Gran Gira — On Tour: treinta pueblos, quince tiradas y una ruta que no puede bajar.
import { h, s } from '../util.js';
import { aviso, boton } from './comun.js';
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
    const W = 112, HH = 108, ui = ctx.ui, puedo = ctx.propia && !ctx.lectura && j.pend.length > 0, gira = mejorGira(j.m);
    if (!puedo || ui.i == null || ui.i >= j.pend.length) ui.i = 0;
    const ta = puedo ? j.pend[ui.i] : null, llena = ta && ta.k != null && libres(j, ta.k).length === 0;
    const pos = p => { const kk = comarca(p), [x, y] = BASE[p.slice(1)]; return [4 + (kk % 3) * W + x, 4 + Math.floor(kk / 3) * HH + y]; };
    const svg = s('svg', { viewBox: `0 0 ${3 * W + 8} ${2 * HH + 8}`, class: 'tablero', role: 'img', 'aria-label': 'Seis comarcas con cinco pueblos cada una unidos por carreteras' });
    for (let kk = 0; kk < 6; kk++) svg.append(s('rect', { x: 4 + (kk % 3) * W + 3, y: 4 + Math.floor(kk / 3) * HH + 3, width: W - 6, height: HH - 6, rx: 8, fill: ta && ta.k === kk && !llena ? '#eef3ff' : '#fafafa', stroke: '#bbb', 'stroke-width': 1 }),
      s('text', { x: 4 + (kk % 3) * W + W / 2, y: 4 + Math.floor(kk / 3) * HH + 13, 'text-anchor': 'middle', 'font-size': 8.5, 'font-weight': 700, fill: '#666' }, `${kk + 1} · ${COMARCA[kk]}`));
    const enGira = (a, b) => { const i = gira.indexOf(a); return i >= 0 && (gira[i + 1] === b || gira[i - 1] === b); };
    for (const [a, b] of ARISTAS) { const [x1, y1] = pos(a), [x2, y2] = pos(b), g = enGira(a, b); svg.append(s('path', { d: `M${x1} ${y1}L${x2} ${y2}`, stroke: g ? '#1d5bd8' : '#111', 'stroke-width': g ? 4 : 1.2 })); }
    for (const p of PUEBLOS) {
      const [x, y] = pos(p), v = j.m[p], ok = puedo && v == null && (ta.k == null || llena ? (llena ? comarca(p) !== ta.k : true) : comarca(p) === ta.k);
      svg.append(s('circle', { cx: x, cy: y, r: 12.5, fill: v === 'X' ? '#ddd' : '#fff', stroke: gira.includes(p) ? '#1d5bd8' : '#111', 'stroke-width': ok ? 3 : gira.includes(p) ? 2.6 : 1.5, 'stroke-dasharray': ok ? '4 3' : null }));
      if (v != null) svg.append(s('text', { x, y: y + 4.5, 'text-anchor': 'middle', 'font-size': v === '*' ? 17 : 12.5, 'font-weight': 700 }, v === '*' ? '★' : v === 'X' ? '✕' : String(v)));
      if (ok) svg.append(s('circle', { cx: x, cy: y, r: 17, fill: 'transparent', class: 'toca', onclick: () => { const i = ui.i; ui.i = 0; ctx.envia({ t: 'pon', i, p }); } }));
    }
    const partes = [];
    if (puedo) partes.push(h('div', { class: 'fila' }, j.pend.map((t, i) => h('button', { class: 'btn' + (ui.i === i ? ' primario' : ''), type: 'button', onclick: () => { ui.i = i; ctx.redibuja(); } }, t.v === '*' ? '★ estrella' : `${t.v} → comarca ${t.k + 1}`))),
      aviso(ta.k == null ? 'Dobles: dibuja una estrella en cualquier pueblo libre.' : llena ? `La comarca ${ta.k + 1} está llena: tacha un pueblo libre de otra.` : `Escribe el ${ta.v} en un pueblo libre de la comarca ${ta.k + 1} (${COMARCA[ta.k]}).`));
    partes.push(svg, h('p', { class: 'nota' }, `Mejor gira ahora mismo: ${gira.length} pueblos (en azul). La ruta no repite pueblo y los números nunca bajan; la estrella vale lo que convenga.`));
    root.replaceChildren(...partes);
  }
};
export default compartido(def);
