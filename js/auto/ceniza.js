// 06 · Carretera de Ceniza — carrera de 60 casillas: duelo de dos pilotos o en solitario contra la Horda.
import { dado, h, ico, pieza } from '../util.js';
import { letra, mancha } from '../mano.js';
import { boton, eleccion, fila, habla, lienzo, marcador, otra, pantalla, tira, tirar, voz } from './comun.js';

export const CURVAS = { 9: 3, 16: 2, 23: 4, 30: 3, 37: 2, 45: 3, 53: 2 }, BIDON = [4, 13, 20, 27, 39, 49], MINA = [11, 25, 34, 47, 57], TALLER = 32, ATAJO = { 18: 21, 41: 44 };
const d6 = x => Number.isInteger(x) && x >= 1 && x <= 6;
export function avanza(pos, v) { // -> [nueva, daño, gas, repara, notas]
  let np = pos + v, dano = 0; const notas = [];
  for (const c of Object.keys(CURVAS).map(Number).sort((a, b) => a - b)) if (pos < c && c <= pos + v && v > CURVAS[c]) { np = c; dano = 1; notas.push(`derrapas en el paso estrecho ${c}`); break; }
  if (ATAJO[np]) { notas.push(`atajo hasta la ${ATAJO[np]}`); np = ATAJO[np]; }
  let gas = 0, rep = 0;
  if (BIDON.includes(np)) { gas = 1; notas.push('bidón: +1 de Gasolina'); }
  if (MINA.includes(np)) { dano++; notas.push('mina: −1 de Chasis'); }
  if (np === TALLER) { rep = 2; notas.push('taller: +2 de Chasis'); }
  return [np, dano, gas, rep, notas];
}
const nueva = () => ({ modo: null, pos: [0, 0], ch: [6, 6], gas: [2, 2], horda: 0, turno: 0, d: null, cruzo: [false, false], fin: false, gana: null, msg: '' });
const rango = p => (p >= 7 ? 'Leyenda del Yermo' : p >= 4 ? 'Lobo del asfalto' : 'Chatarra rodante');

export default {
  n: 6,
  init: nueva,
  apply(st, a, seat) {
    if (seat !== 0 && seat !== 1) return false;
    if (a.t === 'otra') { if (!st.fin) return false; Object.assign(st, nueva()); return true; }
    if (a.t === 'modo') { if (st.modo || (a.m !== 'horda' && a.m !== 'duelo')) return false; st.modo = a.m; if (a.m === 'horda') { st.pos = [7, 0]; st.turno = seat; st.piloto = seat; if (seat === 1) st.pos = [0, 7]; } return true; }
    if (!st.modo || st.fin || seat !== st.turno) return false;
    if (a.t === 'tira') { if (st.d || !Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false; st.d = a.d; return true; }
    if (a.t === 'marcha') {
      if (!st.d || !['corta', 'larga', 'nitro'].includes(a.v) || (a.v === 'nitro' && st.gas[seat] < 1)) return false;
      const v = a.v === 'corta' ? Math.min(...st.d) : a.v === 'larga' ? Math.max(...st.d) : st.d[0] + st.d[1];
      if (a.v === 'nitro') st.gas[seat]--;
      const [np, dano, gas, rep, notas] = avanza(st.pos[seat], v), o = 1 - seat;
      st.pos[seat] = np; st.ch[seat] = Math.min(6, st.ch[seat] - dano + rep); st.gas[seat] = Math.min(4, st.gas[seat] + gas); st.d = null;
      let t = `Velocidad ${v}: llega a la ${Math.min(np, 60)}` + (notas.length ? ' (' + notas.join('; ') + ').' : '.');
      if (st.modo === 'duelo') {
        if (np < 60 && np === st.pos[o] && !st.cruzo[o] && st.ch[o] > 0) { st.ch[o]--; t += ' Embiste al rival: −1 de Chasis.'; }
        if (np >= 60) st.cruzo[seat] = true;
        const roto = [0, 1].map(i => st.ch[i] <= 0);
        if (roto[seat] && roto[o]) { st.fin = true; st.gana = -1; t += ' Los dos coches revientan.'; }
        else if (roto[seat]) { st.fin = true; st.gana = o; t += ' El coche revienta.'; }
        else if (roto[o]) { st.fin = true; st.gana = seat; t += ' El coche rival revienta.'; }
        else if (seat === 1 && (st.cruzo[0] || st.cruzo[1])) { st.fin = true; st.gana = st.cruzo[0] && st.cruzo[1] ? (st.pos[0] === st.pos[1] ? -1 : st.pos[0] > st.pos[1] ? 0 : 1) : st.cruzo[0] ? 0 : 1; }
        else st.turno = o;
      } else {
        if (st.ch[seat] <= 0) { st.fin = true; st.gana = -2; t += ' El coche revienta.'; }
        else if (np >= 60) { st.fin = true; st.gana = seat; t += ` ¡Refugio! ${st.ch[seat] + st.gas[seat]} puntos: ${rango(st.ch[seat] + st.gas[seat])}.`; }
        else { st.horda += 4; if (st.horda >= np) { st.fin = true; st.gana = -2; t += ' La Horda te da caza.'; } else t += ` La Horda llega a la ${st.horda}.`; }
      }
      st.msg = t; return true;
    }
    return false;
  },
  render(root, st, api) {
    const yo = api.asiento ?? 0;
    if (!st.modo) { eleccion(root, 6, '¿Cómo corréis?', [['Duelo de dos pilotos', () => api.envia({ t: 'modo', m: 'duelo' }, yo)], ['A solas contra la Horda', () => api.envia({ t: 'modo', m: 'horda' }, yo)]]); return; }
    const C = 33.6, svg = lienzo('06', 344, 340, 'Carretera de sesenta casillas en zigzag'), t = st.turno;
    const xy = p => { const i = p - 1, f = Math.floor(i / 10), c = f % 2 ? 9 - (i % 10) : i % 10; return [4 + c * C, 36 + f * 50, f % 2]; };
    for (let p = 1; p <= 60; p++) {
      const [x, y] = xy(p); if (st.modo === 'horda' && p <= st.horda) svg.append(mancha(x, y, C, 46, '#1e1a18', .55));
      svg.append(letra(x + 5, y + 11, p, 10, { ancla: 'start', color: '#fffdf6' })); if (CURVAS[p]) svg.append(letra(x + C / 2, y + 36, CURVAS[p], 19, { titulo: true })); if (ATAJO[p]) svg.append(letra(x + C / 2 + (p === 18 ? 2 : -3), y + 31, ATAJO[p], 11.5, { color: '#fffdf6' })); if (p === TALLER) svg.append(letra(x + C - 6, y + 42, '+2', 12, { color: '#fffdf6' }));
    }
    const jug = st.modo === 'duelo' ? [0, 1] : [st.piloto ?? 0], juntos = st.pos[0] === st.pos[1];
    if (st.modo === 'horda') { const [x, y, r] = st.horda > 0 ? xy(Math.min(st.horda, 60)) : [-4, -6, 0]; svg.append(pieza('horda', x + C / 2, y + 24, 42, { voltea: !!r })); }
    [...jug].sort((a, b) => (a === t) - (b === t)).forEach(i => { const p = Math.min(st.pos[i], 60), [x, y, r] = p < 1 ? [14 + i * 36, -5, 0] : xy(p), dx = juntos && jug.length > 1 && p > 0 ? (i ? 5 : -5) : 0; svg.append(pieza('coche' + i, x + C / 2 + dx, y + 28 + (juntos && p > 0 ? (i ? 5 : -5) : 0), 45, { voltea: !!r })); });
    const n = i => api.nombre(i) + (api.asiento === i && !api.solo ? ' (tú)' : ''), abajo = [], est = i => [ico('corazon', 20, 'Chasis'), `${Math.max(0, st.ch[i])}/6`, ico('bidon', 21, 'Gasolina'), `${st.gas[i]}/4`];
    const cab = st.modo === 'duelo' ? marcador(api, [0, 1].map(est)) : tira([['corazon', `${Math.max(0, st.ch[jug[0]])}/6`, 'Chasis', { alerta: st.ch[jug[0]] <= 2 }], ['bidon', `${st.gas[jug[0]]}/4`, 'Gasolina'], ['refugio', `${Math.min(60, st.pos[jug[0]])}/60`, 'Tu casilla'], ['horda', st.horda, 'La Horda']]);
    if (st.fin) abajo.push(voz(st.msg, st.gana === -2 ? 'Fin del viaje.' : st.gana === -1 ? 'Empate.' : st.modo === 'duelo' ? `${n(st.gana)} gana la carrera.` : 'Has cruzado el Yermo.', 'fin'), otra(api, 'Otra carrera'));
    else if (!api.puedo(t)) abajo.push(voz(st.msg, `Turno de ${n(t)}.`));
    else if (!st.d) abajo.push(voz(st.msg, 'Te toca.'), tirar(2, () => api.envia({ t: 'tira', d: [dado(), dado()] }, t)));
    else {
      const lo = Math.min(...st.d), hi = Math.max(...st.d), m = (v, tt, x, cl) => { const [np] = avanza(st.pos[t], x); return boton([h('span', {}, `${tt}: ${x}`), h('small', {}, `llegas a la ${Math.min(60, np)}`)], () => api.envia({ t: 'marcha', v }, t), 'col ' + cl); };
      abajo.push(habla(st.d, '', 'Elige marcha. En la señal amarilla no pases del número.'), fila(m('corta', 'Corta', lo, 'primario'), m('larga', 'Larga', hi, 'primario'), st.gas[t] > 0 ? m('nitro', 'Nitro', lo + hi, '') : null));
    }
    pantalla(root, { cab, tablero: svg, abajo, alto: 98, cartel: st.fin ? (st.gana === -2 ? 'Fin del viaje' : st.gana === -1 ? 'Empate' : st.modo === 'duelo' ? `Gana ${api.nombre(st.gana)}` : '¡Refugio!') : null });
  }
};
