// 15 · La Sima — una sola lámpara para todos, basado en Deep Sea Adventure.
import { COL, dado, ico, pieza } from '../util.js';
import { lateAro, letra, tinta } from '../mano.js';
import { boton, fila, habla, lienzo, marcador, otra, pantalla, tira, voz } from './comun.js';

export const VALOR = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 10, 11, 12];
const d6 = x => Number.isInteger(x) && x >= 1 && x <= 6, paso = d => (d <= 2 ? 1 : d <= 4 ? 2 : 3), suma = a => a.reduce((x, y) => x + y, 0);
const nueva = () => ({ desc: 1, luz: 25, pos: [0, 0], dir: [1, 1], moch: [[], []], total: [0, 0], gema: Array(20).fill(true), casa: [false, false], turno: 0, fase: 'rumbo', d: null, gana: null, msg: 'Primer descenso: 25 de Luz para los dos.' });
function nuevoDescenso(st, txt) {
  st.desc++;
  if (st.desc > 3) { st.fase = 'fin'; st.gana = st.total[0] === st.total[1] ? -1 : st.total[0] > st.total[1] ? 0 : 1; st.msg = txt; return; }
  st.luz = 25; st.pos = [0, 0]; st.dir = [1, 1]; st.moch = [[], []]; st.casa = [false, false]; st.turno = (st.desc - 1) % 2; st.fase = 'rumbo'; st.d = null; st.msg = txt + ` Descenso ${st.desc}.`;
}
function siguiente(st) {
  if (st.casa[0] && st.casa[1]) { nuevoDescenso(st, 'Los dos están en el campamento.'); return; }
  let t = 1 - st.turno; if (st.casa[t]) t = 1 - t;
  st.turno = t; st.d = null; st.fase = 'rumbo';
  st.luz -= st.moch[t].length;
  if (st.luz <= 0) {
    st.luz = 0; const abajo = [0, 1].filter(i => !st.casa[i]);
    for (const i of abajo) st.moch[i] = [];
    nuevoDescenso(st, 'La lámpara se apaga: quien seguía abajo pierde su mochila.');
  }
}

export default {
  n: 15,
  init: nueva,
  apply(st, a, seat) {
    if (seat !== 0 && seat !== 1) return false;
    if (a.t === 'otra') { if (st.fase !== 'fin') return false; Object.assign(st, nueva()); return true; }
    if (st.fase === 'fin' || seat !== st.turno) return false;
    if (a.t === 'avanza') {
      if (st.fase !== 'rumbo' || !Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false;
      if (a.gira) { if (st.dir[seat] !== 1 || st.pos[seat] === 0) return false; st.dir[seat] = -1; }
      let n = Math.max(0, paso(a.d[0]) + paso(a.d[1]) - st.moch[seat].length), p = st.pos[seat]; const o = st.pos[1 - seat], dir = st.dir[seat];
      st.d = a.d; let txt = `Avanza ${n}.`;
      while (n > 0) {
        let q = p + dir; if (q === o && q >= 1 && q <= 20) q += dir;
        if (q > 20) break;
        if (q < 1) { p = 0; break; }
        p = q; n--;
      }
      st.pos[seat] = p;
      if (dir === -1 && p === 0) { const v = suma(st.moch[seat]); st.total[seat] += v; st.moch[seat] = []; st.casa[seat] = true; st.msg = txt + ` Llega al campamento y pone ${v} a salvo.`; siguiente(st); return true; }
      st.msg = txt;
      if (p >= 1 && st.gema[p - 1]) st.fase = 'recoge'; else siguiente(st);
      return true;
    }
    if (a.t === 'recoge') {
      if (st.fase !== 'recoge') return false;
      const p = st.pos[seat];
      if (a.si) { st.gema[p - 1] = false; st.moch[seat].push(VALOR[p - 1]); st.msg = `Recoge una gema de ${VALOR[p - 1]}.`; }
      siguiente(st); return true;
    }
    return false;
  },
  render(root, st, api) {
    const svg = lienzo('15', 344, 330, 'Sima de veinte repisas en zigzag bajo el campamento'), t = st.turno, n = i => api.nombre(i) + (api.asiento === i && !api.solo ? ' (tú)' : '');
    const xy = p => { if (p === 0) return [172, 34]; const i = p - 1, f = Math.floor(i / 5), c = f % 2 ? 4 - (i % 5) : i % 5; return [40 + c * 66, 96 + f * 64]; };
    for (let p = 1; p <= 20; p++) { const [x, y] = xy(p), v = VALOR[p - 1], hay = st.gema[p - 1]; if (hay) svg.append(pieza('gema' + Math.floor((v - 1) / 3), x, y - 3, 34)); svg.append(letra(x, y + 28, v, 15, { titulo: true, color: hay ? '#1e1a18' : '#7c7064' })); }
    if (st.fase === 'recoge') { const [x, y] = xy(st.pos[t]); svg.append(lateAro(x, y - 3, 21, COL[t])); }
    [0, 1].forEach(i => { const cero = st.pos[i] === 0, [x, y] = st.casa[i] ? [i ? 128 : 60, 34] : xy(st.pos[i]), dx = cero && !st.casa[i] ? (i ? 14 : -14) : st.casa[i] ? 0 : (i ? 17 : -17); svg.append(pieza('espeleo' + i, x + dx, y - (cero ? 2 : 5), 38)); if (!cero) svg.append(tinta(st.dir[i] > 0 ? `M${x + dx + (i ? 17 : -17)} ${y - 14}v14m-4-5l4 5 4-5` : `M${x + dx + (i ? 17 : -17)} ${y}v-14m-4 5l4-5 4 5`, 2.4, COL[i])); });
    const datos = tira([['lampara', st.luz, 'Luz', { alerta: st.luz <= 6 }], ['tienda', `${Math.min(st.desc, 3)}/3`, 'Descenso'], ...[0, 1].map(i => ['gema' + (i ? 3 : 1), suma(st.moch[i]), st.casa[i] ? 'a salvo' : `en ${st.moch[i].length} ${st.moch[i].length === 1 ? 'gema' : 'gemas'}`, { color: COL[i] }])]), abajo = [];
    if (st.fase === 'fin') abajo.push(voz(st.msg, st.gana < 0 ? 'Empate.' : `${n(st.gana)} saca más gemas a la superficie.`, 'fin'), otra(api, 'Otra expedición'));
    else if (!api.puedo(t)) abajo.push(habla(st.d, st.msg, `Turno de ${n(t)}.`));
    else if (st.fase === 'rumbo') { const a = g => () => api.envia({ t: 'avanza', gira: g, d: [dado(), dado()] }, t); abajo.push(voz(st.msg, st.moch[t].length ? `Cargas ${st.moch[t].length}: gastas ${st.moch[t].length} de Luz y andas ${st.moch[t].length} menos.` : 'Te toca.'), fila(boton([ico('dados', 28), st.dir[t] > 0 ? 'Seguir bajando' : 'Seguir subiendo'], a(false), 'primario'), st.dir[t] > 0 && st.pos[t] > 0 ? boton('Dar la vuelta', a(true)) : null)); }
    else { const v = VALOR[st.pos[t] - 1]; abajo.push(habla(st.d, st.msg, '¿La recoges? Pesa.'), fila(boton([ico('gema' + Math.floor((v - 1) / 3), 28), `Recoger la de ${v}`], () => api.envia({ t: 'recoge', si: true }, t), 'primario'), boton('Dejarla', () => api.envia({ t: 'recoge', si: false }, t)))); }
    pantalla(root, { cab: marcador(api, st.total.map(v => `${v} a salvo`)), datos, tablero: svg, abajo, alto: 98, cartel: st.fase === 'fin' ? (st.gana < 0 ? 'Empate' : `Gana ${api.nombre(st.gana)}`) : null });
  }
};
