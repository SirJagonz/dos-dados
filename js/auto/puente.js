// 25 · El Puente — duelo de samuráis: un dado para actuar y otro para cubrirte.
import { h, s, COL, dado, caraDado } from '../util.js';
import { marcador, aviso, boton, otra } from './comun.js';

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
    const Q = 22, svg = s('svg', { viewBox: `0 0 ${15 * Q + 8} 78`, class: 'tablero', role: 'img', 'aria-label': 'Puente de quince tablones' });
    for (let p = 1; p <= 15; p++) svg.append(s('rect', { x: 4 + (p - 1) * Q, y: 30, width: Q, height: 30, fill: p === 8 ? '#e8e8e8' : '#fff', stroke: '#111', 'stroke-width': 1 }), s('text', { x: 4 + (p - .5) * Q, y: 72, 'text-anchor': 'middle', 'font-size': 9, fill: '#555' }, p === 8 ? 'centro' : String(p)));
    [0, 1].forEach(i => { const x = 4 + (st.pos[i] - .5) * Q; svg.append(s('circle', { cx: x, cy: 45, r: 9, fill: COL[i], stroke: '#fff', 'stroke-width': 2.5 }), s('text', { x, y: 22, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: COL[i] }, st.g[i] == null ? 'G–' : 'G' + st.g[i])); });
    const n = i => api.nombre(i) + (api.asiento === i ? ' (tú)' : ''), t = st.turno, NOMA = { avanza: 'Avanzar', retrocede: 'Retroceder', golpea: 'Golpear' };
    const partes = [marcador(api, st.her.map((x, i) => `${st.her[1 - i]} heridas causadas`)),
      h('div', { class: 'roles' }, h('span', {}, `Distancia: ${dist(st)} tablones`), h('span', {}, `Incienso: ${st.inc}/${INCIENSO}`), h('span', {}, 'G = número cubierto por la Guardia')), svg];
    if (st.d) partes.push(h('div', { class: 'tirada' }, caraDado(st.d[0], 38), caraDado(st.d[1], 38), h('small', {}, 'Uno actúa; el otro queda como tu Guardia.')));
    if (st.msg) partes.push(aviso(st.msg));
    if (st.fase === 'fin') partes.push(aviso(`${n(st.gana)} causa la tercera herida.`, 'fin'), otra(api, 'Otro duelo'));
    else if (!api.puedo(t)) partes.push(aviso(`Turno de ${n(t)}.`));
    else if (st.fase === 'tira') partes.push(boton('Tirar 2 dados', () => api.envia({ t: 'tira', d: [dado(), dado()] }, t), 'primario'));
    else {
      for (const i of st.d[0] === st.d[1] ? [0] : [0, 1]) {
        const v = st.d[i], g = st.d[1 - i], ac = acciones(st, t, v);
        partes.push(h('div', { class: 'fila' }, h('small', { class: 'etq' }, `Con el ${v} (Guardia en ${g}):`), ...(ac.length ? ac.map(a => boton(`${NOMA[a]} ${v}`, () => api.envia({ t: 'actua', i, a }, t), a === 'golpea' ? 'primario' : '')) : [boton('Nada posible: solo Guardia', () => api.envia({ t: 'actua', i, a: 'nada' }, t))]),
          puedeCargar(st, i) ? boton(`Carga: avanzar ${v} y golpear ${g}`, () => api.envia({ t: 'carga', i }, t), 'primario') : null));
      }
    }
    root.replaceChildren(...partes.filter(Boolean));
  }
};
