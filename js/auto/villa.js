// 05 · Villa Cuervo — tienta a la suerte sala a sala.
import { COL, caraDado, dado, h, ico, pieza, s } from '../util.js';
import { aro, letra, mancha, marco, tinta } from '../mano.js';
import { boton, fila, habla, lienzo, marcador, otra, pantalla, tirar, voz } from './comun.js';

export const REJA = [[11, 4, 9], [6, 8, 10], [7, 12, 5]];
export const NOMBRE = { 11: 'Dormitorio', 4: 'Desván', 9: 'Estudio', 6: 'Biblioteca', 8: 'Escalera', 10: 'Galería', 7: 'Salón', 12: 'Cripta', 5: 'Cocina' };
export const LARGO = { 4: 1, 5: 2, 6: 2, 7: 3, 8: 3, 9: 3, 10: 2, 11: 2, 12: 1 };
const LINEAS = [...REJA, ...[0, 1, 2].map(c => REJA.map(f => f[c])), [0, 1, 2].map(i => REJA[i][i]), [0, 1, 2].map(i => REJA[i][2 - i])];
const d6 = x => Number.isInteger(x) && x >= 1 && x <= 6;
const sellos = (st, p) => Object.values(st.dueno).filter(v => v === p).length;
const cruces = (st, p) => Object.values(st.prog[p]).reduce((a, b) => a + b, 0);
function ganador(st) {
  for (const p of [0, 1]) if (LINEAS.some(l => l.every(k => st.dueno[k] === p)) || sellos(st, p) >= 5) return p;
  return null;
}
const nueva = () => ({ prog: [{}, {}], temp: {}, dueno: {}, far: [3, 3], reloj: 0, turno: 0, d: null, ult: null, fase: 'tira', gana: null, msg: '' });
function anota(st) { // aplica la tirada vigente (sin unos)
  const k = st.d[0] + st.d[1], p = st.turno; st.ult = null;
  if (st.dueno[k] == null && (st.prog[p][k] || 0) + (st.temp[k] || 0) < LARGO[k]) { st.temp[k] = (st.temp[k] || 0) + 1; st.ult = k; st.msg = `${k}: un punto en ${NOMBRE[k]}.`; }
  else st.msg = `${k}: ${NOMBRE[k]} ${st.dueno[k] != null ? 'ya tiene sello' : 'ya está llena en tu fila'}; no anotas nada.`;
  st.fase = 'decide';
}
function medianoche(st) {
  const a = [sellos(st, 0), sellos(st, 1)], c = [cruces(st, 0), cruces(st, 1)];
  st.fase = 'fin'; st.gana = a[0] !== a[1] ? (a[0] > a[1] ? 0 : 1) : c[0] !== c[1] ? (c[0] > c[1] ? 0 : 1) : -1; st.msg = 'Medianoche.';
}

export default {
  n: 5,
  init: nueva,
  apply(st, a, seat) {
    if (seat !== 0 && seat !== 1) return false;
    if (a.t === 'otra') { if (st.fase !== 'fin') return false; Object.assign(st, nueva()); return true; }
    if (st.fase === 'fin' || seat !== st.turno) return false;
    if (a.t === 'tira') {
      if (st.fase !== 'tira' && st.fase !== 'decide') return false;
      if (!Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false;
      st.d = a.d; if (a.d.includes(1)) { st.fase = 'susto'; st.ult = null; st.msg = '¡Sale un 1! La casa despierta.'; } else anota(st);
      return true;
    }
    if (a.t === 'farol') {
      if ((st.fase !== 'susto' && st.fase !== 'decide') || st.far[seat] < 1 || (a.i !== 0 && a.i !== 1) || !d6(a.r) || !st.d) return false;
      if (st.ult != null) { st.temp[st.ult]--; st.ult = null; }
      st.far[seat]--; st.d[a.i] = a.r;
      if (st.d.includes(1)) { st.fase = 'susto'; st.msg = 'Farol gastado… y sigue habiendo un 1.'; } else anota(st);
      return true;
    }
    if (a.t === 'acepta') {
      if (st.fase !== 'susto') return false;
      st.temp = {}; st.d = null; st.ult = null; st.reloj++; st.msg = 'Susto: pierdes los puntos del turno y el reloj avanza un cuarto de hora.';
      if (st.reloj >= 16) medianoche(st); else { st.turno = 1 - seat; st.fase = 'tira'; }
      return true;
    }
    if (a.t === 'planta') {
      if (st.fase !== 'decide') return false;
      const nuevos = [];
      for (const [k, v] of Object.entries(st.temp)) { st.prog[seat][k] = (st.prog[seat][k] || 0) + v; if (v && st.prog[seat][k] >= LARGO[k] && st.dueno[k] == null) { st.dueno[k] = seat; nuevos.push(NOMBRE[k]); } }
      st.temp = {}; st.d = null; st.ult = null; st.msg = nuevos.length ? `Sello en ${nuevos.join(' y ')}.` : 'Se planta y asegura sus puntos.';
      const g = ganador(st);
      if (g != null) { st.fase = 'fin'; st.gana = g; } else if (Object.keys(st.dueno).length === 9) medianoche(st); else { st.turno = 1 - seat; st.fase = 'tira'; }
      return true;
    }
    return false;
  },
  render(root, st, api) {
    const n = i => api.nombre(i) + (api.asiento === i && !api.solo ? ' (tú)' : ''), t = st.turno, svg = lienzo('05', 344, 344, 'Villa Cuervo: nueve salas');
    REJA.forEach((f, r) => f.forEach((k, c) => {
      const x = 14 + c * 106, y = 70 + r * 88, d = st.dueno[k];
      if (st.d && st.d[0] + st.d[1] === k && !st.d.includes(1)) svg.append(mancha(x, y, 104, 86, '#f2c84b', .4), tinta(marco(x + 1, y + 1, 102, 84), 3.2, '#e2803a'));
      svg.append(s('circle', { cx: x + 15, cy: y + 15, r: 12.5, fill: '#fffdf6' }), tinta(aro(x + 15, y + 15, 12.5), 1.7), letra(x + 15, y + 21, k, 18, { titulo: true }), letra(x + 5, y + 81, NOMBRE[k], 11.5, { ancla: 'start' }));
      if (d != null) { svg.append(mancha(x, y, 104, 86, COL[d], .3), pieza('sello' + d, x + 54, y + 45, 66)); return; }
      for (const p of [0, 1]) for (let i = 0; i < LARGO[k]; i++) {
        const X = x + 6 + i * 14.5, Y = y + 33 + p * 16, hecho = i < (st.prog[p][k] || 0), punto = !hecho && p === t && i < (st.prog[p][k] || 0) + (st.temp[k] || 0);
        svg.append(mancha(X, Y, 11.5, 12, hecho ? COL[p] : '#fffdf6', 1), tinta(marco(X, Y, 11.5, 12), 1.7, COL[p])); if (punto) svg.append(tinta(`M${X + 2} ${Y + 2}l7.5 8M${X + 9.5} ${Y + 2}l-7.5 8`, 2.2, COL[p]));
      }
    }));
    const cab = marcador(api, [0, 1].map(i => [ico(`sello${i}`, 21, 'Sellos'), sellos(st, i), ico('farol', 21, 'Faroles'), st.far[i]]), { centro: `${20 + Math.floor(st.reloj / 4) === 24 ? '00' : 20 + Math.floor(st.reloj / 4)}:${String((st.reloj % 4) * 15).padStart(2, '0')}` }), abajo = [];
    if (st.fase === 'fin') abajo.push(voz(st.msg, st.gana < 0 ? 'Empate.' : `${n(st.gana)} se queda con Villa Cuervo.`, 'fin'), otra(api));
    else if (!api.puedo(t)) abajo.push(habla(st.d, st.msg, `Turno de ${n(t)}.`));
    else {
      const tira2 = () => api.envia({ t: 'tira', d: [dado(), dado()] }, t), faroles = st.far[t] > 0 && st.d ? fila([0, 1].map(i => boton([ico('farol', 25), `Repetir el ${st.d[i]}`], () => api.envia({ t: 'farol', i, r: dado() }, t), 'mini'))) : null;
      if (st.fase === 'tira') abajo.push(voz(st.msg, 'Te toca. Un 1 despierta a la casa.'), tirar(2, tira2));
      else if (st.fase === 'susto') abajo.push(h('div', { class: 'habla' }, ico('fantasma', 44), h('span', { class: 'dados' }, st.d.map(x => caraDado(x, 36))), voz('', st.msg)), boton('Aceptar el susto', () => api.envia({ t: 'acepta' }, t), 'primario'), faroles);
      else abajo.push(habla(st.d, st.msg), fila(boton('Plantarme', () => api.envia({ t: 'planta' }, t), 'primario'), boton('Volver a tirar', tira2)), faroles);
    }
    pantalla(root, { cab, tablero: svg, abajo, alto: 142, cartel: st.fase === 'fin' ? (st.gana < 0 ? 'Empate' : `Gana ${api.nombre(st.gana)}`) : null });
  }
};
