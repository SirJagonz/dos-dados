// 05 · Villa Cuervo — tienta a la suerte sala a sala.
import { h, COL, dado, caraDado } from '../util.js';
import { marcador, aviso, boton, otra } from './comun.js';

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
    const n = i => api.nombre(i) + (api.asiento === i ? ' (tú)' : '');
    const sala = k => {
      const fila = p => h('div', { class: 'vfila' }, Array.from({ length: LARGO[k] }, (_, i) => {
        const hecho = i < (st.prog[p][k] || 0), punto = !hecho && p === st.turno && i < (st.prog[p][k] || 0) + (st.temp[k] || 0);
        return h('span', { class: 'vcas', style: { borderColor: COL[p], background: hecho ? COL[p] : '#fff', color: COL[p] } }, punto ? '•' : '');
      }));
      const d = st.dueno[k];
      return h('div', { class: 'vsala' + (d != null ? ' sellada' : ''), style: d != null ? { background: COL[d], color: '#fff' } : null }, h('b', {}, String(k)), h('small', {}, NOMBRE[k]), d != null ? h('span', { class: 'vsello' }, 'SELLO') : [fila(0), fila(1)]);
    };
    const partes = [marcador(api, [0, 1].map(i => `${sellos(st, i)} sellos · ${st.far[i]} faroles`)),
      h('div', { class: 'vreja' }, REJA.flat().map(sala)),
      h('div', { class: 'reloj', role: 'img', 'aria-label': `Reloj: ${st.reloj} de 16 cuartos de hora` }, Array.from({ length: 16 }, (_, i) => h('span', { class: i < st.reloj ? 'ido' : '' })), h('small', {}, `${20 + Math.floor(st.reloj / 4)}:${String((st.reloj % 4) * 15).padStart(2, '0')} · medianoche a las 00:00`))];
    if (st.d) partes.push(h('div', { class: 'tirada' }, caraDado(st.d[0], 40), caraDado(st.d[1], 40), st.d.includes(1) ? null : h('b', {}, '= ' + (st.d[0] + st.d[1]))));
    if (st.msg) partes.push(aviso(st.msg));
    if (st.fase === 'fin') partes.push(aviso(st.gana < 0 ? 'Empate.' : `${n(st.gana)} se queda con Villa Cuervo.`, 'fin'), otra(api));
    else if (!api.puedo(st.turno)) partes.push(aviso(`Turno de ${n(st.turno)}.`));
    else {
      const t = st.turno, tirar = () => api.envia({ t: 'tira', d: [dado(), dado()] }, t);
      const faroles = st.far[t] > 0 && st.d ? [0, 1].map(i => boton(`Farol: repetir el ${st.d[i]}`, () => api.envia({ t: 'farol', i, r: dado() }, t))) : [];
      if (st.fase === 'tira') partes.push(boton('Tirar 2 dados', tirar, 'primario'));
      else if (st.fase === 'susto') partes.push(h('div', { class: 'fila' }, boton('Aceptar el susto', () => api.envia({ t: 'acepta' }, t), 'primario'), faroles));
      else partes.push(h('div', { class: 'fila' }, boton('Plantarme', () => api.envia({ t: 'planta' }, t), 'primario'), boton('Volver a tirar', tirar), faroles));
    }
    root.replaceChildren(...partes);
  }
};
