// 10 · Cercado Jurásico — 13 Sheep: diez vallas como mucho para separar a trece dinosaurios.
import { COL, caraDado, h, s } from '../util.js';
import { linea, mancha, tinta } from '../mano.js';
import { boton, fila, lienzo, pantalla, voz } from './comun.js';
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
    const Q = 47, O = 7.5, ui = ctx.ui, puedo = ctx.propia && !ctx.lectura, pt = puntua(j), P = (a, b) => [O + a * Q, O + b * Q];
    if (puedo && ui.ronda !== ctx.ronda) { ui.ronda = ctx.ronda; ui.sel = []; }
    const svg = lienzo('10', 344, 344, 'Parque de siete por siete con trece dinosaurios');
    const cerca = (k, col, borde) => { const [[a, b], [c, d]] = desdeClave(k), [x1, y1] = P(a, b), [x2, y2] = P(c, d), g = s('g', { 'pointer-events': 'none' }, tinta(linea(x1, y1, x2, y2), 7.5, borde), tinta(linea(x1, y1, x2, y2), 4.4, col)); for (const f of [0, .5, 1]) g.append(s('circle', { cx: x1 + (x2 - x1) * f, cy: y1 + (y2 - y1) * f, r: 4.2, fill: col, stroke: borde, 'stroke-width': 1.7 })); return g; };
    if (Object.keys(j.v).length) for (const { zona, p } of pt.rec) if (p > 0) { for (const z of zona) { const [r, c] = z.split(',').map(Number), [x, y] = P(c - 1, r - 1); svg.append(mancha(x + 2, y + 2, Q - 4, Q - 4, '#f2c84b', .34)); } }
    for (const k of Object.keys(j.v)) svg.append(cerca(k, '#c08a55', '#3d2817'));
    if (puedo) {
      for (const k of ui.sel) svg.append(cerca(k, '#9db9ee', COL[0]));
      for (let x = 0; x <= 7; x++) for (let y = 0; y <= 7; y++) for (const t of ['h', 'v']) {
        const k = `${t},${x},${y}`; if (!interior(k) || j.v[k] || ARBOL.includes(k)) continue; const [[a, b], [c, d]] = desdeClave(k), [x1, y1] = P(a, b), [x2, y2] = P(c, d);
        svg.append(s('path', { d: `M${x1 + (x2 - x1) * .1} ${y1 + (y2 - y1) * .1}L${x1 + (x2 - x1) * .9} ${y1 + (y2 - y1) * .9}`, stroke: 'transparent', 'stroke-width': 22, class: 'toca', onclick: () => { const i = ui.sel.indexOf(k); if (i >= 0) ui.sel.splice(i, 1); else if (ui.sel.length < 4) ui.sel.push(k); ctx.redibuja(); } }));
      }
    }
    const abajo = [];
    if (ctx.pie) abajo.push(ctx.pie);
    else if (puedo) {
      const n = ctx.d[0], mini = s('svg', { viewBox: '-5 -5 50 36', width: 66, height: 46, 'aria-hidden': 'true' }); for (const u of unidades(V[n])) mini.append(tinta(linea(u[0][0] * 13, u[0][1] * 13, u[1][0] * 13, u[1][1] * 13), 4.4, '#7c5636'), s('circle', { cx: u[0][0] * 13, cy: u[0][1] * 13, r: 2.8, fill: '#3d2817' }), s('circle', { cx: u[1][0] * 13, cy: u[1][1] * 13, r: 2.8, fill: '#3d2817' }));
      abajo.push(h('div', { class: 'habla' }, h('span', { class: 'dados' }, caraDado(n, 40)), mini, voz(ctx.st.ultima ? '¡Es la última valla!' : '', 'Toca las líneas que forman esta valla; puedes girarla y voltearla.')),
        fila(h('button', { class: 'btn primario', type: 'button', disabled: !valida(j, n, ui.sel), onclick: () => { const e = ui.sel; ui.sel = []; ctx.envia({ t: 'valla', e }); } }, 'Levantar la valla'), boton('No cabe: pasar', () => ctx.envia({ t: 'pasa' }))));
    }
    pantalla(root, { tablero: svg, abajo, alto: 102, cartel: ctx.cartel });
  }
};
export default compartido(def);
