// 25 · El Puente — duelo de samuráis: un dado para actuar y otro para cubrirte.
import { caraDado, dado, h, ico, pieza } from '../util.js';
import { aro, letra, tinta } from '../mano.js';
import { boton, habla, lienzo, marcador, otra, pantalla, tirar, voz } from './comun.js';

const d6 = x => Number.isInteger(x) && x >= 1 && x <= 6, INCIENSO = 12;
const sent = seat => (seat === 0 ? 1 : -1), dist = st => st.pos[1] - st.pos[0];
export function acciones(st, seat, n) { // qué se puede hacer con un dado de valor n
  const o = [], p = st.pos[seat], atras = p - sent(seat) * n;
  if (dist(st) - n >= 1) o.push('avanza');
  if (atras >= 1 && atras <= 15) o.push('retrocede');
  if (dist(st) === n) o.push('golpea');
  return o;
}
export const puedeCargar = (st, i) => { const a = st.d[i], g = st.d[1 - i]; return dist(st) - a >= 1 && dist(st) - a === g; };
const nueva = () => ({ pos: [2, 14], g: [null, null], her: [0, 0], inc: 0, turno: 0, d: null, fase: 'tira', gana: null, msg: 'Sombra (azul) sale del tablón 2; Grulla (rojo), del 14.' });
function asalto(st, herido, txt) {
  st.pos = [2, 14]; st.g = [null, null]; st.inc = 0; st.d = null;
  if (herido != null) { st.her[herido]++; if (st.her[herido] >= 3) { st.fase = 'fin'; st.gana = 1 - herido; st.msg = txt; return; } st.turno = herido; }
  st.fase = 'tira'; st.msg = txt + ' Nuevo asalto.';
}
function finTurno(st, txt) {
  st.inc++; st.d = null;
  if (st.inc >= INCIENSO) {
    const c0 = st.pos[0] > 8, c1 = st.pos[1] < 8;
    if (c0 !== c1) { asalto(st, c0 ? 1 : 0, txt + ' El incienso se consume: quien cruzó el centro hiere al otro.'); return; }
    const sig = 1 - st.turno; asalto(st, null, txt + ' El incienso se consume sin sangre.'); st.turno = sig; return;
  }
  st.turno = 1 - st.turno; st.fase = 'tira'; st.msg = txt;
}
function golpe(st, seat, n) { const o = 1 - seat; if (st.g[o] === n) return [false, `Golpe a ${n} tablones: la Guardia lo para.`]; return [true, `Golpe a ${n} tablones: ¡herida!`]; }

export default {
  n: 25,
  init: nueva,
  apply(st, a, seat) {
    if (seat !== 0 && seat !== 1) return false;
    if (a.t === 'otra') { if (st.fase !== 'fin') return false; Object.assign(st, nueva()); return true; }
    if (st.fase === 'fin' || seat !== st.turno) return false;
    if (a.t === 'tira') { if (st.fase !== 'tira' || !Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false; st.d = a.d; st.fase = 'elige'; st.g[seat] = null; st.msg = ''; return true; }
    if (st.fase !== 'elige' || (a.i !== 0 && a.i !== 1)) return false;
    const n = st.d[a.i], otro = st.d[1 - a.i];
    if (a.t === 'carga') {
      if (!puedeCargar(st, a.i)) return false;
      st.pos[seat] += sent(seat) * n; st.g[seat] = null; const [her, txt] = golpe(st, seat, otro);
      if (her) asalto(st, 1 - seat, `Carga: avanza ${n}. ` + txt); else finTurno(st, `Carga: avanza ${n}. ` + txt + ' Se queda sin Guardia.');
      return true;
    }
    if (a.t === 'actua') {
      const pos = acciones(st, seat, n);
      if (a.a === 'nada') { if (pos.length) return false; st.g[seat] = otro; finTurno(st, `No puede usar el ${n}. Guardia en ${otro}.`); return true; }
      if (!pos.includes(a.a)) return false;
      st.g[seat] = otro;
      if (a.a === 'avanza') { st.pos[seat] += sent(seat) * n; finTurno(st, `Avanza ${n}. Guardia en ${otro}.`); }
      else if (a.a === 'retrocede') { st.pos[seat] -= sent(seat) * n; finTurno(st, `Retrocede ${n}. Guardia en ${otro}.`); }
      else { const [her, txt] = golpe(st, seat, n); if (her) asalto(st, 1 - seat, txt); else finTurno(st, txt + ` Guardia en ${otro}.`); }
      return true;
    }
    return false;
  },
  render(root, st, api) {
    const svg = lienzo('25', 344, 226, 'Puente de quince tablones'), px = p => 7 + (p - .5) * 22, py = p => 156 - 9 * (1 - ((px(p) - 172) / 168) ** 2), n = i => api.nombre(i) + (api.asiento === i && !api.solo ? ' (tú)' : ''), t = st.turno, abajo = [];
    for (let p = 1; p <= 15; p++) svg.append(letra(px(p), py(p) + 13, p, 11.5, { color: '#fffdf6' })); svg.append(tinta(aro(px(8), py(8) + 9, 9.5), 2, '#f2c84b'));
    [1, 0].forEach(i => { const x = px(st.pos[i]), y = py(st.pos[i]) - 33; svg.append(pieza('samurai' + i, x, y, 70, { voltea: i === 1 })); if (st.g[i] != null) svg.append(pieza('escudo', x + (i ? 21 : -21), y - 24, 30), letra(x + (i ? 21 : -21), y - 17, st.g[i], 19, { titulo: true, halo: '#fffdf6' })); });
    svg.append(pieza('incienso', 34, 200, 38), letra(62, 208, `${st.inc}/${INCIENSO}`, 17, { titulo: true, halo: '#fffdf6', ancla: 'start' }), letra(310, 208, `a ${dist(st)}`, 17, { titulo: true, halo: '#fffdf6' }));
    const cab = marcador(api, [0, 1].map(i => { const l = []; for (let q = 0; q < 3; q++) { const c = ico('corazon', 20); if (q >= 3 - st.her[i]) c.classList.add('apagado'); l.push(c); } return h('span', { class: 'junto' }, l); })), NOMA = { avanza: 'Avanzar', retrocede: 'Atrás', golpea: '¡Golpe!' };
    if (st.fase === 'fin') abajo.push(voz(st.msg, `${n(st.gana)} causa la tercera herida.`, 'fin'), otra(api, 'Otro duelo'));
    else if (!api.puedo(t)) abajo.push(habla(st.d, st.msg, `Turno de ${n(t)}.`));
    else if (st.fase === 'tira') abajo.push(voz(st.msg, 'Te toca.'), tirar(2, () => api.envia({ t: 'tira', d: [dado(), dado()] }, t)));
    else {
      abajo.push(voz(`Estáis a ${dist(st)} tablones.`, 'Un dado actúa; el otro queda de Guardia.'));
      for (const i of st.d[0] === st.d[1] ? [0] : [0, 1]) { const v = st.d[i], g = st.d[1 - i], ac = acciones(st, t, v); abajo.push(h('div', { class: 'fila' }, caraDado(v, 44), ...(ac.length ? ac.map(a => boton(`${NOMA[a]} ${v}`, () => api.envia({ t: 'actua', i, a }, t), a === 'golpea' ? 'primario' : '')) : [boton('Solo ponerse en Guardia', () => api.envia({ t: 'actua', i, a: 'nada' }, t))]), puedeCargar(st, i) ? boton(`Cargar ${v} y golpear ${g}`, () => api.envia({ t: 'carga', i }, t), 'primario') : null)); }
    }
    pantalla(root, { cab, tablero: svg, abajo, alto: 126, cartel: st.fase === 'fin' ? `Gana ${api.nombre(st.gana)}` : null });
  }
};
