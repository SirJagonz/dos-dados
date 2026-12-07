// 10 · Cercado Jurásico — 13 Sheep: diez vallas como mucho para separar a trece dinosaurios.
import { h, s } from '../util.js';
import { aviso, boton } from './comun.js';
import { compartido } from './marcos.js';

const HERB = ['1,2', '1,6', '2,4', '3,1', '3,6', '4,3', '4,5', '5,7', '6,2', '6,5', '7,4'], CARN = ['2,2', '5,5'];
const ARBOL = [['v', 1, 3], ['h', 3, 4], ['v', 5, 1], ['h', 6, 3], ['v', 2, 5], ['h', 4, 6]].map(([k, r, c]) => (k === 'v' ? `v,${c},${r - 1}` : `h,${c - 1},${r}`));
const V = { 1: [[0, 0, 3, 0]], 2: [[0, 0, 0, 2], [0, 2, 2, 2]], 3: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0]], 4: [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 2, 1]], 5: [[0, 0, 2, 0], [1, 0, 1, 1]], 6: [[0, 0, 3, 0], [3, 0, 3, 1]] };
function unidades(seg) { const o = []; for (const [a, b, c, d] of seg) { const n = Math.abs(c - a) + Math.abs(d - b), dx = Math.sign(c - a), dy = Math.sign(d - b); for (let i = 0; i < n; i++) o.push([[a + dx * i, b + dy * i], [a + dx * (i + 1), b + dy * (i + 1)]]); } return o; }
const clave = ([p, q]) => (p[1] === q[1] ? `h,${Math.min(p[0], q[0])},${p[1]}` : `v,${p[0]},${Math.min(p[1], q[1])}`);
const desdeClave = k => { const [t, x, y] = k.split(','); return t === 'h' ? [[+x, +y], [+x + 1, +y]] : [[+x, +y], [+x, +y + 1]]; };
function norma(us) { const mx = Math.min(...us.flat().map(p => p[0])), my = Math.min(...us.flat().map(p => p[1])); return us.map(u => clave(u.map(p => [p[0] - mx, p[1] - my]))).sort().join(' '); }
export const ORI = Object.fromEntries(Object.entries(V).map(([n, seg]) => {
  const us = unidades(seg), out = new Set();
  for (const f of [1, -1]) { let cur = us.map(u => u.map(([x, y]) => [x * f, y])); for (let i = 0; i < 4; i++) { cur = cur.map(u => u.map(([x, y]) => [y, -x])); out.add(norma(cur)); } }
  return [n, out];
}));
export const interior = k => { const [t, x, y] = k.split(',').map((v, i) => (i ? +v : v)); return t === 'h' ? x >= 0 && x <= 6 && y >= 1 && y <= 6 : x >= 1 && x <= 6 && y >= 0 && y <= 6; };
export const valida = (j, n, e) => Array.isArray(e) && e.length && new Set(e).size === e.length && e.every(k => typeof k === 'string' && interior(k) && !j.v[k] && !ARBOL.includes(k)) && ORI[n].has(norma(e.map(desdeClave)));
export function puntua(j) {
  const visto = new Set(); let total = 0; const rec = [];
  for (let r = 1; r <= 7; r++) for (let c = 1; c <= 7; c++) {
    if (visto.has(r + ',' + c)) continue;
    const pila = [[r, c]], zona = []; visto.add(r + ',' + c);
    while (pila.length) {
      const [a, b] = pila.pop(); zona.push(a + ',' + b);
      const pasos = [[a, b + 1, `v,${b},${a - 1}`], [a, b - 1, `v,${b - 1},${a - 1}`], [a + 1, b, `h,${b - 1},${a}`], [a - 1, b, `h,${b - 1},${a - 1}`]];
      for (const [x, y, muro] of pasos) if (x >= 1 && x <= 7 && y >= 1 && y <= 7 && !j.v[muro] && !visto.has(x + ',' + y)) { visto.add(x + ',' + y); pila.push([x, y]); }
    }
    const hb = zona.filter(z => HERB.includes(z)).length, cn = zona.filter(z => CARN.includes(z)).length;
    const p = cn === 0 ? [0, 1, 3, 6][hb] ?? 10 : cn === 1 && hb === 0 ? 4 : 0;
    total += p; rec.push({ zona, p });
  }
  return { total, rec };
}

const def = {
  n: 10, rondas: 10, dados: 1,
  init: () => ({ v: {} }),
  total: j => puntua(j).total,
  rango: p => (p >= 26 ? 'Leyenda.' : p >= 18 ? 'Jefa de parque.' : p >= 10 ? 'Guarda.' : 'Becario.'),
  alTirar(st) { const d = st.d[0]; st.ultima = (st.ronda === 8 && d >= 6) || (st.ronda === 9 && d >= 4) || st.ronda >= 10; },
  fin: st => !!st.ultima,
  apply(st, seat, a) {
    const j = st.j[seat]; if (st.hecho[seat]) return false;
    if (a.t === 'pasa') return 'fin';
    if (a.t === 'valla') { if (!valida(j, st.d[0], a.e)) return false; for (const k of a.e) j.v[k] = true; return 'fin'; }
    return false;
  },
  render(root, j, ctx) {
    const Q = 46, O = 5, ui = ctx.ui, puedo = ctx.propia && !ctx.lectura, pt = puntua(j);
    if (puedo && ui.ronda !== ctx.ronda) { ui.ronda = ctx.ronda; ui.sel = []; }
    const svg = s('svg', { viewBox: `0 0 ${7 * Q + 2 * O} ${7 * Q + 2 * O}`, class: 'tablero cuadrado', role: 'img', 'aria-label': 'Parque de siete por siete con trece dinosaurios' });
    for (const { zona, p } of pt.rec) if (p > 0) for (const z of zona) { const [r, c] = z.split(',').map(Number); svg.append(s('rect', { x: O + (c - 1) * Q, y: O + (r - 1) * Q, width: Q, height: Q, fill: '#eef5e6' })); }
    for (let k = 1; k < 7; k++) svg.append(s('path', { d: `M${O + k * Q} ${O}v${7 * Q}M${O} ${O + k * Q}h${7 * Q}`, stroke: '#bbb', 'stroke-width': 1, 'stroke-dasharray': '2 4' }));
    svg.append(s('rect', { x: O, y: O, width: 7 * Q, height: 7 * Q, fill: 'none', stroke: '#111', 'stroke-width': 5 }));
    for (const z of HERB) { const [r, c] = z.split(',').map(Number), x = O + (c - .5) * Q, y = O + (r - .5) * Q; svg.append(s('ellipse', { cx: x, cy: y + 3, rx: 11, ry: 7, fill: '#fff', stroke: '#111', 'stroke-width': 2 }), s('path', { d: `M${x + 7} ${y}q4 -10 9 -11`, fill: 'none', stroke: '#111', 'stroke-width': 2.4, 'stroke-linecap': 'round' })); }
    for (const z of CARN) { const [r, c] = z.split(',').map(Number), x = O + (c - .5) * Q, y = O + (r - .5) * Q; svg.append(s('path', { d: `M${x - 13} ${y + 9}l6 -19 7 9 7 -9 6 19z`, fill: '#111' })); }
    const linea = k => { const [[a, b], [c, d]] = desdeClave(k); return `M${O + a * Q} ${O + b * Q}L${O + c * Q} ${O + d * Q}`; };
    for (const k of Object.keys(j.v)) svg.append(s('path', { d: linea(k), stroke: '#111', 'stroke-width': 5, 'stroke-linecap': 'round' }));
    for (const k of ARBOL) { const [[a, b], [c, d]] = desdeClave(k); svg.append(s('circle', { cx: O + (a + c) / 2 * Q, cy: O + (b + d) / 2 * Q, r: 7, fill: '#fff', stroke: '#111', 'stroke-width': 1.6 }), s('path', { d: `M${O + (a + c) / 2 * Q - 3} ${O + (b + d) / 2 * Q + 1}q3 -6 6 0`, fill: 'none', stroke: '#111', 'stroke-width': 1.2 })); }
    if (puedo) {
      for (const k of ui.sel) svg.append(s('path', { d: linea(k), stroke: '#1d5bd8', 'stroke-width': 6, 'stroke-linecap': 'round' }));
      for (let x = 0; x <= 7; x++) for (let y = 0; y <= 7; y++) for (const t of ['h', 'v']) {
        const k = `${t},${x},${y}`; if (!interior(k) || j.v[k] || ARBOL.includes(k)) continue;
        svg.append(s('path', { d: linea(k), stroke: 'transparent', 'stroke-width': 18, class: 'toca', onclick: () => { const i = ui.sel.indexOf(k); if (i >= 0) ui.sel.splice(i, 1); else if (ui.sel.length < 4) ui.sel.push(k); ctx.redibuja(); } }));
      }
    }
    const partes = [];
    if (ctx.d) {
      const n = ctx.d[0], us = unidades(V[n]), mini = s('svg', { viewBox: '-4 -4 50 30', width: 75, height: 45, 'aria-hidden': 'true' });
      for (const u of us) mini.append(s('path', { d: `M${u[0][0] * 13} ${u[0][1] * 13}L${u[1][0] * 13} ${u[1][1] * 13}`, stroke: '#111', 'stroke-width': 3, 'stroke-linecap': 'round' }));
      partes.push(h('div', { class: 'tirada' }, h('b', { class: 'gran' }, String(n)), mini, h('small', {}, `Valla ${ctx.ronda} de 10 como mucho` + (ctx.st.ultima ? ' · el gran depredador despierta: es la última.' : '.'))));
    }
    partes.push(svg);
    if (puedo) partes.push(h('div', { class: 'fila' }, valida(j, ctx.d[0], ui.sel) ? boton('Levantar la valla', () => { const e = ui.sel; ui.sel = []; ctx.envia({ t: 'valla', e }); }, 'primario') : null, boton('No cabe: pasar', () => ctx.envia({ t: 'pasa' }))),
      aviso(`Toca los tramos de línea que forman la valla (${ui.sel.length} elegidos). Puedes girarla y voltearla.`));
    partes.push(h('p', { class: 'nota' }, `Óvalo con cuello: herbívoro · corona negra: carnívoro · círculo sobre una línea: árbol (ahí no cabe valla). Recinto solo de herbívoros: 1 → 1, 2 → 3, 3 → 6, 4 o más → 10 · carnívoro solo: 4 · con compañía: 0 · Total ${pt.total}`));
    root.replaceChildren(...partes);
  }
};
export default compartido(def);
