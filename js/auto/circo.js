// 14 · Circo Máximo — once cuadrigas, cinco apuestas por cabeza.
import { COL, dado, ico, pieza } from '../util.js';
import { lateCaja, letra, linea, pulsa, tinta } from '../mano.js';
import { habla, lienzo, marcador, otra, pantalla, tirar } from './comun.js';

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
    const Q = 34, H = 29, svg = lienzo('14', 344, 330, 'Once carriles del 2 al 12 con meta común a la derecha');
    const t = st.turno, puedo = st.gana == null && api.puedo(t), apostar = puedo && !st.aposto && st.quedan[t] > 0;
    CARRILES.forEach((c, i) => {
      const L = LARGO[c], y = 5 + i * H, x0 = 30 + (8 - L) * Q, cy = y + 13.5;
      svg.append(letra(x0 - 13, y + 20, c, 18, { titulo: true, color: '#fffdf6' }));
      for (let p = 0; p < L; p++) {
        const x = x0 + p * Q, d = st.ap[c + ':' + p], aqui = st.pos[c] === p, cx = x + Q / 2, pr = premio(c, p);
        if (p < st.pos[c]) svg.append(tinta(linea(x + 3, cy + 6, x + Q - 5, cy + 6), 1.2, '#a5814f'), tinta(linea(x + 6, cy + 9, x + Q - 9, cy + 9), 1, '#a5814f'));
        if (d != null && !aqui) svg.append(pieza('denario' + d, cx, cy, 25));
        if (!aqui) svg.append(letra(cx, cy + 5, pr, 14, { titulo: true, color: d != null ? '#fffdf6' : p < st.pos[c] ? '#c3a677' : '#7a5a2e' }));
      }
      const p = Math.min(st.pos[c], L), cx = x0 + p * Q + Q / 2;
      if (apostar && st.pos[c] < L && st.ap[c + ':' + st.pos[c]] == null) svg.append(lateCaja(cx - 16, y + 1, 32, 25, COL[t], 2.4));
      svg.append(pieza('cuadriga_', cx, cy - 1, 32)); const dq = st.ap[c + ':' + st.pos[c]]; if (dq != null) svg.append(pieza('denario' + dq, cx + 10, y + 8, 17)); if (st.pos[c] < L) svg.append(letra(cx + 10, y + 12.5, premio(c, st.pos[c]), 13, { titulo: true, halo: dq == null ? '#fffdf6' : null, color: dq == null ? '#8d3240' : '#fffdf6' }));
      if (apostar && st.pos[c] < L && st.ap[c + ':' + st.pos[c]] == null) svg.append(pulsa(cx - 20, y - 1, 40, 30, () => api.envia({ t: 'apuesta', c }, t)));
    });
    const n = i => api.nombre(i) + (api.asiento === i && !api.solo ? ' (tú)' : ''), abajo = [], cab = marcador(api, [0, 1].map(i => (st.gana != null ? `cobra ${st.cobro[i]}` : [ico('denario' + i, 20), `quedan ${st.quedan[i]}`])));
    if (st.gana != null) abajo.push(habla(st.d, st.msg, st.vence < 0 ? 'Empate.' : `${n(st.vence)} cobra más denarios.`, 'fin'), otra(api, 'Otra carrera'));
    else if (!puedo) abajo.push(habla(st.d, st.msg, `Turno de ${n(t)}.`));
    else abajo.push(habla(st.d, st.msg, apostar ? 'Si quieres, toca una cuadriga y apuesta. Luego tira.' : 'Te toca tirar.'), tirar(2, () => api.envia({ t: 'tira', d: [dado(), dado()] }, t)));
    pantalla(root, { cab, tablero: svg, abajo, alto: 98, cartel: st.gana != null ? (st.vence < 0 ? 'Empate' : `Gana ${api.nombre(st.vence)}`) : null });
  }
};
