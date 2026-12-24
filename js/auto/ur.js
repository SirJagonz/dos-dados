// 26 · Ur — el Juego Real de Ur, con las reglas de la hoja.
import { COL, dado, pieza } from '../util.js';
import { lateAro, lateCaja, letra, linea, pulsa, pulsaAro, tinta } from '../mano.js';
import { habla, lienzo, marcador, otra, pantalla, tirar, voz } from './comun.js';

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
    const Q = 41, svg = lienzo('26', 297, 344, 'Tablero de Ur: veinte casillas en tres columnas'), t = st.turno, mia = st.gana == null && api.puedo(t), mov = mia && st.tir != null ? movibles(st, t) : [], cen = ([r, c]) => [87 + (r + .5) * Q, 8 + (c + .5) * Q], abajo = [];
    for (const p of [0, 1]) {
      const X = p ? 257 : 40, en = st.f[p].filter(q => q === -1).length, fuera = st.f[p].filter(q => q === 14).length, monton = (y, m) => { for (let i = 0; i < m; i++) svg.append(pieza('ficha' + p, X + (i % 2 ? 14 : -14), y + Math.floor(i / 2) * 27, 25)); };
      svg.append(letra(X, 26, 'Reserva', 14, { titulo: true, color: COL[p] }), letra(X, 162, 'A salvo', 14, { titulo: true, color: COL[p] })); monton(46, en); monton(182, fuera);
      const ri = st.f[p].indexOf(-1); if (p === t && ri >= 0 && mov.includes(ri)) svg.append(lateCaja(X - 31, 9, 62, 118, COL[p], 3), pulsa(X - 34, 6, 68, 124, () => api.envia({ t: 'mueve', i: ri }, p)));
      st.f[p].forEach((q, i) => { if (q < 0 || q === 14) return; const [x, y] = cen(celda(p, q)); svg.append(pieza('ficha' + p, x, y, 32)); if (p === t && mov.includes(i)) { const [dx, dy] = destino(st, p, i) === 14 ? [X, 200] : cen(celda(p, destino(st, p, i))); svg.append(tinta(linea(x, y, dx, dy, 2), 2, COL[p], { 'stroke-dasharray': '3 5', opacity: .7 }), lateAro(x, y, 18, COL[p], 3.2), pulsaAro(x, y, 23, () => api.envia({ t: 'mueve', i }, p))); } });
    }
    const n = i => api.nombre(i) + (api.asiento === i && !api.solo ? ' (tú)' : ''), AV = { cero: q => `${n(q)} saca 0 y pierde el turno.`, sinmov: q => `${n(q)} no puede mover y pierde el turno.`, captura: q => `${n(q)} captura una ficha.`, roseta: q => `${n(q)} cae en una roseta y repite.` }, av = st.av ? AV[st.av.k](st.av.q) : '', pasos = st.d ? valor(st.d[0]) + valor(st.d[1]) : 0;
    if (st.gana != null) abajo.push(voz(av, `${n(st.gana)} saca sus cinco fichas.`, 'fin'), otra(api));
    else if (!mia) abajo.push(habla(st.d, av || (st.d ? `Avanza ${pasos}.` : ''), `Turno de ${n(t)}.`));
    else if (st.tir == null) abajo.push(habla(st.d, av, 'Te toca.'), tirar(2, () => api.envia({ t: 'tira', d: [dado(), dado()] }, t)));
    else abajo.push(habla(st.d, '', `Avanzas ${st.tir}: toca una ficha marcada.`));
    pantalla(root, { cab: marcador(api, [0, 1].map(i => `${st.f[i].filter(p => p === 14).length}/5 a salvo`)), tablero: svg, abajo, alto: 98, cartel: st.gana != null ? `Gana ${api.nombre(st.gana)}` : null });
  }
};
