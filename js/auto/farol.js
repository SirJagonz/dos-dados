// 13 · Farol — Mia / Mäxchen para dos: dos dados bajo un vaso y una pregunta.
import { h, COL, dado, caraDado, sha256, clave } from '../util.js';
import { marcador, aviso, otra, boton, necesitaRival } from './comun.js';

export const VALS = [[3, 1], [3, 2], [4, 1], [4, 2], [4, 3], [5, 1], [5, 2], [5, 3], [5, 4], [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
  [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [2, 1]];
export const indice = ([a, b]) => { const x = Math.max(a, b), y = Math.min(a, b); return VALS.findIndex(v => v[0] === x && v[1] === y); };
export const nombreVal = i => (i === 20 ? '21 · El Capitán' : i >= 14 ? `Pareja de ${VALS[i][0]}` : String(VALS[i][0] * 10 + VALS[i][1]));
const nueva = () => ({ v: [6, 6], turno: 0, fase: 'tira', ant: null, quien: null, hh: null, ult: null, gana: null, jug: 1 });

function pierde(st, p, n, info) {
  st.v[p] = Math.max(0, st.v[p] - n); st.ult = { ...info, pierde: p, n }; st.jug++;
  if (st.v[p] === 0) { st.gana = 1 - p; st.fase = 'fin'; }
  else { st.ant = null; st.quien = null; st.hh = null; st.fase = 'tira'; st.turno = p; }
}

export default {
  n: 13,
  init: nueva,
  apply(st, a, seat) {
    if (seat !== 0 && seat !== 1) return false;
    if (a.t === 'otra') { if (st.fase !== 'fin') return false; Object.assign(st, nueva()); return true; }
    if (a.t === 'anuncia') {
      if (st.fase !== 'tira' || seat !== st.turno || !Number.isInteger(a.c) || a.c < 0 || a.c > 20 || (st.ant != null && a.c <= st.ant) || typeof a.h !== 'string') return false;
      st.ant = a.c; st.quien = seat; st.hh = a.h; st.fase = 'resp'; st.turno = 1 - seat; st.jug++; return true;
    }
    if (a.t === 'cree') {
      if (st.fase !== 'resp' || seat !== st.turno) return false;
      if (st.ant === 20) pierde(st, seat, 1, { tipo: 'rinde' }); else st.fase = 'tira';
      return true;
    }
    if (a.t === 'duda') { if (st.fase !== 'resp' || seat !== st.turno) return false; st.fase = 'rev'; return true; }
    if (a.t === 'revela') {
      if (st.fase !== 'rev' || seat !== st.quien || !Array.isArray(a.d) || a.d.length !== 2 || a.d.some(x => !Number.isInteger(x) || x < 1 || x > 6)) return false;
      if (sha256(a.k + a.d[0] + a.d[1]) !== st.hh) return false;
      const real = indice(a.d), ant = st.ant;
      if (real < ant) pierde(st, st.quien, 1, { tipo: 'mentira', d: a.d, real, ant });
      else pierde(st, 1 - st.quien, ant === 20 ? 2 : 1, { tipo: 'verdad', d: a.d, real, ant });
      return true;
    }
    return false;
  },

  render(root, st, api) {
    const yo = api.asiento, mio = api.priv.get();
    const n = i => api.nombre(i) + (yo === i ? ' (tú)' : '');
    if (st.fase === 'rev' && yo === st.quien && mio.d && api.ui.env !== st.jug) { api.ui.env = st.jug; setTimeout(() => api.envia({ t: 'revela', d: mio.d, k: mio.k }, yo), 0); }
    const partes = [marcador(api, st.v, 'vidas')];
    const u = st.ult;
    if (u) {
      let t;
      if (u.tipo === 'rinde') t = `${n(u.pierde)} se rinde ante el Capitán y pierde 1 vida.`;
      else t = `Se levanta el vaso: había ${nombreVal(u.real)} y se había anunciado ${nombreVal(u.ant)}. ` + (u.tipo === 'mentira' ? `Era un farol: ${n(u.pierde)} pierde 1 vida.` : `Era verdad: ${n(u.pierde)} pierde ${u.n} ${u.n > 1 ? 'vidas' : 'vida'}.`);
      partes.push(h('div', { class: 'ultima' }, u.d ? h('div', { class: 'tirada' }, caraDado(u.d[0], 34), caraDado(u.d[1], 34)) : null, h('p', {}, t)));
    }
    const falta = necesitaRival(api);
    if (st.fase === 'fin') partes.push(aviso(`${n(st.gana)} aguanta el último.`, 'fin'), otra(api));
    else if (falta) partes.push(falta);
    else if (yo == null) partes.push(aviso('Estás mirando: los dos asientos están ocupados.'));
    else if (st.fase === 'tira' && st.turno === yo) {
      const tengo = mio.jug === st.jug && mio.d;
      if (st.ant != null) partes.push(aviso(`Te has creído ${nombreVal(st.ant)}. Ahora tienes que anunciar algo más alto.`));
      if (!tengo) partes.push(boton('Tirar bajo el vaso', () => { api.priv.set({ jug: st.jug, d: [dado(), dado()], k: clave() }); api.redibuja(); }, 'primario'));
      else {
        const real = indice(mio.d);
        partes.push(h('div', { class: 'vaso' }, h('small', {}, 'Solo tú ves esto'), h('div', { class: 'tirada' }, caraDado(mio.d[0], 46), caraDado(mio.d[1], 46)), h('b', {}, 'Tienes ' + nombreVal(real))),
          aviso('¿Qué anuncias? Puede ser verdad o mentira.'),
          h('div', { class: 'escalera' }, VALS.map((_, i) => i).filter(i => st.ant == null || i > st.ant).map(i =>
            h('button', { class: 'chip' + (i === real ? ' real' : '') + (i >= 14 ? ' par' : ''), type: 'button', onclick: () => api.envia({ t: 'anuncia', c: i, h: sha256(mio.k + mio.d[0] + mio.d[1]) }, yo) }, nombreVal(i)))));
      }
    } else if (st.fase === 'tira') partes.push(aviso(`${n(st.turno)} está tirando bajo el vaso…`));
    else if (st.fase === 'resp' && st.turno === yo) {
      partes.push(h('div', { class: 'anuncio', style: { borderColor: COL[st.quien] } }, h('small', {}, `${n(st.quien)} anuncia`), h('b', {}, nombreVal(st.ant))));
      if (st.ant === 20) partes.push(h('div', { class: 'fila' }, boton('Me rindo (pierdo 1 vida)', () => api.envia({ t: 'cree' }, yo)), boton('Levantar el vaso', () => api.envia({ t: 'duda' }, yo), 'primario')),
        aviso('Contra el Capitán: si levantas el vaso y era verdad, pierdes 2 vidas.'));
      else partes.push(h('div', { class: 'fila' }, boton('Me lo creo', () => api.envia({ t: 'cree' }, yo)), boton('¡Farol!', () => api.envia({ t: 'duda' }, yo), 'primario')));
    } else if (st.fase === 'resp') partes.push(aviso(`Has anunciado ${nombreVal(st.ant)}. ${n(st.turno)} se lo piensa…`));
    else partes.push(aviso('Levantando el vaso…'));
    root.replaceChildren(...partes);
  }
};
