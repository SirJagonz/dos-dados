// 31 · La Diana — dardos de dedo: miras, la diana se tapa y tiras a ciegas.
import { COL, ico, pieza, s } from '../util.js';
import { letra } from '../mano.js';
import { boton, eleccion, lienzo, marcador, pantalla, tira, voz } from './comun.js';

const ORD = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5], RN = 292, RD2 = 246, RD1 = 216, RT2 = 152, RT1 = 122, RB2 = 44, RB1 = 19;
export function tiro(x, y) { // coordenadas con el centro en 0,0 -> { p, txt, n }
  const r = Math.hypot(x, y);
  if (r <= RB1) return { p: 50, txt: 'centro: 50', n: 0, doble: true };
  if (r <= RB2) return { p: 25, txt: 'corona: 25', n: 0 };
  if (r > RD2) return { p: 0, txt: 'fuera: 0', n: 0 };
  const a = (Math.atan2(x, -y) * 180 / Math.PI + 369) % 360, n = ORD[Math.floor(a / 18)];
  if (r > RD1) return { p: 2 * n, txt: `doble ${n}: ${2 * n}`, n, doble: true };
  if (r > RT1 && r <= RT2) return { p: 3 * n, txt: `triple ${n}: ${3 * n}`, n };
  return { p: n, txt: String(n), n };
}
const nueva = () => ({ modo: null, rest: [101, 101], turno: 0, ini: 101, dardos: [], fin: false, gana: null, piloto: 0, obj: 1, tiros: 0, msg: '' });
const pt = (r, a) => { const t = (a - 90) * Math.PI / 180; return `${(r * Math.cos(t)).toFixed(1)} ${(r * Math.sin(t)).toFixed(1)}`; };
const cuna = (r1, r2, a1, a2, fill) => s('path', { d: `M${pt(r1, a1)}A${r1} ${r1} 0 0 1 ${pt(r1, a2)}L${pt(r2, a2)}A${r2} ${r2} 0 0 0 ${pt(r2, a1)}z`, fill, stroke: '#111', 'stroke-width': 1 });

export default {
  n: 31,
  init: nueva,
  apply(st, a, seat) {
    if (seat !== 0 && seat !== 1) return false;
    if (a.t === 'otra') { if (!st.fin) return false; Object.assign(st, nueva()); return true; }
    if (a.t === 'modo') { if (st.modo || (a.m !== '101' && a.m !== 'reloj')) return false; st.modo = a.m; st.piloto = seat; if (a.m === 'reloj') st.turno = seat; return true; }
    if (!st.modo || st.fin || seat !== st.turno || a.t !== 'tiro' || typeof a.x !== 'number' || typeof a.y !== 'number' || !isFinite(a.x) || !isFinite(a.y)) return false;
    const x = Math.max(-320, Math.min(320, a.x)), y = Math.max(-320, Math.min(320, a.y)), r = tiro(x, y);
    if (st.modo === 'reloj') {
      st.tiros++; st.dardos = [{ x, y }];
      if (r.n === st.obj) { st.obj++; st.msg = `¡${r.n}! ` + (st.obj > 10 ? `Vuelta completa en ${st.tiros} tiros.` : `Ahora el ${st.obj}.`); if (st.obj > 10) { st.fin = true; st.gana = seat; } } else st.msg = `Sale ${r.txt}. Buscabas el ${st.obj}.`;
      return true;
    }
    if (!st.dardos.length || st.dardos.length >= 3 || st.cerrado) { st.dardos = []; st.ini = st.rest[seat]; st.cerrado = false; }
    st.dardos.push({ x, y, s: seat }); const queda = st.rest[seat] - r.p;
    if (queda === 0) { st.rest[seat] = 0; st.fin = true; st.gana = seat; st.msg = `${r.txt}. ¡Justo a cero!`; return true; }
    if (queda < 0) { st.rest[seat] = st.ini; st.msg = `${r.txt}. Te pasas: el turno no cuenta.`; st.cerrado = true; st.turno = 1 - seat; return true; }
    st.rest[seat] = queda; st.msg = `${r.txt}. Quedan ${queda}.`;
    if (st.dardos.length >= 3) { st.cerrado = true; st.turno = 1 - seat; }
    return true;
  },
  render(root, st, api) {
    const ui = api.ui, yo = api.asiento ?? 0;
    if (!st.modo) { eleccion(root, 31, '¿A qué jugáis?', [['101 por turnos', () => api.envia({ t: 'modo', m: '101' }, yo)], ['La vuelta al reloj, a solas', () => api.envia({ t: 'modo', m: 'reloj' }, yo)]]); return; }
    const t = st.turno, puedo = !st.fin && api.puedo(t), ciego = puedo && ui.ciego, svg = lienzo(ciego ? '31b' : '31a', 344, 344, ciego ? 'Diana tapada' : 'Diana', ciego ? 'toca' : ''), E = v => 172 + v * .583, abajo = [];
    if (!ciego) {
      ORD.forEach((n, i) => { const a = (i * 18 - 90) * Math.PI / 180; svg.append(letra(172 + 157 * Math.cos(a), 172 + 157 * Math.sin(a) + 7, n, 20, { titulo: true, color: '#fffdf6' })); });
      for (const d of st.dardos) { const x = E(d.x), y = E(d.y); svg.append(s('circle', { cx: x, cy: y, r: 4, fill: COL[d.s ?? st.piloto], stroke: '#fffdf6', 'stroke-width': 1.5 }), pieza('dardo' + (d.s ?? st.piloto), x + 25, y - 25, 60)); }
    } else svg.addEventListener('pointerdown', e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); ui.ciego = false; api.envia({ t: 'tiro', x: Math.round((p.x - 172) / .583), y: Math.round((p.y - 172) / .583) }, t); }, { once: true });
    const n = i => api.nombre(i) + (api.asiento === i && !api.solo ? ' (tú)' : '');
    const cab = st.modo === '101' ? marcador(api, st.rest.map(v => `quedan ${v}`)) : tira([['dardo' + st.piloto, st.obj > 10 ? '¡ya!' : st.obj, 'Buscas el'], ['lupa', st.tiros, 'Tiros']]);
    const apuntar = () => { ui.mira = true; api.redibuja(); setTimeout(() => { ui.mira = false; ui.ciego = true; api.redibuja(); }, 3000); };
    if (st.fin) abajo.push(voz(st.msg, st.modo === '101' ? `${n(st.gana)} cierra a cero.` : `Vuelta al reloj en ${st.tiros} tiros.`, 'fin'), boton('Otra partida', () => api.envia({ t: 'otra' }, yo), 'primario'));
    else if (!puedo) abajo.push(voz(st.msg, `Tira ${n(t)}.`));
    else if (ui.mira) abajo.push(voz('', 'Mira bien adónde apuntas… se cierra enseguida.', 'alerta'));
    else if (ciego) abajo.push(voz('', 'Tócate la nariz con el índice y bájalo a la pantalla de un solo gesto.'));
    else abajo.push(voz(st.msg), boton([ico('dardo' + t, 30), 'Apuntar 3 segundos' + (st.modo === '101' ? ` (tiro ${(st.cerrado || st.dardos.length >= 3 ? 0 : st.dardos.length) + 1} de 3)` : '')], apuntar, 'primario'));
    pantalla(root, { cab, tablero: svg, abajo, alto: 98, cartel: st.fin ? (st.modo === '101' ? `Gana ${api.nombre(st.gana)}` : `${st.tiros} tiros`) : null });
  }
};
