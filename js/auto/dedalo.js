// 27 · Dédalo — tres laberintos lógicos al estilo de Robert Abbott.
import { COL, h, ico, pieza, s } from '../util.js';
import { aro, lateCaja, letra, pulsa, tinta } from '../mano.js';
import { boton, lienzo, pantalla, voz } from './comun.js';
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
    const L = LAB[j.lab], Q = 320 / L.n, O = 12, enMeta = j.pos[0] === L.meta[0] && j.pos[1] === L.meta[1], puedo = !ctx.lectura && !enMeta, js = jugadas(j), svg = lienzo('27' + 'abc'[j.lab], 344, 344, L.nombre), cen = (x, y) => [O + (x + .5) * Q, O + (y + .5) * Q];
    if (j.lab === 0) for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (x !== 4 || y !== 4) { const [cx, cy] = cen(x, y); svg.append(letra(cx, cy + 14, SALTOS[y][x], 40, { titulo: true })); }
    if (!enMeta) for (const [x, y] of js) { const [cx, cy] = cen(x, y); svg.append(lateCaja(cx - Q / 2 + 3, cy - Q / 2 + 3, Q - 6, Q - 6, COL[0], 3)); }
    const [cx, cy] = cen(...j.pos), w = Math.min(Q * .82, 44), lado = j.lab !== 1 ? Q * .17 : 0;
    svg.append(tinta(aro(cx, cy, Q * .43), 3, COL[ctx.asiento] || COL[0]), pieza('teseo', cx + lado, cy + lado, j.lab === 1 ? w * .95 : w * .8));
    if (j.lab === 1) svg.append(s('path', { d: 'M0 -21l7 10h-14z', transform: `translate(${cx} ${cy}) rotate(${j.h * 90})`, fill: COL[0], stroke: '#fffdf6', 'stroke-width': 1.2 }));
    if (puedo) for (const [x, y, r] of js) { const [a, b] = cen(x, y); svg.append(pulsa(a - Q / 2, b - Q / 2, Q, Q, () => ctx.envia({ t: 'ir', x, y, r }))); }
    const REGLA = ['El número que pisas dice cuántas casillas saltas en línea recta.', 'Sigue recto o gira a la derecha; nunca a la izquierda ni media vuelta.', 'Avanza hacia donde apunta la flecha y para en una de otro color.'][j.lab], abajo = [];
    const datos = h('div', { class: 'fila' }, [0, 1, 2].map(i => h('button', { class: 'btn mini' + (j.lab === i ? ' elegido' : ''), type: 'button', disabled: ctx.lectura, onclick: () => ctx.envia({ t: 'lab', i }) }, ['I', 'II', 'III'][i], j.mejor[i] != null ? [ico('visto', 20), String(j.mejor[i])] : null)));
    if (ctx.pie) abajo.push(ctx.pie);
    else abajo.push(voz(enMeta ? j.msg : REGLA, enMeta ? '' : !js.length ? 'Sin salida desde aquí.' : `Llevas ${j.pasos} ${L.unidad}; Ariadna lo hace en ${L.par}.`, !enMeta && !js.length ? 'alerta' : ''), boton(enMeta ? 'Repetir este laberinto' : 'Volver a la entrada', () => ctx.envia({ t: 'entrada' }), enMeta ? 'primario' : ''));
    pantalla(root, { datos, tablero: svg, abajo, alto: 98, cartel: enMeta ? '¡El Minotauro!' : null });
  }
};
export default paralelo(def);
