// 22 · Hoyo en la Luna — golf de dados en tres hoyos, basado en Paper Apps Golf.
import { h, s, dado, caraDado } from '../util.js';
import { aviso, boton } from './comun.js';
import { paralelo } from './marcos.js';

export const HOYOS = [
  ['......................', '..##.....oo.......~~..', '....cccccc....ccc...#.', 'T..cccccccc..ccccc..H.', '....cccc....o..ccc....', '..o.......##......o...', '..........~~..........'],
  ['T...ccc....##.........', '...ccccc...##..oo.....', '....ccc.....~~~.......', '..o.........~~~..ccc..', '......##.......ccccc..', '.....###..oo...ccc..H.', '...................#..'],
  ['........~~......o.....', '.cc.....~~..ccc....##.', 'Tccc.......ccccc...H..', '.cc...##....ccc.......', '......##.o........o...', '...o......~~..cc......', '..........~~..........']];
const NOM = ['Mar de la Calma', 'Paso de las Grietas', 'Cráter del Águila'], PAR = [4, 5, 5], DIRS = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
const d6 = x => Number.isInteger(x) && x >= 1 && x <= 6;
const busca = (g, ch) => { for (let y = 0; y < g.length; y++) { const x = g[y].indexOf(ch); if (x >= 0) return [x, y]; } };
const terr = (g, [x, y]) => (y < 0 || y >= g.length || x < 0 || x >= g[0].length ? null : g[y][x]);
export function valores(j) { // distancias permitidas con la tirada, según el terreno que pisas
  if (!j.d) return []; const t = terr(HOYOS[j.hoyo], j.pos), [a, b] = j.d;
  return [...new Set(t === 'o' ? [Math.min(a, b)] : t === 'c' ? [a, b, a + b] : [a, b])];
}
export const cae = (j, dx, dy, n) => { const p = [j.pos[0] + dx * n, j.pos[1] + dy * n], t = terr(HOYOS[j.hoyo], p); return t == null || t === '#' ? null : p; };
const total = j => j.golpes.reduce((a, b) => a + b, 0);
const rango = p => (p <= 12 ? 'Leyenda lunar' : p <= 14 ? 'Profesional' : p <= 16 ? 'Aficionado' : 'Turista');
function golpe(j, p, txt) {
  const g = HOYOS[j.hoyo], t = terr(g, p);
  j.d = null;
  if (t === '~') { j.golpes[j.hoyo] += 2; j.msg = txt + ' Cae en una grieta: vuelve atrás y +1 golpe.'; return; }
  j.pos = p; j.golpes[j.hoyo]++;
  if (t === 'H') {
    j.msg = `¡Embocada en ${j.golpes[j.hoyo]} (par ${PAR[j.hoyo]})!`;
    if (j.hoyo === 2) { j.fase = 'fin'; j.msg += ` Total ${total(j)} (par 14): ${rango(total(j))}.`; } else { j.hoyo++; j.pos = busca(HOYOS[j.hoyo], 'T'); j.rep = true; }
  } else j.msg = txt;
}

const def = {
  n: 22,
  init: () => ({ hoyo: 0, pos: busca(HOYOS[0], 'T'), golpes: [0, 0, 0], rep: true, d: null, fase: 'juega', msg: 'Hoyo 1: Mar de la Calma, par 4.' }),
  resumen: j => (j.fase === 'fin' ? `Total ${total(j)}` : `Hoyo ${j.hoyo + 1} · lleva ${total(j)}`),
  apply(j, a) {
    if (j.fase === 'fin') return false;
    const dir = DIRS.some(([x, y]) => x === a.dx && y === a.dy);
    if (a.t === 'tira') { if (j.d || !Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false; j.d = a.d; j.msg = ''; return true; }
    if (a.t === 'repite') { if (!j.d || !j.rep || !Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false; j.rep = false; j.d = a.d; j.msg = 'Baja gravedad: repites la tirada.'; return true; }
    if (a.t === 'putt') { if (!dir) return false; const p = cae(j, a.dx, a.dy, 1); if (!p) return false; golpe(j, p, 'Putt.'); return true; }
    if (a.t === 'golpe') { if (!dir || !valores(j).includes(a.n)) return false; const p = cae(j, a.dx, a.dy, a.n); if (!p) return false; golpe(j, p, `Vuela ${a.n}.`); return true; }
    return false;
  },
  render(root, j, ctx) {
    const g = HOYOS[j.hoyo], Q = 16, W = 22, ui = ctx.ui, puedo = !ctx.lectura && j.fase !== 'fin';
    const vals = puedo ? valores(j) : []; if (!vals.includes(ui.n)) ui.n = vals[0] ?? null;
    const svg = s('svg', { viewBox: `-1 -1 ${W * Q + 2} ${7 * Q + 2}`, class: 'tablero', role: 'img', 'aria-label': `Hoyo ${j.hoyo + 1}: cuadrícula de veintidós por siete` });
    const dest = new Map();
    if (puedo) { for (const [dx, dy] of DIRS) { const p = cae(j, dx, dy, 1); if (p) dest.set(p.join(), { t: 'putt', dx, dy }); } if (ui.n) for (const [dx, dy] of DIRS) { const p = cae(j, dx, dy, ui.n); if (p) dest.set(p.join(), { t: 'golpe', dx, dy, n: ui.n }); } }
    for (let y = 0; y < 7; y++) for (let x = 0; x < W; x++) {
      const t = g[y][x], X = x * Q, Y = y * Q, d = dest.get(x + ',' + y);
      svg.append(s('rect', { x: X, y: Y, width: Q, height: Q, fill: t === '#' ? '#111' : t === 'c' ? '#e2e2e2' : '#fff', stroke: '#999', 'stroke-width': .4 }));
      if (t === 'o') svg.append(s('circle', { cx: X + Q / 2, cy: Y + Q / 2, r: 5.5, fill: 'none', stroke: '#111', 'stroke-width': 1.3 }));
      if (t === '~') svg.append(s('path', { d: `M${X + 2} ${Y + 5}l4 3 -3 3 5 3`, fill: 'none', stroke: '#111', 'stroke-width': 1.5 }));
      if (t === 'H') svg.append(s('path', { d: `M${X + 6} ${Y + 14}v-12l7 3 -7 3`, fill: '#111', stroke: '#111', 'stroke-width': 1.2 }));
      if (t === 'T') svg.append(s('rect', { x: X + 4, y: Y + 4, width: Q - 8, height: Q - 8, fill: 'none', stroke: '#111', 'stroke-width': 1.2 }));
      if (d) svg.append(s('circle', { cx: X + Q / 2, cy: Y + Q / 2, r: d.t === 'putt' ? 3 : 5, fill: d.t === 'putt' ? 'none' : '#1d5bd8', stroke: '#1d5bd8', 'stroke-width': 1.5 }), s('rect', { x: X, y: Y, width: Q, height: Q, fill: 'transparent', class: 'toca', onclick: () => ctx.envia(d) }));
    }
    svg.append(s('circle', { cx: j.pos[0] * Q + Q / 2, cy: j.pos[1] * Q + Q / 2, r: 5, fill: '#d43a2f', stroke: '#fff', 'stroke-width': 1.5 }));
    const caja = h('div', { class: 'hscroll' }, svg); svg.style.width = '620px'; svg.style.maxWidth = 'none';
    requestAnimationFrame(() => { caja.scrollLeft = Math.max(0, (j.pos[0] + .5) / W * 620 - caja.clientWidth / 2); });
    const partes = [h('div', { class: 'panel' }, ...[0, 1, 2].map(i => h('div', { class: 'dato' }, h('small', {}, `Hoyo ${i + 1} · par ${PAR[i]}`), h('b', {}, i <= j.hoyo ? String(j.golpes[i]) : '—'))), h('div', { class: 'dato' }, h('small', {}, 'Total'), h('b', {}, String(total(j)))), h('div', { class: 'dato' }, h('small', {}, 'Repetir'), h('b', {}, j.rep ? 'sí' : 'no'))),
      h('p', { class: 'nota' }, `Hoyo ${j.hoyo + 1}: ${NOM[j.hoyo]}. Punto rojo: tu bola. Gris: pista (vale también la suma). Círculo: cráter (solo el dado menor). Negro: roca. Zigzag: grieta. Bandera: el hoyo. Desliza el campo a los lados.`), caja];
    if (j.d) partes.push(h('div', { class: 'tirada' }, caraDado(j.d[0], 36), caraDado(j.d[1], 36), ...vals.map(v => h('button', { class: 'btn mini' + (ui.n === v ? ' primario' : ''), type: 'button', onclick: () => { ui.n = v; ctx.redibuja(); } }, `Volar ${v}`))));
    if (j.msg) partes.push(aviso(j.msg, j.fase === 'fin' ? 'fin' : ''));
    if (j.fase === 'fin') partes.push(ctx.otra());
    else if (puedo) partes.push(h('div', { class: 'fila' }, !j.d ? boton('Tirar 2 dados', () => ctx.envia({ t: 'tira', d: [dado(), dado()] }), 'primario') : null, j.d && j.rep ? boton('Baja gravedad: repetir tirada', () => ctx.envia({ t: 'repite', d: [dado(), dado()] })) : null),
      aviso(j.d ? 'Toca dónde cae la bola: punto lleno, vuelo con el valor elegido; punto hueco, putt de 1 casilla.' : 'Tira los dados, o haz un putt tocando un punto hueco junto a la bola.'));
    root.replaceChildren(...partes.filter(Boolean));
  }
};
export default paralelo(def);
