// 14 · Circo Máximo — once cuadrigas, cinco apuestas por cabeza.
import { h, s, COL, dado, caraDado } from '../util.js';
import { marcador, aviso, boton, otra } from './comun.js';

export const LARGO = { 2: 3, 3: 4, 4: 5, 5: 6, 6: 7, 7: 8, 8: 7, 9: 6, 10: 5, 11: 4, 12: 3 };
const CARRILES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], d6 = x => Number.isInteger(x) && x >= 1 && x <= 6;
export const premio = (c, p) => LARGO[c] - p + 2;
const nueva = () => ({ pos: Object.fromEntries(CARRILES.map(c => [c, 0])), ap: {}, quedan: [5, 5], turno: 0, aposto: false, d: null, gana: null, cobro: [0, 0], vence: null, msg: 'Las cuadrigas esperan en sus puertas.' });

export default {
  n: 14,
  init: nueva,
  apply(st, a, seat) {
    if (seat !== 0 && seat !== 1) return false;
    if (a.t === 'otra') { if (st.gana == null) return false; Object.assign(st, nueva()); return true; }
    if (st.gana != null || seat !== st.turno) return false;
    if (a.t === 'apuesta') {
      const k = a.c + ':' + st.pos[a.c];
      if (st.aposto || st.quedan[seat] < 1 || !LARGO[a.c] || st.ap[k] != null) return false;
      st.ap[k] = seat; st.quedan[seat]--; st.aposto = true; st.msg = `Apuesta por la cuadriga ${a.c}: cobraría ${premio(a.c, st.pos[a.c])}.`; return true;
    }
    if (a.t === 'tira') {
      if (!Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false;
      const c = a.d[0] + a.d[1]; st.d = a.d; st.pos[c]++; st.aposto = false; st.msg = `Sale ${c}: la cuadriga ${c} avanza.`;
      if (st.pos[c] >= LARGO[c]) {
        st.gana = c; for (const [k, v] of Object.entries(st.ap)) { const [cc, p] = k.split(':').map(Number); if (cc === c) st.cobro[v] += premio(cc, p); }
        const g = [5 - st.quedan[0], 5 - st.quedan[1]];
        st.vence = st.cobro[0] !== st.cobro[1] ? (st.cobro[0] > st.cobro[1] ? 0 : 1) : g[0] !== g[1] ? (g[0] < g[1] ? 0 : 1) : -1;
        st.msg = `¡La cuadriga ${c} cruza la meta!`;
      } else st.turno = 1 - seat;
      return true;
    }
    return false;
  },
  render(root, st, api) {
    const Q = 34, svg = s('svg', { viewBox: `0 0 ${9 * Q + 34} ${11 * Q + 6}`, class: 'tablero', role: 'img', 'aria-label': 'Once carriles del 2 al 12 con meta común a la derecha' });
    const t = st.turno, puedo = st.gana == null && api.puedo(t), apostar = puedo && !st.aposto && st.quedan[t] > 0;
    CARRILES.forEach((c, i) => {
      const L = LARGO[c], y = 3 + i * Q, x0 = 30 + (8 - L) * Q;
      svg.append(s('text', { x: 14, y: y + Q / 2 + 6, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 700, fill: st.gana === c ? COL[0] : '#111' }, String(c)));
      for (let p = 0; p < L; p++) {
        const x = x0 + p * Q, k = c + ':' + p, d = st.ap[k], aqui = st.pos[c] === p, pasada = p < st.pos[c];
        svg.append(s('rect', { x, y, width: Q, height: Q, fill: pasada ? '#ddd' : aqui ? '#fff7d6' : '#fff', stroke: '#111', 'stroke-width': aqui ? 2.6 : 1 }),
          s('circle', { cx: x + Q / 2, cy: y + Q / 2, r: 11, fill: d != null ? COL[d] : '#fff', stroke: '#111', 'stroke-width': 1.2 }),
          s('text', { x: x + Q / 2, y: y + Q / 2 + 4.5, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: d != null ? '#fff' : '#111' }, String(premio(c, p))));
        if (aqui && apostar && d == null) svg.append(s('rect', { x, y, width: Q, height: Q, fill: 'transparent', class: 'toca', onclick: () => api.envia({ t: 'apuesta', c }, t) }));
      }
      svg.append(s('rect', { x: 30 + 8 * Q, y, width: Q - 4, height: Q, fill: st.pos[c] >= L ? '#111' : '#fff', stroke: '#111', 'stroke-width': 1 }));
    });
    svg.append(s('text', { x: 30 + 8.5 * Q - 2, y: 11 * Q + 2, 'text-anchor': 'middle', 'font-size': 9, 'font-weight': 700 }, 'META'));
    const n = i => api.nombre(i) + (api.asiento === i ? ' (tú)' : '');
    const partes = [marcador(api, [0, 1].map(i => (st.gana != null ? `cobra ${st.cobro[i]}` : `${st.quedan[i]} apuestas`))), svg,
      h('p', { class: 'nota' }, 'La casilla resaltada es donde está cada cuadriga; el número es lo que cobra quien apueste ahí si esa cuadriga gana.')];
    if (st.d) partes.push(h('div', { class: 'tirada' }, caraDado(st.d[0], 36), caraDado(st.d[1], 36), h('b', {}, '= ' + (st.d[0] + st.d[1]))));
    if (st.msg) partes.push(aviso(st.msg));
    if (st.gana != null) partes.push(aviso(st.vence < 0 ? 'Empate.' : `${n(st.vence)} cobra más denarios.`, 'fin'), otra(api, 'Otra carrera'));
    else if (!puedo) partes.push(aviso(`Turno de ${n(t)}.`));
    else partes.push(apostar ? aviso('Si quieres apostar, toca la casilla resaltada de una cuadriga. Luego tira.') : null, boton('Tirar 2 dados', () => api.envia({ t: 'tira', d: [dado(), dado()] }, t), 'primario'));
    root.replaceChildren(...partes.filter(Boolean));
  }
};
