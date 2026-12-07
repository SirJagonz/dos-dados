// 09 · Raíles del Oeste — 30 Rails: treinta tramos para unir cuatro estaciones con la mina.
import { h, s } from '../util.js';
import { aviso, boton } from './comun.js';
import { compartido } from './marcos.js';

const MONT = ['1,4', '2,1', '3,5', '5,2', '6,6'], MINA = '4,3', EST = [['N', 1, 2, 0], ['E', 3, 6, 1], ['S', 6, 5, 2], ['O', 4, 1, 3]]; // nombre, fila, columna, lado por el que sale
export const GRUPOS = { 1: [[0, 2]], 2: [[2, 1]], 3: [[2, 1], [0, 3]], 4: [[0, 2], [1, 3]], 5: [[3, 1, 2]] }, NOMBRE = { 1: 'Recta', 2: 'Curva', 3: 'Doble curva', 4: 'Cruce', 5: 'Desvío', 6: 'A elegir' };
const DELTA = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const grupos = t => GRUPOS[t.p].map(g => g.map(l => (l + t.rot) % 4));
const libre = (j, r, c) => r >= 1 && r <= 6 && c >= 1 && c <= 6 && !MONT.includes(r + ',' + c) && r + ',' + c !== MINA && !j.g[r + ',' + c];
const lineaLlena = (j, n) => ![1, 2, 3, 4, 5, 6].some(k => libre(j, n, k) || libre(j, k, n));
export function puntua(j) {
  const padre = {}, raiz = x => (padre[x] === x ? x : (padre[x] = raiz(padre[x]))), une = (a, b) => { padre[raiz(a)] = raiz(b); }, nodo = x => { if (!(x in padre)) padre[x] = x; return x; };
  const salida = (r, c, lado) => { const k = r + ',' + c; if (k === MINA) return nodo('mina'); const t = j.g[k]; if (!t) return null; const i = grupos(t).findIndex(g => g.includes(lado)); return i < 0 ? null : nodo(k + '#' + i); };
  nodo('mina');
  for (let r = 1; r <= 6; r++) for (let c = 1; c <= 6; c++) for (const lado of [1, 2]) {
    const a = salida(r, c, lado), b = salida(r + DELTA[lado][0], c + DELTA[lado][1], (lado + 2) % 4);
    if (a && b) une(a, b);
  }
  const est = EST.map(([, r, c, lado]) => { const x = salida(r, c, lado); return x ? raiz(x) : null; });
  const conMina = est.filter(x => x && x === raiz('mina')).length;
  let parejas = 0; for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) if (est[a] && est[a] === est[b]) parejas++;
  return { conMina, parejas, total: 4 * conMina + 2 * parejas };
}
function dibuja(svg, t, x, y, Q, color = '#111') {
  const m = [[x + Q / 2, y], [x + Q, y + Q / 2], [x + Q / 2, y + Q], [x, y + Q / 2]], cx = x + Q / 2, cy = y + Q / 2;
  for (const g of grupos(t)) {
    let d;
    if (g.length === 3) d = g.map(l => `M${m[l][0]} ${m[l][1]}L${cx} ${cy}`).join('');
    else if ((g[0] + 2) % 4 === g[1]) d = `M${m[g[0]][0]} ${m[g[0]][1]}L${m[g[1]][0]} ${m[g[1]][1]}`;
    else d = `M${m[g[0]][0]} ${m[g[0]][1]}Q${cx} ${cy} ${m[g[1]][0]} ${m[g[1]][1]}`;
    svg.append(s('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 9 }), s('path', { d, fill: 'none', stroke: color, 'stroke-width': 4, 'stroke-linecap': 'round' }));
  }
}

const def = {
  n: 9, rondas: 30, dados: 2,
  init: () => ({ g: {}, din: 2 }),
  total: j => puntua(j).total,
  rango: p => (p >= 24 ? 'Magnate.' : p >= 16 ? 'Ingeniero.' : p >= 8 ? 'Capataz.' : 'Peón de vía.'),
  apply(st, seat, a) {
    const j = st.j[seat];
    if (a.t !== 'pon' || st.hecho[seat] || (a.f !== 0 && a.f !== 1) || ![0, 1, 2, 3].includes(a.rot)) return false;
    const tramo = st.d[a.f], pos = st.d[1 - a.f], p = tramo === 6 ? a.p : tramo;
    if (![1, 2, 3, 4, 5].includes(p) || !libre(j, a.r, a.c)) return false;
    if (a.r !== pos && a.c !== pos && !lineaLlena(j, pos)) { if (!a.din || j.din < 1) return false; j.din--; }
    j.g[a.r + ',' + a.c] = { p, rot: a.rot }; return 'fin';
  },
  render(root, j, ctx) {
    const Q = 50, O = 26, ui = ctx.ui, puedo = ctx.propia && !ctx.lectura, pt = puntua(j);
    if (puedo && ui.ronda !== ctx.ronda) { ui.ronda = ctx.ronda; ui.f = 0; ui.rot = 0; ui.cel = null; ui.din = false; ui.p = 1; }
    const tramo = puedo ? ctx.d[ui.f] : null, pos = puedo ? ctx.d[1 - ui.f] : null, pieza = tramo === 6 ? ui.p : tramo, llena = puedo && lineaLlena(j, pos);
    const svg = s('svg', { viewBox: `0 0 ${6 * Q + 2 * O} ${6 * Q + 2 * O}`, class: 'tablero cuadrado', role: 'img', 'aria-label': 'Mapa de seis por seis con montañas, mina y cuatro estaciones' });
    for (let k = 1; k <= 6; k++) svg.append(s('text', { x: O + (k - .5) * Q, y: 12, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#777' }, String(k)), s('text', { x: 8, y: O + (k - .5) * Q + 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#777' }, String(k)));
    for (let r = 1; r <= 6; r++) for (let c = 1; c <= 6; c++) {
      const x = O + (c - 1) * Q, y = O + (r - 1) * Q, k = r + ',' + c, ok = puedo && libre(j, r, c) && (ui.din || llena || r === pos || c === pos), sel = puedo && ui.cel === k;
      svg.append(s('rect', { x, y, width: Q, height: Q, fill: sel ? '#cfe0ff' : ok ? '#f3f7ff' : '#fff', stroke: '#111', 'stroke-width': 1 }));
      if (MONT.includes(k)) svg.append(s('path', { d: `M${x + 8} ${y + Q - 10}l${Q / 2 - 8} -${Q - 22} ${Q / 2 - 8} ${Q - 22}z`, fill: '#111' }));
      else if (k === MINA) svg.append(s('rect', { x: x + 9, y: y + 9, width: Q - 18, height: Q - 18, fill: '#111' }), s('text', { x: x + Q / 2, y: y + Q / 2 + 4, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#fff' }, 'MINA'));
      else if (j.g[k]) dibuja(svg, j.g[k], x, y, Q);
      else if (sel) dibuja(svg, { p: pieza, rot: ui.rot }, x, y, Q, '#1d5bd8');
      if (ok) svg.append(s('rect', { x, y, width: Q, height: Q, fill: 'transparent', class: 'toca', onclick: () => { ui.cel = k; ctx.redibuja(); } }));
    }
    for (const [nom, r, c, lado] of EST) { const x = O + (c - .5) * Q + DELTA[lado][1] * (Q / 2 + 13), y = O + (r - .5) * Q + DELTA[lado][0] * (Q / 2 + 13); svg.append(s('rect', { x: x - 11, y: y - 11, width: 22, height: 22, fill: '#fff', stroke: '#111', 'stroke-width': 2.5 }), s('text', { x, y: y + 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700 }, nom)); }
    const partes = [];
    if (puedo) {
      partes.push(h('div', { class: 'tirada' }, h('span', { class: 'dadoinfo' }, h('b', {}, String(tramo)), h('small', {}, 'Tramo: ' + NOMBRE[tramo])), h('span', { class: 'dadoinfo' }, h('b', {}, String(pos)), h('small', {}, llena ? 'Fila y columna llenas: donde quieras' : `Posición: fila ${pos} o columna ${pos}`))),
        h('div', { class: 'fila' }, ctx.d[0] !== ctx.d[1] ? boton('Intercambiar dados', () => { ui.f = 1 - ui.f; ui.cel = null; ctx.redibuja(); }) : null, boton('Girar', () => { ui.rot = (ui.rot + 1) % 4; ctx.redibuja(); }),
          j.din > 0 ? h('button', { class: 'btn' + (ui.din ? ' primario' : ''), type: 'button', onclick: () => { ui.din = !ui.din; ui.cel = null; ctx.redibuja(); } }, `Dinamita (${j.din})`) : null,
          ...(tramo === 6 ? [1, 2, 3, 4, 5].map(p => h('button', { class: 'btn mini' + (ui.p === p ? ' primario' : ''), type: 'button', onclick: () => { ui.p = p; ctx.redibuja(); } }, NOMBRE[p])) : [])));
    }
    partes.push(svg);
    if (puedo) {
      const [r, c] = ui.cel ? ui.cel.split(',').map(Number) : [0, 0];
      partes.push(ui.cel ? boton('Colocar el tramo', () => { const act = { t: 'pon', f: ui.f, r, c, p: ui.p, rot: ui.rot, din: ui.din && r !== pos && c !== pos }; ui.cel = null; ctx.envia(act); }, 'primario') : aviso('Toca una casilla marcada; gira el tramo antes de colocarlo.'));
    }
    partes.push(h('p', { class: 'nota' }, `Estaciones unidas a la mina: ${pt.conMina} (×4) · Parejas de estaciones unidas: ${pt.parejas} (×2) · Total ${pt.total}`));
    root.replaceChildren(...partes);
  }
};
export default compartido(def);
