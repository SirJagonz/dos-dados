// 09 · Raíles del Oeste — 30 Rails: treinta tramos para unir cuatro estaciones con la mina.
import { COL, caraDado, h, ico, pieza, s } from '../util.js';
import { letra, mancha, marco, pulsa, tinta } from '../mano.js';
import { boton, cambio, fila, lienzo, pantalla, tira, voz } from './comun.js';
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
    const Q = 50, O = 22, ui = ctx.ui, puedo = ctx.propia && !ctx.lectura, pt = puntua(j);
    if (puedo && ui.ronda !== ctx.ronda) { ui.ronda = ctx.ronda; ui.f = 0; ui.rot = 0; ui.cel = null; ui.din = false; ui.p = 1; }
    const tramo = puedo ? ctx.d[ui.f] : null, pos = puedo ? ctx.d[1 - ui.f] : null, pz = tramo === 6 ? ui.p : tramo, llena = puedo && lineaLlena(j, pos);
    const svg = lienzo('09', 344, 344, 'Mapa de seis por seis con montañas, mina y cuatro estaciones'), cen = (r, c) => [O + (c - .5) * Q, O + (r - .5) * Q];
    for (let k = 1; k <= 6; k++) svg.append(letra(cen(1, k)[0] + (k === 2 ? 18 : 0), 17, k, 14, { titulo: true, color: k === pos ? COL[0] : '#5a3a20' }), letra(10, cen(k, 1)[1] + (k === 4 ? 20 : 5), k, 14, { titulo: true, color: k === pos ? COL[0] : '#5a3a20' }));
    for (let r = 1; r <= 6; r++) for (let c = 1; c <= 6; c++) {
      const [cx, cy] = cen(r, c), k = r + ',' + c, ok = puedo && libre(j, r, c) && (ui.din || llena || r === pos || c === pos), sel = puedo && ui.cel === k;
      if (j.g[k]) svg.append(pieza('via' + j.g[k].p, cx, cy, Q, { rot: j.g[k].rot * 90 }));
      if (ok) svg.append(mancha(cx - 24, cy - 24, 48, 48, COL[0], sel ? .3 : .13));
      if (sel) svg.append(pieza('via' + pz, cx, cy, Q, { rot: ui.rot * 90 }), tinta(marco(cx - 24, cy - 24, 48, 48), 3, COL[0]));
      if (ok) svg.append(pulsa(cx - 25, cy - 25, Q, Q, () => { if (ui.cel === k) ui.rot = (ui.rot + 1) % 4; else ui.cel = k; ctx.redibuja(); }));
    }
    for (const [nom, r, c, lado] of EST) { const [cx, cy] = cen(r, c); svg.append(letra(cx + DELTA[lado][1] * 37, cy + DELTA[lado][0] * 37 + 5, nom, 15, { titulo: true, color: '#fffdf6' })); }
    const abajo = [], datos = tira([['bocamina', `${pt.conMina} ×4`, 'Unidas a la mina'], ['estacion', `${pt.parejas} ×2`, 'Parejas unidas'], ['dinamita', j.din, 'Dinamita']]);
    if (ctx.pie) abajo.push(ctx.pie);
    else if (puedo) {
      const [r, c] = ui.cel ? ui.cel.split(',').map(Number) : [0, 0], giro = ico('via' + pz, 34); giro.style.transform = `rotate(${ui.rot * 90}deg)`;
      abajo.push(tramo === 6 ? fila([1, 2, 3, 4, 5].map(p => boton(ico('via' + p, 32, NOMBRE[p]), () => { ui.p = p; ctx.redibuja(); }, 'mini' + (ui.p === p ? ' elegido' : '')))) : voz('', ui.cel ? 'Toca otra vez la casilla para girar el tramo.' : `${NOMBRE[tramo]}: ` + (llena ? 'donde quieras.' : `en la fila o la columna ${pos}.`)),
        fila(ctx.d[0] !== ctx.d[1] ? boton([caraDado(tramo, 25), cambio(), caraDado(pos, 25)], () => { ui.f = 1 - ui.f; ui.cel = null; ctx.redibuja(); }, 'mini') : null, boton([giro, 'Girar'], () => { ui.rot = (ui.rot + 1) % 4; ctx.redibuja(); }, 'mini'), j.din > 0 ? boton([ico('dinamita', 26), 'Libre'], () => { ui.din = !ui.din; ui.cel = null; ctx.redibuja(); }, 'mini' + (ui.din ? ' elegido' : '')) : null),
        h('button', { class: 'btn primario', type: 'button', disabled: !ui.cel, onclick: () => { const act = { t: 'pon', f: ui.f, r, c, p: ui.p, rot: ui.rot, din: ui.din && r !== pos && c !== pos }; ui.cel = null; ctx.envia(act); } }, ui.cel ? 'Colocar el tramo' : 'Toca una casilla azul'));
    }
    pantalla(root, { datos, tablero: svg, abajo, alto: 130, cartel: ctx.cartel });
  }
};
export default compartido(def);
