// 19 · El Templo de Jade — tienta a la suerte, basado en Diamant / Incan Gold.
import { h, COL, dado, caraDado, sha256, clave } from '../util.js';
import { marcador, aviso, otra, boton, necesitaRival } from './comun.js';

export const PELIGROS = { 1: 'Serpientes', 2: 'Arañas', 3: 'Dardos', 4: 'Fuego', 5: 'Derrumbe', 6: 'Momia' };
const nueva = () => ({ tienda: [0, 0], inc: 1, dentro: [true, true], mano: [0, 0], suelo: 0, idolos: 0, vistos: [], fase: 'paso', c: [null, null], r: [null, null], ult: null, dec: null, k: 1, gana: null });
export const quienTira = st => st.dentro.indexOf(true);

function finIncursion(st) {
  if (st.inc >= 5) { st.fase = 'fin'; st.gana = st.tienda[0] > st.tienda[1] ? 0 : st.tienda[1] > st.tienda[0] ? 1 : -1; return; }
  st.inc++; st.dentro = [true, true]; st.mano = [0, 0]; st.suelo = 0; st.idolos = 0; st.vistos = []; st.fase = 'paso';
}
function resuelveSalida(st) {
  const sale = [0, 1].filter(i => st.dentro[i] && st.r[i] === 'salgo');
  st.dec = { r: [...st.r], gan: [0, 0], idolos: 0 };
  if (sale.length) {
    const parte = Math.floor(st.suelo / sale.length); st.suelo -= parte * sale.length;
    for (const i of sale) {
      let g = st.mano[i] + parte;
      if (sale.length === 1) { g += 5 * st.idolos; st.dec.idolos = st.idolos; }
      st.tienda[i] += g; st.dec.gan[i] = g; st.mano[i] = 0; st.dentro[i] = false;
    }
    if (sale.length === 1) st.idolos = 0;
  }
  st.c = [null, null]; st.r = [null, null]; st.k++;
  if (!st.dentro.includes(true)) finIncursion(st); else st.fase = 'paso';
}

export default {
  n: 19,
  init: nueva,
  apply(st, a, seat) {
    if (seat !== 0 && seat !== 1) return false;
    if (a.t === 'otra') { if (st.fase !== 'fin') return false; Object.assign(st, nueva()); return true; }
    if (a.t === 'tira') {
      if (st.fase !== 'paso' || seat !== quienTira(st) || !Array.isArray(a.d) || a.d.length !== 2 || a.d.some(x => !Number.isInteger(x) || x < 1 || x > 6)) return false;
      const [x, y] = a.d; st.dec = null; st.k++;
      if (x === 1 || y === 1) {
        const tipo = x === 1 ? y : x;
        if (st.vistos.includes(tipo)) {
          st.ult = { d: a.d, k: 'cierre', tipo, pierden: [0, 1].filter(i => st.dentro[i]), mano: [...st.mano], inc: st.inc };
          for (const i of [0, 1]) if (st.dentro[i]) st.mano[i] = 0;
          finIncursion(st); return true;
        }
        st.vistos.push(tipo); st.ult = { d: a.d, k: 'peligro', tipo };
      } else if (x === y) { st.idolos++; st.ult = { d: a.d, k: 'idolo' }; }
      else {
        const n = st.dentro.filter(Boolean).length, cada = Math.floor((x + y) / n);
        for (const i of [0, 1]) if (st.dentro[i]) st.mano[i] += cada;
        st.suelo += (x + y) % n; st.ult = { d: a.d, k: 'tesoro', cada, resto: (x + y) % n };
      }
      st.fase = 'elige'; return true;
    }
    if (a.t === 'c') { if (st.fase !== 'elige' || !st.dentro[seat] || st.c[seat] || typeof a.h !== 'string') return false; st.c[seat] = a.h; return true; }
    if (a.t === 'r') {
      if (st.fase !== 'elige' || !st.dentro[seat] || st.r[seat] || ![0, 1].every(i => !st.dentro[i] || st.c[i])) return false;
      if ((a.v !== 'sigo' && a.v !== 'salgo') || sha256(a.k + a.v) !== st.c[seat]) return false;
      st.r[seat] = a.v; if ([0, 1].every(i => !st.dentro[i] || st.r[i])) resuelveSalida(st); return true;
    }
    return false;
  },

  render(root, st, api) {
    const yo = api.asiento, mio = api.priv.get();
    const n = i => api.nombre(i) + (yo === i ? ' (tú)' : '');
    const todos = [0, 1].every(i => !st.dentro[i] || st.c[i]);
    if (st.fase === 'elige' && yo != null && st.dentro[yo] && todos && !st.r[yo] && mio.k0 === st.k && mio.v && api.ui.env !== st.k) { api.ui.env = st.k; setTimeout(() => api.envia({ t: 'r', v: mio.v, k: mio.k }, yo), 0); }
    const partes = [marcador(api, st.tienda, 'en la tienda'),
      h('div', { class: 'panel' },
        h('div', { class: 'dato' }, h('small', {}, 'Incursión'), h('b', {}, `${Math.min(st.inc, 5)} / 5`)),
        h('div', { class: 'dato' }, h('small', {}, 'Suelo'), h('b', {}, String(st.suelo))),
        h('div', { class: 'dato' }, h('small', {}, 'Ídolos (5 c/u)'), h('b', {}, String(st.idolos))),
        ...[0, 1].map(i => h('div', { class: 'dato', style: { borderColor: COL[i] } }, h('small', {}, st.dentro[i] ? 'En la mano' : 'Fuera'), h('b', { style: { color: COL[i] } }, st.dentro[i] ? String(st.mano[i]) : '—')))),
      h('div', { class: 'peligros' }, Object.entries(PELIGROS).map(([k, v]) => h('span', { class: 'pel' + (st.vistos.includes(+k) ? ' visto' : '') }, caraDado(+k, 18), ' ' + v)))];
    const u = st.ult;
    if (u) {
      const T = { peligro: `Peligro: ${PELIGROS[u.tipo]}. Si vuelve a salir, el templo se cierra.`, idolo: 'Dobles: aparece un ídolo. Se lo lleva quien salga solo.',
        tesoro: `Tesoro: ${u.cada} para cada uno de los que siguen dentro` + (u.resto ? ` y ${u.resto} al suelo.` : '.'),
        cierre: `${PELIGROS[u.tipo]} otra vez: el templo se cierra` + (u.pierden && u.pierden.length ? ` y ${u.pierden.map(n).join(' y ')} ${u.pierden.length > 1 ? 'pierden' : 'pierde'} lo que llevaba en la mano.` : '.') }[u.k];
      partes.push(h('div', { class: 'ultima' }, h('div', { class: 'tirada' }, caraDado(u.d[0], 36), caraDado(u.d[1], 36)), h('p', {}, T)));
    }
    if (st.dec) partes.push(aviso([0, 1].filter(i => st.dec.r[i]).map(i => `${n(i)}: ${st.dec.r[i] === 'salgo' ? `sale con ${st.dec.gan[i]}` : 'sigue dentro'}`).join(' · ') + (st.dec.idolos ? ` (incluye ${st.dec.idolos} ${st.dec.idolos > 1 ? 'ídolos' : 'ídolo'})` : '')));
    const falta = necesitaRival(api);
    if (st.fase === 'fin') partes.push(aviso(st.gana < 0 ? 'Empate: las dos tiendas pesan lo mismo.' : `${n(st.gana)} vuelve con la tienda más llena.`, 'fin'), otra(api, 'Otra expedición'));
    else if (falta) partes.push(falta);
    else if (yo == null) partes.push(aviso('Estás mirando: los dos asientos están ocupados.'));
    else if (st.fase === 'paso') {
      if (quienTira(st) === yo) partes.push(boton(st.vistos.length || st.mano[yo] || st.suelo || st.idolos ? 'Dar otro paso (tirar)' : 'Entrar al templo (tirar)', () => api.envia({ t: 'tira', d: [dado(), dado()] }, yo), 'primario'));
      else partes.push(aviso(`${n(quienTira(st))} da el siguiente paso…`));
    } else if (!st.dentro[yo]) partes.push(aviso('Estás fuera, a salvo. Espera a que termine la incursión.'));
    else if (st.c[yo]) partes.push(aviso(todos ? 'Abriendo las manos…' : 'Decisión tomada. Esperando a tu rival…'));
    else {
      const elige = v => { const k = clave(); api.priv.set({ k0: st.k, v, k }); api.envia({ t: 'c', h: sha256(k + v) }, yo); };
      partes.push(aviso('A la vez y en secreto: ¿sigues o sales?'),
        h('div', { class: 'fila' }, boton('Sigo dentro', () => elige('sigo'), 'primario'), boton(`Salgo con ${st.mano[yo]}`, () => elige('salgo'))));
    }
    root.replaceChildren(...partes);
  }
};
