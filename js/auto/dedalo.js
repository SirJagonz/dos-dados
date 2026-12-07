// 27 · Dédalo — tres laberintos lógicos al estilo de Robert Abbott.
import { h, s } from '../util.js';
import { aviso, boton } from './comun.js';
import { paralelo } from './marcos.js';

const SALTOS = [[3, 2, 1, 1, 1], [4, 2, 4, 1, 4], [2, 1, 1, 1, 1], [3, 2, 2, 4, 3], [3, 1, 2, 2, 2]];
const ABIERTOS = new Set(['0010', '0102', '0111', '0203', '0304', '0405', '0515', '0607', '0717', '1020', '1121', '1213', '1222', '1323', '1424', '1516', '1525', '1626', '1727', '2030', '2122', '2324', '2333', '2434', '2526', '2535', '2737', '3040', '3132', '3141', '3233', '3242', '3343', '3435', '3444', '3536', '3637', '3646', '3747', '4041', '4050', '4151', '4243', '4445', '4454', '4546', '4555', '4647', '5051', '5060', '5152', '5161', '5253', '5262', '5354', '5455', '5464', '5556', '5657', '5767', '6061', '6070', '6162', '6272', '6364', '6373', '6465', '6474', '6566', '6575', '6777', '7071', '7273', '7475', '7576', '7677']);
const FLECHAS = [[4, 2, 3, 3, 4, 6], [1, 1, 4, 6, 2, 4], [2, 4, 4, 6, 6, 7], [0, 7, 5, 2, 6, 7], [2, 5, 6, 0, 5, 5], [1, 0, 7, 1, 0, 0]], COLOR = [[0, 0, 0, 0, 1, 1], [0, 1, 1, 0, 0, 1], [0, 1, 0, 0, 0, 0], [1, 0, 1, 0, 0, 1], [0, 0, 1, 1, 1, 0], [0, 0, 0, 0, 1, 1]];
const D4 = [[0, -1], [1, 0], [0, 1], [-1, 0]], D8 = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
export const LAB = [{ nombre: 'La danza de la grulla', n: 5, ini: [0, 0], meta: [4, 4], par: 10, unidad: 'saltos' }, { nombre: 'El pasillo del toro', n: 8, ini: [3, 7], meta: [4, 3], par: 35, unidad: 'pasos' }, { nombre: 'Los ocho vientos', n: 6, ini: [0, 0], meta: [5, 5], par: 18, unidad: 'movimientos' }];
const paso = (x, y, nx, ny) => ABIERTOS.has(x < nx || y < ny ? `${x}${y}${nx}${ny}` : `${nx}${ny}${x}${y}`);
export function jugadas(j) { // -> lista de [x, y, rumbo]
  const [x, y] = j.pos, L = LAB[j.lab], dentro = (a, b) => a >= 0 && b >= 0 && a < L.n && b < L.n, o = [];
  if (j.lab === 0) { const k = SALTOS[y][x]; for (const [dx, dy] of D4) if (dentro(x + dx * k, y + dy * k)) o.push([x + dx * k, y + dy * k, 0]); }
  else if (j.lab === 1) { for (const r of [j.h, (j.h + 1) % 4]) { const [dx, dy] = D4[r]; if (dentro(x + dx, y + dy) && paso(x, y, x + dx, y + dy)) o.push([x + dx, y + dy, r]); } }
  else { const [dx, dy] = D8[FLECHAS[y][x]]; let a = x + dx, b = y + dy; while (dentro(a, b)) { if ((a === 5 && b === 5) || COLOR[b][a] !== COLOR[y][x]) o.push([a, b, 0]); a += dx; b += dy; } }
  return o;
}
const entra = (j, i) => { j.lab = i; j.pos = [...LAB[i].ini]; j.h = 0; j.pasos = 0; };

const def = {
  n: 27,
  init: () => ({ lab: 0, pos: [0, 0], h: 0, pasos: 0, mejor: [null, null, null], msg: 'Primera prueba.' }),
  resumen: j => `${j.mejor.filter(x => x != null).length}/3 laberintos`,
  apply(j, a) {
    if (a.t === 'lab') { if (![0, 1, 2].includes(a.i)) return false; entra(j, a.i); j.msg = ''; return true; }
    if (a.t === 'entrada') { entra(j, j.lab); j.msg = 'De vuelta en la entrada.'; return true; }
    if (a.t === 'ir') {
      const L = LAB[j.lab]; if (j.pos[0] === L.meta[0] && j.pos[1] === L.meta[1]) return false;
      const m = jugadas(j).find(q => q[0] === a.x && q[1] === a.y && (j.lab !== 1 || q[2] === a.r)); if (!m) return false;
      j.pos = [m[0], m[1]]; j.h = m[2]; j.pasos++; j.msg = '';
      if (m[0] === L.meta[0] && m[1] === L.meta[1]) { j.mejor[j.lab] = j.mejor[j.lab] == null ? j.pasos : Math.min(j.mejor[j.lab], j.pasos); j.msg = `¡El Minotauro! En ${j.pasos} ${L.unidad}; Ariadna lo hace en ${L.par}.`; }
      return true;
    }
    return false;
  },
  render(root, j, ctx) {
    const L = LAB[j.lab], Q = Math.floor(320 / L.n), W = Q * L.n, enMeta = j.pos[0] === L.meta[0] && j.pos[1] === L.meta[1], puedo = !ctx.lectura && !enMeta, js = puedo ? jugadas(j) : jugadas(j);
    const svg = s('svg', { viewBox: `-4 -4 ${W + 8} ${W + 8}`, class: 'tablero cuadrado', role: 'img', 'aria-label': L.nombre });
    for (let y = 0; y < L.n; y++) for (let x = 0; x < L.n; x++) {
      const X = x * Q, Y = y * Q, meta = x === L.meta[0] && y === L.meta[1], dest = !enMeta && js.find(q => q[0] === x && q[1] === y);
      svg.append(s('rect', { x: X, y: Y, width: Q, height: Q, fill: meta ? '#111' : dest ? '#e6f0ff' : '#fff', stroke: j.lab === 1 ? '#ddd' : '#111', 'stroke-width': j.lab === 1 ? .5 : 1 }));
      if (meta) svg.append(s('path', { d: `M${X + Q / 2 - 9} ${Y + Q / 2 - 6}q-7 -1 -7 -9 4 4 9 4zM${X + Q / 2 + 9} ${Y + Q / 2 - 6}q7 -1 7 -9 -4 4 -9 4zM${X + Q / 2 - 8} ${Y + Q / 2 - 7}h16l-2 13q-6 5 -12 0z`, fill: '#fff' }));
      else if (j.lab === 0) svg.append(s('text', { x: X + Q / 2, y: Y + Q / 2 + 9, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700 }, String(SALTOS[y][x])));
      else if (j.lab === 2) svg.append(s('path', { d: 'M0 -15l10 12h-6v17h-8v-17h-6z', transform: `translate(${X + Q / 2} ${Y + Q / 2}) rotate(${FLECHAS[y][x] * 45})`, fill: COLOR[y][x] ? '#111' : '#fff', stroke: '#111', 'stroke-width': 1.7 }));
    }
    if (j.lab === 1) {
      let d = '';
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { if (x < 7 && !paso(x, y, x + 1, y)) d += `M${(x + 1) * Q} ${y * Q}v${Q}`; if (y < 7 && !paso(x, y, x, y + 1)) d += `M${x * Q} ${(y + 1) * Q}h${Q}`; }
      svg.append(s('path', { d, stroke: '#111', 'stroke-width': 3, 'stroke-linecap': 'square' }), s('path', { d: `M${3 * Q} ${W}H0V0h${W}v${W}H${4 * Q}`, fill: 'none', stroke: '#111', 'stroke-width': 4 }));
    } else svg.append(s('rect', { x: 0, y: 0, width: W, height: W, fill: 'none', stroke: '#111', 'stroke-width': 3 }));
    const cx = j.pos[0] * Q + Q / 2, cy = j.pos[1] * Q + Q / 2;
    svg.append(s('circle', { cx, cy, r: Q * .3, fill: 'none', stroke: '#1d5bd8', 'stroke-width': 4 }));
    if (j.lab === 1) svg.append(s('path', { d: `M0 ${-Q * .44}l5 8h-10z`, transform: `translate(${cx} ${cy}) rotate(${j.h * 90})`, fill: '#1d5bd8' }));
    if (puedo) for (const [x, y, r] of js) svg.append(s('rect', { x: x * Q, y: y * Q, width: Q, height: Q, fill: 'transparent', class: 'toca', onclick: () => ctx.envia({ t: 'ir', x, y, r }) }));
    const REGLA = ['El número que pisas dice cuántas casillas exactas avanzas en línea recta: arriba, abajo, izquierda o derecha.', 'Puedes seguir recto o girar a la derecha. Nunca a la izquierda, nunca media vuelta. La flecha azul marca hacia dónde miras.', 'Avanza en la dirección de la flecha que pisas, las casillas que quieras, y detente sobre una flecha del otro color.'][j.lab];
    const partes = [h('div', { class: 'tabs mini' }, [0, 1, 2].map(i => h('button', { class: 'tab', type: 'button', 'aria-selected': j.lab === i ? 'true' : 'false', disabled: ctx.lectura, onclick: () => ctx.envia({ t: 'lab', i }) }, ['I', 'II', 'III'][i] + (j.mejor[i] != null ? ' ✓' : '')))),
      h('div', { class: 'roles' }, h('span', {}, L.nombre), h('span', {}, `${j.pasos} ${L.unidad} · Ariadna: ${L.par}` + (j.mejor[j.lab] != null ? ` · tu marca: ${j.mejor[j.lab]}` : ''))), svg, h('p', { class: 'nota' }, REGLA + ' Las casillas azuladas son adonde puedes ir ahora.')];
    if (j.msg) partes.push(aviso(j.msg, enMeta ? 'fin' : ''));
    if (!ctx.lectura) { if (!enMeta && !js.length) partes.push(aviso('Sin salida desde aquí.', 'alerta')); partes.push(boton(enMeta ? 'Repetir este laberinto' : 'Volver a la entrada', () => ctx.envia({ t: 'entrada' }))); }
    root.replaceChildren(...partes);
  }
};
export default paralelo(def);
