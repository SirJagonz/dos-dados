// 26 · Ur — el Juego Real de Ur, con las reglas de la hoja.
import { h, s, COL, dado, caraDado } from '../util.js';
import { marcador, aviso, otra, boton } from './comun.js';

const ROS = [3, 7, 13];
export const valor = d => (d <= 2 ? 0 : d <= 4 ? 1 : 2);
export function destino(st, seat, i) {
  const pos = st.f[seat][i];
  if (st.tir == null || pos === 14) return null;
  const a = pos + st.tir;
  if (a > 14) return null;
  if (a < 14 && st.f[seat].includes(a)) return null;
  if (a >= 4 && a <= 11 && a === 7 && st.f[1 - seat].includes(a)) return null;
  return a;
}
export const movibles = (st, seat) => st.f[seat].map((_, i) => i).filter(i => destino(st, seat, i) != null);
const nueva = () => ({ f: [[-1, -1, -1, -1, -1], [-1, -1, -1, -1, -1]], turno: 0, tir: null, d: null, av: null, gana: null });
const celda = (seat, idx) => (idx < 4 ? [seat ? 2 : 0, 3 - idx] : idx < 12 ? [1, idx - 4] : [seat ? 2 : 0, idx === 12 ? 7 : 6]);

export default {
  n: 26,
  init: nueva,
  apply(st, a, seat) {
    if (seat !== 0 && seat !== 1) return false;
    if (a.t === 'otra') { if (st.gana == null) return false; Object.assign(st, nueva()); return true; }
    if (st.gana != null || seat !== st.turno) return false;
    if (a.t === 'tira') {
      if (st.tir != null || !Array.isArray(a.d) || a.d.length !== 2 || a.d.some(x => !Number.isInteger(x) || x < 1 || x > 6)) return false;
      st.d = a.d; st.tir = valor(a.d[0]) + valor(a.d[1]); st.av = null;
      if (st.tir === 0 || !movibles(st, seat).length) { st.av = { k: st.tir === 0 ? 'cero' : 'sinmov', q: seat, n: st.tir }; st.turno = 1 - seat; st.tir = null; }
      return true;
    }
    if (a.t === 'mueve') {
      const to = destino(st, seat, a.i);
      if (to == null) return false;
      st.av = null;
      if (to >= 4 && to <= 11) { const j = st.f[1 - seat].indexOf(to); if (j >= 0) { st.f[1 - seat][j] = -1; st.av = { k: 'captura', q: seat }; } }
      st.f[seat][a.i] = to; st.tir = null;
      if (st.f[seat].every(p => p === 14)) st.gana = seat;
      else if (ROS.includes(to)) st.av = { k: 'roseta', q: seat };
      else st.turno = 1 - seat;
      return true;
    }
    return false;
  },

  render(root, st, api) {
    const Q = 44, svg = s('svg', { viewBox: `-3 -16 ${8 * Q + 6} ${3 * Q + 32}`, class: 'tablero', role: 'img', 'aria-label': 'Tablero de Ur: veinte casillas en tres filas' });
    const turnoMio = st.gana == null && api.puedo(st.turno);
    const mov = turnoMio && st.tir != null ? movibles(st, st.turno) : [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) {
      if (r !== 1 && (c === 4 || c === 5)) continue;
      const x = c * Q, y = r * Q, ros = (r !== 1 && (c === 0 || c === 6)) || (r === 1 && c === 3);
      svg.append(s('rect', { x, y, width: Q, height: Q, fill: r === 1 ? '#f4f4f4' : '#fff', stroke: '#111', 'stroke-width': 1.6 }));
      if (ros) { for (let k = 0; k < 4; k++) svg.append(s('ellipse', { cx: x + Q / 2, cy: y + Q / 2, rx: 15, ry: 5, transform: `rotate(${k * 45} ${x + Q / 2} ${y + Q / 2})`, fill: 'none', stroke: '#111', 'stroke-width': 1.2 })); }
    }
    const pinta = (seat) => {
      const fila = seat ? 2 : 0, en = st.f[seat].filter(p => p === -1).length, fuera = st.f[seat].filter(p => p === 14).length;
      const pila = (c, n, txt, i) => {
        const x = c * Q + Q / 2, y = fila * Q + Q / 2, puede = i != null && mov.includes(i) && seat === st.turno;
        svg.append(s('circle', { cx: x, cy: y, r: 15, fill: n ? COL[seat] : 'none', stroke: COL[seat], 'stroke-width': 2, 'stroke-dasharray': n ? null : '3 3', opacity: n ? 1 : .6 }),
          s('text', { x, y: y + 5, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: n ? '#fff' : COL[seat] }, String(n)),
          s('text', { x, y: fila ? y + 32 : y - 25, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 600, fill: '#111' }, txt));
        if (puede) svg.append(s('circle', { cx: x, cy: y, r: 19, fill: 'none', stroke: '#111', 'stroke-width': 2.5, 'stroke-dasharray': '4 3' }),
          s('circle', { cx: x, cy: y, r: 22, fill: 'transparent', class: 'toca', onclick: () => api.envia({ t: 'mueve', i }, seat) }));
      };
      pila(4, en, 'reserva', st.f[seat].indexOf(-1) >= 0 ? st.f[seat].indexOf(-1) : null);
      pila(5, fuera, 'a salvo', null);
      st.f[seat].forEach((p, i) => {
        if (p < 0 || p === 14) return;
        const [r, c] = celda(seat, p), x = c * Q + Q / 2, y = r * Q + Q / 2, puede = mov.includes(i) && seat === st.turno;
        svg.append(s('circle', { cx: x, cy: y, r: 14, fill: COL[seat], stroke: '#fff', 'stroke-width': 2.5 }));
        if (puede) svg.append(s('circle', { cx: x, cy: y, r: 18, fill: 'none', stroke: '#111', 'stroke-width': 2.5, 'stroke-dasharray': '4 3' }),
          s('circle', { cx: x, cy: y, r: 22, fill: 'transparent', class: 'toca', onclick: () => api.envia({ t: 'mueve', i }, seat) }));
      });
    };
    pinta(0); pinta(1);
    const n = i => api.nombre(i) + (api.asiento === i ? ' (tú)' : '');
    const partes = [marcador(api, [0, 1].map(i => st.f[i].filter(p => p === 14).length), '/ 5 a salvo'),
      h('div', { class: 'roles' }, h('span', { style: { color: COL[0] } }, 'Azul: fila de arriba'), h('span', { style: { color: COL[1] } }, 'Rojo: fila de abajo')), svg];
    if (st.d) partes.push(h('div', { class: 'tirada' }, caraDado(st.d[0], 38), caraDado(st.d[1], 38), h('b', {}, `= ${valor(st.d[0]) + valor(st.d[1])} ${valor(st.d[0]) + valor(st.d[1]) === 1 ? 'paso' : 'pasos'}`), h('small', {}, '1–2 vale 0 · 3–4 vale 1 · 5–6 vale 2')));
    const AV = { cero: q => `${n(q)} saca 0 y pierde el turno.`, sinmov: q => `${n(q)} no tiene movimiento y pierde el turno.`, captura: q => `${n(q)} captura una ficha.`, roseta: q => `${n(q)} cae en una roseta y tira otra vez.` };
    if (st.av) partes.push(aviso(AV[st.av.k](st.av.q)));
    if (st.gana != null) partes.push(aviso(`${n(st.gana)} saca sus cinco fichas.`, 'fin'), otra(api));
    else if (!turnoMio) partes.push(aviso(`Turno de ${n(st.turno)}.`));
    else if (st.tir == null) partes.push(boton('Tirar los dados', () => api.envia({ t: 'tira', d: [dado(), dado()] }, st.turno), 'primario'));
    else partes.push(aviso('Toca la ficha que quieres mover (las marcadas pueden).'));
    root.replaceChildren(...partes);
  }
};
