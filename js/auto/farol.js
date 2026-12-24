// 13 · Farol — Mia / Mäxchen para dos: dos dados bajo un vaso y una pregunta.
import { caraDado, clave, dado, h, ico, pieza, s, sha256 } from '../util.js';
import { letra } from '../mano.js';
import { boton, fila, lienzo, marcador, necesitaRival, otra, pantalla, voz } from './comun.js';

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
    const yo = api.asiento, mio = api.priv.get(), n = i => api.nombre(i) + (yo === i ? ' (tú)' : ''), svg = lienzo('13', 344, 190, 'La mesa de la taberna'), abajo = [], u = st.ult;
    if (st.fase === 'rev' && yo === st.quien && mio.d && api.ui.env !== st.jug) { api.ui.env = st.jug; setTimeout(() => api.envia({ t: 'revela', d: mio.d, k: mio.k }, yo), 0); }
    const dd = (d, x, y, w) => d.forEach((v, i) => { const c = caraDado(v, w); c.setAttribute('x', x + i * (w + 5)); c.setAttribute('y', y + (i ? 4 : 0)); svg.append(c); });
    const globo = (tx, sub, lado = 0) => { const x = lado ? 226 : 6, w = 100; svg.append(s('path', { d: `M${x + 6} 46Q${x} 28 ${x + 14} 24H${x + w - 12}Q${x + w + 4} 28 ${x + w} 58Q${x + w} 74 ${x + w - 14} 75L${x + w + (lado ? -70 : 14)} 92L${x + w - (lado ? 82 : 30)} 76H${x + 12}Q${x} 74 ${x + 6} 46z`, fill: '#fffdf6', stroke: '#1e1a18', 'stroke-width': 2.2, 'stroke-linejoin': 'round' }), letra(x + w / 2, 41, sub, sub.length > 15 ? 11 : 13), letra(x + w / 2, 67, String(tx).replace('Pareja de', 'Pareja'), String(tx).length > 7 ? 23 : 30, { titulo: true })); };
    const falta = necesitaRival(api), tapado = () => svg.append(pieza('cubilete', 172, 148, 78)), tiene = st.fase === 'tira' && st.turno === yo && mio.jug === st.jug && mio.d;
    let txt = '';
    if (u) txt = u.tipo === 'rinde' ? `${n(u.pierde)} se rinde ante el Capitán: −1 vida.` : `Había ${nombreVal(u.real)} y se anunció ${nombreVal(u.ant)}. ` + (u.tipo === 'mentira' ? `Farol: ${n(u.pierde)}, −1 vida.` : `Era verdad: ${n(u.pierde)}, −${u.n} ${u.n > 1 ? 'vidas' : 'vida'}.`);
    if (st.fase === 'fin') { if (u && u.d) { svg.append(pieza('cubilete', 92, 146, 66, { rot: -38 })); dd(u.d, 146, 132, 42); } else tapado(); abajo.push(voz(txt, `${n(st.gana)} aguanta el último.`, 'fin'), otra(api)); }
    else if (falta) { tapado(); abajo.push(falta); }
    else if (yo == null) { tapado(); abajo.push(voz('', 'Estás mirando: los dos asientos están ocupados.')); }
    else if (st.fase === 'tira' && st.turno === yo) {
      if (st.ant != null) globo(nombreVal(st.ant), 'Te has creído');
      if (!tiene) { if (u && u.d && st.ant == null) { svg.append(pieza('cubilete', 92, 146, 66, { rot: -38 })); dd(u.d, 146, 132, 42); } else tapado(); abajo.push(voz(st.ant == null ? txt : '', st.ant != null ? 'Ahora tienes que anunciar algo más alto.' : 'Empiezas tú.'), boton([ico('cubilete', 32), 'Tirar bajo el vaso'], () => { api.priv.set({ jug: st.jug, d: [dado(), dado()], k: clave() }); api.redibuja(); }, 'primario')); }
      else {
        const real = indice(mio.d); svg.append(pieza('cubilete', 92, 146, 66, { rot: -38 })); dd(mio.d, 146, 128, 46);
        abajo.push(voz(`Tienes ${nombreVal(real)}; solo lo ves tú.`, '¿Qué anuncias? Verdad o mentira.'), h('div', { class: 'chuleta' }, VALS.map((v, i) => h('button', { class: 'btn' + (i === real ? ' real' : '') + (st.ant != null && i <= st.ant ? ' gris' : ''), type: 'button', disabled: st.ant != null && i <= st.ant, 'aria-label': nombreVal(i),
          onclick: () => api.envia({ t: 'anuncia', c: i, h: sha256(mio.k + mio.d[0] + mio.d[1]) }, yo) }, i === 20 ? [ico('capitan', 26), '21'] : i >= 14 ? [caraDado(v[0], 19), caraDado(v[0], 19)] : String(v[0] * 10 + v[1])))));
      }
    } else if (st.fase === 'tira') { tapado(); abajo.push(voz(st.ant == null ? txt : `${n(st.turno)} se lo cree.`, `${n(st.turno)} está tirando bajo el vaso…`)); }
    else if (st.fase === 'resp' && st.turno === yo) {
      tapado(); globo(st.ant === 20 ? '¡Capitán!' : nombreVal(st.ant), `${api.nombre(st.quien)} dice`);
      abajo.push(voz('', st.ant === 20 ? 'Contra el Capitán: si lo levantas y era verdad, pierdes 2 vidas.' : '¿Te lo crees? Si te lo crees, tiras tú y tendrás que superarlo.'), fila(boton(st.ant === 20 ? 'Me rindo (−1 vida)' : 'Me lo creo', () => api.envia({ t: 'cree' }, yo)), boton(st.ant === 20 ? 'Levantar el vaso' : '¡Farol!', () => api.envia({ t: 'duda' }, yo), 'primario')));
    } else if (st.fase === 'resp') { tapado(); globo(st.ant === 20 ? '¡Capitán!' : nombreVal(st.ant), 'Has dicho'); abajo.push(voz('', `${n(st.turno)} se lo piensa…`)); }
    else { tapado(); abajo.push(voz('', 'Levantando el vaso…')); }
    const vidas = i => { const l = []; for (let q = 0; q < st.v[i]; q++) l.push(ico('jarra', 17)); return l.length ? h('span', { class: 'junto' }, l) : '—'; };
    pantalla(root, { cab: marcador(api, [vidas(0), vidas(1)]), tablero: svg, abajo, alto: tiene ? 172 : 98, cartel: st.fase === 'fin' ? `Gana ${api.nombre(st.gana)}` : null });
  }
};
