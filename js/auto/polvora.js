// 04 · Pólvora y Sal — duelo de capitanes en una carta de casillas hexagonales.
import { COL, clave, dado, ico, pieza, s } from '../util.js';
import { boton, fila, habla, lienzo, marcador, otra, pantalla, tirar, voz } from './comun.js';

const FILAS = 11, DIR = { 1: [1, -1], 2: [2, 0], 3: [1, 1], 4: [-1, 1], 5: [-2, 0], 6: [-1, -1] }, NDIR = { 1: 'noreste', 2: 'este', 3: 'sureste', 4: 'suroeste', 5: 'oeste', 6: 'noroeste' };
const k = c => c[0] + ',' + c[1], esp = c => [24 - c[0], 10 - c[1]], sim = l => [...new Set([...l, ...l.map(esp)].map(k))];
export const valida = ([x, r]) => r >= 0 && r < FILAS && (r % 2 ? x % 2 === 0 && x >= 0 && x <= 24 : x % 2 === 1 && x >= 1 && x <= 23);
export const PUERTO = [[0, 5], [24, 5]], ISLA = sim([[7, 2], [9, 2], [8, 3], [18, 1], [20, 1], [19, 2], [6, 5], [3, 6], [2, 7], [13, 6], [10, 7]]);
const TESOROS = sim([[12, 5], [5, 2], [14, 1], [20, 3], [15, 4]]), REMOLINO = [[12, 1], [12, 9]];
const d6 = x => Number.isInteger(x) && x >= 1 && x <= 6;
const paso = (c, d) => [c[0] + DIR[d][0], c[1] + DIR[d][1]];
const junto = (a, b) => Object.keys(DIR).some(d => k(paso(a, d)) === k(b));
function recta(st, seat, d, n) { const out = []; let c = st.pos[seat]; for (let i = 0; i < n; i++) { c = paso(c, d); if (!valida(c) || ISLA.includes(k(c)) || k(c) === k(st.pos[1 - seat])) break; out.push(c); } return out; }
export function destinos(st, seat) { // casillas alcanzables este turno -> Map clave -> 'vela' | 'remo'
  const m = new Map();
  for (const d of [1, 2, 3, 4, 5, 6]) for (const c of recta(st, seat, d, 1)) m.set(k(c), 'remo');
  if (st.d) {
    const [a, b] = st.d;
    if (a === b) { for (const d of [1, 2, 3, 4, 5, 6]) for (const c of recta(st, seat, d, a)) m.set(k(c), 'vela'); }
    else for (const [rumbo, nudos] of [[a, b], [b, a]]) for (const c of recta(st, seat, rumbo, nudos)) m.set(k(c), 'vela');
  }
  return m;
}
const nueva = () => ({ pos: [[0, 5], [24, 5]], casco: [3, 3], bod: [0, 0], bot: [0, 0], tes: [...TESOROS], turno: 0, primero: true, d: null, fase: 'tira', salto: false, gana: null, msg: 'El capitán de Poniente (azul) zarpa primero y solo puede remar.' });
function finTurno(st) {
  if (st.gana != null) return;
  if (!st.tes.length && !st.bod[0] && !st.bod[1]) { st.fase = 'fin'; st.gana = st.bot[0] === st.bot[1] ? -1 : st.bot[0] > st.bot[1] ? 0 : 1; return; }
  st.turno = 1 - st.turno; st.d = null; st.fase = 'tira'; st.salto = false;
}
function llega(st, seat) {
  const c = k(st.pos[seat]); let t = '';
  const i = st.tes.indexOf(c);
  if (i >= 0 && st.bod[seat] < 2) { st.tes.splice(i, 1); st.bod[seat]++; t += ' Tesoro a la bodega.'; }
  if (c === k(PUERTO[seat]) && st.bod[seat]) { st.bot[seat] += st.bod[seat]; st.bod[seat] = 0; t += ` Descarga en puerto: ${st.bot[seat]} de botín.`; if (st.bot[seat] >= 3) { st.fase = 'fin'; st.gana = seat; } }
  return t;
}

export default {
  n: 4,
  init: nueva,
  apply(st, a, seat) {
    if (seat !== 0 && seat !== 1) return false;
    if (a.t === 'otra') { if (st.fase !== 'fin') return false; Object.assign(st, nueva()); return true; }
    if (st.fase === 'fin' || seat !== st.turno) return false;
    if (a.t === 'tira') { if (st.fase !== 'tira' || st.primero || !Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false; st.d = a.d; st.fase = 'mueve'; st.msg = ''; return true; }
    if (a.t === 'mueve') {
      if (!(st.fase === 'mueve' || (st.fase === 'tira' && st.primero)) || !Array.isArray(a.c)) return false;
      const m = destinos(st, seat); if (!m.has(k(a.c))) return false;
      st.pos[seat] = [a.c[0], a.c[1]]; st.primero = false;
      st.msg = (m.get(k(a.c)) === 'vela' ? 'A vela.' : 'A remo.') + llega(st, seat);
      if (st.fase !== 'fin') st.fase = 'post';
      if (st.fase === 'post' && !REMOLINO.some(r => k(r) === k(st.pos[seat])) && !junto(st.pos[seat], st.pos[1 - seat])) finTurno(st);
      return true;
    }
    if (a.t === 'pasa') { if (st.fase === 'post' || (st.fase === 'mueve' && !destinos(st, seat).size)) { finTurno(st); return true; } return false; }
    if (a.t === 'salta') {
      if (st.fase !== 'post' || st.salto) return false;
      const i = REMOLINO.findIndex(r => k(r) === k(st.pos[seat])); if (i < 0 || k(REMOLINO[1 - i]) === k(st.pos[1 - seat])) return false;
      st.pos[seat] = [...REMOLINO[1 - i]]; st.salto = true; st.msg = 'El remolino lo escupe en el otro extremo.';
      if (!junto(st.pos[seat], st.pos[1 - seat])) finTurno(st);
      return true;
    }
    if (a.t === 'aborda') {
      if (st.fase !== 'post' || !junto(st.pos[seat], st.pos[1 - seat]) || !d6(a.a) || !d6(a.b)) return false;
      const yo = a.a + 1, el = a.b, o = 1 - seat; let t = `Abordaje: ${a.a}+1 contra ${a.b}. `;
      const g = yo > el ? seat : el > yo ? o : null;
      if (g == null) t += 'Nadie cede.';
      else { const p = 1 - g; if (st.bod[p] > 0 && st.bod[g] < 2) { st.bod[p]--; st.bod[g]++; t += 'Roba un tesoro de la bodega rival.'; } else { st.casco[p]--; t += 'Rompe 1 de Casco.'; if (st.casco[p] <= 0) { st.fase = 'fin'; st.gana = g; t += ' ¡Al fondo del mar!'; } } }
      st.msg = t; finTurno(st); return true;
    }
    return false;
  },
  render(root, st, api) {
    const px = ([x, r]) => [r * 22.5 + 18, 328 - x * 13], RUMBO = { 1: 'noroeste', 2: 'norte', 3: 'noreste', 4: 'sureste', 5: 'sur', 6: 'suroeste' }, svg = lienzo('04', 262, 344, 'Carta náutica de casillas hexagonales');
    const t = st.turno, puedo = st.fase !== 'fin' && api.puedo(t), dest = puedo && (st.fase === 'mueve' || (st.fase === 'tira' && st.primero)) ? destinos(st, t) : new Map();
    const hex = (cx, cy) => { let d = ''; for (let i = 0; i < 6; i++) { const a = Math.PI / 180 * (60 * i); d += (i ? 'L' : 'M') + (cx + 15 * Math.cos(a)).toFixed(1) + ' ' + (cy + 15 * Math.sin(a)).toFixed(1); } return d + 'z'; };
    for (const kk of st.tes) svg.append(pieza('tesoro', ...px(kk.split(',').map(Number)), 24));
    for (const [kk, tipo] of dest) { const c = kk.split(',').map(Number), [cx, cy] = px(c); svg.append(s('g', { class: 'late' }, s('path', { d: hex(cx, cy), fill: COL[t], 'fill-opacity': tipo === 'vela' ? .42 : .16, stroke: COL[t], 'stroke-width': 2 })), s('circle', { cx, cy, r: 4.6, fill: tipo === 'vela' ? COL[t] : '#fffdf6', stroke: COL[t], 'stroke-width': 2, 'pointer-events': 'none' })); }
    [0, 1].forEach(i => { const [cx, cy] = px(st.pos[i]); svg.append(pieza('barco' + i, cx, cy - 5, 37, { voltea: i === 1 })); });
    for (const kk of dest.keys()) { const c = kk.split(',').map(Number); svg.append(s('path', { d: hex(...px(c)), fill: 'transparent', class: 'toca', onclick: () => api.envia({ t: 'mueve', c }, t) })); }
    const n = i => api.nombre(i) + (api.asiento === i && !api.solo ? ' (tú)' : ''), abajo = [];
    const cab = marcador(api, [0, 1].map(i => [ico('corazon', 19, 'Casco'), st.casco[i], ico('mercancia', 21, 'Bodega'), st.bod[i], ico('tesoro', 22, 'Botín'), `${st.bot[i]}/3`]));
    if (st.fase === 'fin') abajo.push(voz(st.msg, st.gana < 0 ? 'Empate de botín.' : `${n(st.gana)} gana el duelo.`, 'fin'), otra(api));
    else if (!puedo) abajo.push(habla(st.d, st.msg, `Turno de ${n(t)}.`));
    else if (st.fase === 'tira' && st.primero) abajo.push(voz('Primer turno: solo puedes remar.', 'Toca una casilla vecina.'));
    else if (st.fase === 'tira') abajo.push(voz(st.msg, 'Te toca.'), tirar(2, () => api.envia({ t: 'tira', d: [dado(), dado()] }, t)));
    else if (st.fase === 'mueve') abajo.push(habla(st.d, st.d[0] === st.d[1] ? 'Dobles: viento a favor, tú eliges el rumbo.' : `Al ${RUMBO[st.d[0]]} hasta ${st.d[1]}, o al ${RUMBO[st.d[1]]} hasta ${st.d[0]}. O remar 1.`, dest.size ? 'Toca adónde vas.' : ''), dest.size ? null : boton('Sin movimiento: pasar', () => api.envia({ t: 'pasa' }, t)));
    else {
      const enRem = !st.salto && REMOLINO.some(r => k(r) === k(st.pos[t])), cerca = junto(st.pos[t], st.pos[1 - t]);
      abajo.push(voz(st.msg, cerca ? 'Tienes al rival al lado.' : 'Estás en un remolino.'), fila(cerca ? boton([ico('espada', 28), '¡Al abordaje!'], () => api.envia({ t: 'aborda', a: dado(), b: dado() }, t), 'primario') : null, enRem ? boton([ico('remolino', 28), 'Saltar'], () => api.envia({ t: 'salta' }, t)) : null, boton('Terminar', () => api.envia({ t: 'pasa' }, t))));
    }
    pantalla(root, { cab, tablero: svg, abajo, alto: 98, cartel: st.fase === 'fin' ? (st.gana < 0 ? 'Empate' : `Gana ${api.nombre(st.gana)}`) : null });
  }
};
