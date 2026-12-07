// 02 · Reinos de Tinta — cartografía a golpe de dado: una tirada común, un mapa por jugador.
import { h, s } from '../util.js';
import { aviso, boton } from './comun.js';
import { compartido } from './marcos.js';

const N = 8, MONT = [[2, 1], [5, 2], [1, 5], [6, 5]];
export const TERR = { 1: ['B'], 2: ['C'], 3: ['A'], 4: ['V'], 5: ['B', 'C'], 6: ['A', 'V'] }, NOM = { B: 'Bosque', C: 'Campo', A: 'Agua', V: 'Aldea', M: 'Montaña', X: 'Ceniza' };
const FORMAS = { 1: [[[0, 0]]], 2: [[[0, 0], [1, 0]]], 3: [[[0, 0], [1, 0], [0, 1]]], 4: [[[0, 0], [1, 0], [2, 0]]], 5: [[[0, 0], [1, 0], [0, 1], [1, 1]]], 6: [[[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]]] };
const norma = pts => { const mx = Math.min(...pts.map(p => p[0])), my = Math.min(...pts.map(p => p[1])); return pts.map(p => (p[0] - mx) + ',' + (p[1] - my)).sort().join(' '); };
function orienta(sh) { const out = new Set(); for (const flip of [0, 1]) { let pts = sh.map(([x, y]) => (flip ? [-x, y] : [x, y])); for (let i = 0; i < 4; i++) { pts = pts.map(([x, y]) => [y, -x]); out.add(norma(pts)); } } return out; }
export const ORI = Object.fromEntries(Object.entries(FORMAS).map(([k, v]) => [k, new Set(v.flatMap(sh => [...orienta(sh)]))]));
const vec = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N);
function grupos(g, t) {
  const visto = new Set(), out = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x] === t && !visto.has(x + ',' + y)) {
    const pila = [[x, y]], gr = []; visto.add(x + ',' + y);
    while (pila.length) { const p = pila.pop(); gr.push(p); for (const q of vec(...p)) if (g[q[1]][q[0]] === t && !visto.has(q.join())) { visto.add(q.join()); pila.push(q); } }
    out.push(gr);
  }
  return out;
}
export function puntua(g) {
  const bos = 4 * grupos(g, 'B').filter(x => x.length >= 4).length;
  let campo = 0, aldea = 0, vac = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const c = g[y][x], v = vec(x, y).map(q => g[q[1]][q[0]]);
    if (c === 'C' && v.includes('A')) campo++;
    if (c === 'V') aldea += ['B', 'C', 'A', 'M'].filter(t => v.includes(t)).length;
    if (c === '.' || c === 'X') vac--;
  }
  const rio = grupos(g, 'A').some(gr => { const xs = gr.map(p => p[0]), ys = gr.map(p => p[1]); return (xs.includes(0) && xs.includes(N - 1)) || (ys.includes(0) && ys.includes(N - 1)); }) ? 8 : 0;
  const mont = 3 * MONT.filter(([x, y]) => vec(x, y).every(q => 'BCAVM'.includes(g[q[1]][q[0]]))).length;
  return { bos, campo, rio, aldea, mont, vac, total: bos + campo + rio + aldea + mont + vac };
}
const libres = g => { const o = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x] === '.') o.push([x, y]); return o; };
const tocaMont = (g, x, y) => vec(x, y).some(q => g[q[1]][q[0]] === 'M');

const GLIFO = {
  M: (x, y) => s('path', { d: `M${x - 12} ${y + 10}l12 -22 12 22z`, fill: '#111' }),
  B: (x, y) => s('g', {}, s('circle', { cx: x, cy: y - 4, r: 8, fill: '#fff', stroke: '#111', 'stroke-width': 2 }), s('path', { d: `M${x} ${y + 4}v8`, stroke: '#111', 'stroke-width': 2.4 })),
  C: (x, y) => s('path', { d: `M${x - 10} ${y - 6}h20M${x - 10} ${y}h20M${x - 10} ${y + 6}h20`, stroke: '#111', 'stroke-width': 1.8 }),
  A: (x, y) => s('path', { d: `M${x - 11} ${y - 4}q5.5 -6 11 0t11 0M${x - 11} ${y + 5}q5.5 -6 11 0t11 0`, fill: 'none', stroke: '#111', 'stroke-width': 2 }),
  V: (x, y) => s('path', { d: `M${x - 9} ${y + 10}v-11l9 -9 9 9v11z`, fill: '#fff', stroke: '#111', 'stroke-width': 2 }),
  X: (x, y) => s('path', { d: `M${x - 8} ${y - 8}l16 16M${x + 8} ${y - 8}l-16 16`, stroke: '#111', 'stroke-width': 2.6 })
};
function mapa(g, { sel = [], toca = null, peq = false }) {
  const Q = 40, svg = s('svg', { viewBox: `-2 -2 ${N * Q + 4} ${N * Q + 4}`, class: 'tablero cuadrado' + (peq ? ' peq' : ''), role: 'img', 'aria-label': 'Mapa de ocho por ocho casillas' });
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const c = g[y][x], on = sel.some(p => p[0] === x && p[1] === y);
    svg.append(s('rect', { x: x * Q, y: y * Q, width: Q, height: Q, fill: on ? '#cfe0ff' : c === 'X' ? '#ddd' : '#fff', stroke: '#111', 'stroke-width': .8 }));
    if (GLIFO[c]) svg.append(GLIFO[c](x * Q + Q / 2, y * Q + Q / 2));
    if (toca && c === '.') svg.append(s('rect', { x: x * Q, y: y * Q, width: Q, height: Q, fill: 'transparent', class: 'toca', onclick: () => toca(x, y) }));
  }
  svg.append(s('rect', { x: 0, y: 0, width: N * Q, height: N * Q, fill: 'none', stroke: '#111', 'stroke-width': 3 }));
  return svg;
}

const def = {
  n: 2, rondas: 18, dados: 2,
  init: () => { const g = Array.from({ length: N }, () => Array(N).fill('.')); for (const [x, y] of MONT) g[y][x] = 'M'; return { g, quema: false }; },
  total: j => puntua(j.g).total,
  rango: p => (p >= 55 ? 'Leyenda.' : p >= 45 ? 'Cartógrafo Real.' : p >= 35 ? 'Agrimensor.' : 'Aprendiz.'),
  alTirar(st) { const dob = st.d[0] === st.d[1]; for (const i of [0, 1]) st.j[i].quema = dob && st.dentro[i] && libres(st.j[i].g).length > 0; },
  apply(st, seat, a) {
    const dos = st.dentro[0] && st.dentro[1], yo = st.j[seat];
    if (a.t === 'quema') {
      const j = st.j[dos ? 1 - seat : seat];
      if (!j.quema || !Number.isInteger(a.x) || !Number.isInteger(a.y) || !j.g[a.y] || j.g[a.y][a.x] !== '.') return false;
      if (!dos && !tocaMont(j.g, a.x, a.y) && libres(j.g).some(([x, y]) => tocaMont(j.g, x, y))) return false;
      j.g[a.y][a.x] = 'X'; j.quema = false; return true;
    }
    if (st.hecho[seat] || yo.quema) return false;
    if (a.t === 'pasa') return 'fin';
    if (a.t === 'dibuja') {
      if ((a.f !== 0 && a.f !== 1) || !Array.isArray(a.c) || !a.c.length || a.c.length > 4) return false;
      const forma = st.d[a.f], terr = st.d[1 - a.f];
      if (!TERR[terr].includes(a.t2) || !a.c.every(p => Array.isArray(p) && yo.g[p[1]] && yo.g[p[1]][p[0]] === '.') || new Set(a.c.map(p => p.join())).size !== a.c.length || !ORI[forma].has(norma(a.c))) return false;
      for (const [x, y] of a.c) yo.g[y][x] = a.t2;
      return 'fin';
    }
    return false;
  },
  render(root, j, ctx) {
    const partes = [], ui = ctx.ui, p = puntua(j.g), st = ctx.st;
    if (ctx.d) partes.push(h('div', { class: 'tirada' }, ...ctx.d.map((x, i) => h('span', { class: 'dadoinfo' }, h('b', {}, String(x)), h('small', {}, `terreno: ${TERR[x].map(t => NOM[t]).join(' o ')} · forma: ${[, '1 casilla', '2 en línea', '3 en L', '3 en línea', 'cuadrado 2×2', 'T o S de 4'][x]}`)))));
    const rival = ctx.yo != null ? st.j[1 - ctx.yo] : null;
    if (ctx.propia && ctx.dos && rival && rival.quema) {
      partes.push(aviso(`¡Dobles! El dragón: toca la casilla que arde en el mapa de ${ctx.nombre(1 - ctx.yo)}.`, 'alerta'), mapa(rival.g, { toca: (x, y) => ctx.envia({ t: 'quema', x, y }), peq: true }));
    }
    const puedo = ctx.propia && !ctx.lectura;
    if (puedo && j.quema) {
      if (ctx.dos) partes.push(aviso('¡Dobles! Tu rival está eligiendo qué casilla de tu mapa arde.'), mapa(j.g, {}));
      else partes.push(aviso('¡Dobles! El dragón quema una casilla libre: tócala (junto a una montaña si se puede).', 'alerta'), mapa(j.g, { toca: (x, y) => ctx.envia({ t: 'quema', x, y }) }));
    } else if (puedo) {
      if (ui.ronda !== ctx.ronda) { ui.ronda = ctx.ronda; ui.f = 0; ui.sel = []; ui.t2 = null; }
      const forma = ctx.d[ui.f], terrs = TERR[ctx.d[1 - ui.f]]; if (!terrs.includes(ui.t2)) ui.t2 = terrs[0];
      const ok = ui.sel.length > 0 && ORI[forma].has(norma(ui.sel));
      partes.push(h('div', { class: 'fila' }, ctx.d[0] !== ctx.d[1] ? boton(`Cambiar: forma con el ${ctx.d[1 - ui.f]}`, () => { ui.f = 1 - ui.f; ui.sel = []; ctx.redibuja(); }) : null,
        ...terrs.map(t => h('button', { class: 'btn' + (ui.t2 === t ? ' primario' : ''), type: 'button', onclick: () => { ui.t2 = t; ctx.redibuja(); } }, NOM[t]))),
        aviso(`Forma del ${forma}, terreno ${NOM[ui.t2]}: toca las casillas (${ui.sel.length} elegidas).`),
        mapa(j.g, { sel: ui.sel, toca: (x, y) => { const i = ui.sel.findIndex(q => q[0] === x && q[1] === y); if (i >= 0) ui.sel.splice(i, 1); else if (ui.sel.length < 4) ui.sel.push([x, y]); ctx.redibuja(); } }),
        h('div', { class: 'fila' }, ok ? boton('Dibujar', () => { const c = ui.sel; ui.sel = []; ctx.envia({ t: 'dibuja', f: ui.f, t2: ui.t2, c }); }, 'primario') : null, boton('Pasar', () => ctx.envia({ t: 'pasa' }))));
    } else partes.push(mapa(j.g, {}));
    partes.push(h('p', { class: 'nota' }, `Bosques ${p.bos} · Campos ${p.campo} · Gran Río ${p.rio} · Aldeas ${p.aldea} · Montañas ${p.mont} · Vacías y ceniza ${p.vac} · Total ${p.total}`));
    root.replaceChildren(...partes);
  }
};
export default compartido(def);
export { def as reinosDef };
