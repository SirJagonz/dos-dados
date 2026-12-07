// 06 · Carretera de Ceniza — carrera de 60 casillas: duelo de dos pilotos o en solitario contra la Horda.
import { h, s, COL, dado, caraDado } from '../util.js';
import { marcador, aviso, boton } from './comun.js';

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
    if (!st.modo) {
      root.replaceChildren(aviso('¿Cómo corréis?'), h('div', { class: 'fila' },
        boton('Duelo de dos pilotos', () => api.envia({ t: 'modo', m: 'duelo' }, api.asiento ?? 0), 'primario'), boton('En solitario contra la Horda', () => api.envia({ t: 'modo', m: 'horda' }, api.asiento ?? 0))));
      return;
    }
    const C = 34, svg = s('svg', { viewBox: `0 0 ${10 * C + 8} ${7 * C + 8}`, class: 'tablero', role: 'img', 'aria-label': 'Carretera de sesenta casillas en zigzag' });
    const xy = k => { const i = k - 1, r = Math.floor(i / 10), c = r % 2 ? 9 - (i % 10) : i % 10; return [4 + c * C, 4 + (r + 1) * C]; };
    svg.append(s('text', { x: 6, y: 22, 'font-size': 13, 'font-weight': 700 }, 'SALIDA →'), s('text', { x: 10 * C, y: 22, 'font-size': 13, 'font-weight': 700, 'text-anchor': 'end' }, 'La casilla 60 es el Refugio'));
    for (let k = 1; k <= 60; k++) {
      const [x, y] = xy(k), cur = CURVAS[k], esp = cur ? 'curva' : BIDON.includes(k) ? 'bidon' : MINA.includes(k) ? 'mina' : k === TALLER ? 'taller' : ATAJO[k] ? 'atajo' : '';
      svg.append(s('rect', { x, y, width: C, height: C, fill: st.modo === 'horda' && k <= st.horda ? '#bbb' : esp === 'curva' ? '#111' : '#fff', stroke: '#111', 'stroke-width': 1.2 }));
      const txt = esp === 'curva' ? '≤' + cur : esp === 'bidon' ? '+G' : esp === 'mina' ? '✹' : esp === 'taller' ? '+2' : esp === 'atajo' ? '»' + ATAJO[k] : '';
      svg.append(s('text', { x: x + 3, y: y + 10, 'font-size': 8.5, fill: esp === 'curva' ? '#fff' : '#555' }, String(k)));
      if (txt) svg.append(s('text', { x: x + C / 2, y: y + C / 2 + 8, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: esp === 'curva' ? '#fff' : '#111' }, txt));
    }
    const jug = st.modo === 'duelo' ? [0, 1] : [st.piloto ?? 0];
    jug.forEach(i => { const p = Math.min(st.pos[i], 60); if (p < 1) return; const [x, y] = xy(p), dx = st.modo === 'duelo' && st.pos[0] === st.pos[1] ? (i ? 8 : -8) : 0; svg.append(s('circle', { cx: x + C / 2 + dx, cy: y + C / 2, r: 9, fill: COL[i], stroke: '#fff', 'stroke-width': 2.5 })); });
    const n = i => api.nombre(i) + (api.asiento === i ? ' (tú)' : '');
    const partes = [st.modo === 'duelo' ? marcador(api, [0, 1].map(i => `casilla ${Math.min(st.pos[i], 60)}`)) : null,
      h('div', { class: 'panel' }, ...jug.flatMap(i => [h('div', { class: 'dato', style: { borderColor: COL[i] } }, h('small', {}, 'Chasis'), h('b', {}, `${Math.max(0, st.ch[i])}/6`)), h('div', { class: 'dato', style: { borderColor: COL[i] } }, h('small', {}, 'Gasolina'), h('b', {}, `${st.gas[i]}/4`))]),
        st.modo === 'horda' ? h('div', { class: 'dato' }, h('small', {}, 'Horda'), h('b', {}, String(st.horda))) : null),
      svg, h('p', { class: 'nota' }, '≤N paso estrecho (más rápido, derrapas) · +G bidón · ✹ mina · +2 taller · » atajo')];
    if (st.msg) partes.push(aviso(st.msg));
    if (st.fin) partes.push(aviso(st.gana === -2 ? 'Fin del viaje.' : st.gana === -1 ? 'Empate.' : st.modo === 'duelo' ? `${n(st.gana)} gana la carrera.` : 'Has cruzado el Yermo.', 'fin'), boton('Otra carrera', () => api.envia({ t: 'otra' }, api.asiento ?? 0), 'primario'));
    else if (!api.puedo(st.turno)) partes.push(aviso(`Turno de ${n(st.turno)}.`));
    else if (!st.d) partes.push(boton('Tirar 2 dados', () => api.envia({ t: 'tira', d: [dado(), dado()] }, st.turno), 'primario'));
    else {
      const lo = Math.min(...st.d), hi = Math.max(...st.d), t = st.turno;
      partes.push(h('div', { class: 'tirada' }, caraDado(st.d[0], 40), caraDado(st.d[1], 40), h('b', {}, 'Elige marcha')),
        h('div', { class: 'fila' }, boton(`Corta: ${lo}`, () => api.envia({ t: 'marcha', v: 'corta' }, t), 'primario'), boton(`Larga: ${hi}`, () => api.envia({ t: 'marcha', v: 'larga' }, t), 'primario'),
          st.gas[t] > 0 ? boton(`Nitro: ${lo + hi} (−1 gasolina)`, () => api.envia({ t: 'marcha', v: 'nitro' }, t)) : null));
    }
    root.replaceChildren(...partes.filter(Boolean));
  }
};
