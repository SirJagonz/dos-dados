// 28 · Ochomil — carrera a piedra, papel o tijera (basado en Glico).
import { COL, clave, h, ico, pieza, s, sha256 } from '../util.js';
import { letra } from '../mano.js';
import { lienzo, marcador, necesitaRival, otra, pantalla, voz } from './comun.js';

const FILAS = [[520, 80, 626, 7], [440, 576, 130, 6], [360, 172, 534, 6], [280, 482, 224, 5], [200, 286, 420, 4], [130, 384, 322, 2]];
export const P = [];
for (const [y, x0, x1, n] of FILAS) for (let i = 0; i < n; i++) P.push([Math.round((x0 + (x1 - x0) * i / (n - 1)) * 10) / 10, y]);
P.push([353, 76]);
export const CAMP = [0, 6, 12, 18, 24], CUERDA = [3, 9, 15, 21, 26], PASO = { piedra: 2, tijera: 3, papel: 5 };
const VENCE = { piedra: 'tijera', tijera: 'papel', papel: 'piedra' };
const campo = p => Math.max(...CAMP.filter(c => c <= p));

function resuelve(st) {
  const [a, b] = st.r, de = [...st.pos];
  let w = null, cae = null, cuerda = false;
  if (a !== b) {
    w = VENCE[a] === b ? 0 : 1;
    let p = st.pos[w] + PASO[st.r[w]];
    if (p >= 30) { p = 30; st.gana = w; }
    else {
      if (CUERDA.includes(p)) { p += 2; cuerda = true; }
      const o = 1 - w;
      if (p === st.pos[o] && !CAMP.includes(p)) { st.pos[o] = campo(p); cae = o; }
    }
    st.pos[w] = p;
  }
  st.ult = { s: [a, b], w, de, a: [...st.pos], cae, cuerda, ronda: st.ronda };
  st.c = [null, null]; st.r = [null, null]; st.ronda++;
}

export default {
  n: 28,
  init: () => ({ pos: [0, 0], c: [null, null], r: [null, null], ronda: 1, ult: null, gana: null }),
  apply(st, a, seat) {
    if (seat !== 0 && seat !== 1) return false;
    if (a.t === 'otra') { if (st.gana == null) return false; Object.assign(st, this.init()); return true; }
    if (st.gana != null) return false;
    if (a.t === 'c') { if (st.c[seat] || typeof a.h !== 'string' || a.h.length !== 64) return false; st.c[seat] = a.h; return true; }
    if (a.t === 'r') {
      if (!st.c[0] || !st.c[1] || st.r[seat] || !PASO[a.v] || sha256(a.k + a.v) !== st.c[seat]) return false;
      st.r[seat] = a.v; if (st.r[0] && st.r[1]) resuelve(st); return true;
    }
    return false;
  },

  render(root, st, api) {
    const yo = api.asiento, mio = api.priv.get(), n = i => api.nombre(i) + (yo === i ? ' (tú)' : ''), pos = i => [P[i][0] * .4873, 14 + (i === 30 ? 72 : P[i][1]) * .574], svg = lienzo('28', 344, 332, 'Montaña de treinta pasos'), abajo = [], u = st.ult;
    // Enseñar mi señal en cuanto los dos nos hemos comprometido
    if (yo != null && st.c[0] && st.c[1] && !st.r[yo] && mio.ronda === st.ronda && mio.v && api.ui.env !== st.ronda) { api.ui.env = st.ronda; setTimeout(() => api.envia({ t: 'r', v: mio.v, k: mio.k }, yo), 0); }
    P.forEach((_, i) => { const [x, y] = pos(i), camp = CAMP.includes(i), cu = CUERDA.includes(i); svg.append(letra(x, y + (camp ? 8 : 4), i, camp ? 11 : 11.5, { titulo: true, color: cu ? '#fffdf6' : '#1e1a18' })); if (cu) svg.append(letra(x + 13, y - 7, '+2', 11, { color: '#2f6a42', halo: '#fffdf6' })); });
    const juntos = st.pos[0] === st.pos[1]; [0, 1].forEach(i => { const [x, y] = pos(st.pos[i]); svg.append(pieza('alpinista' + i, x + (juntos ? (i ? 14 : -14) : 0), y - 21, 42)); });
    const txt = u ? (u.w == null ? 'Empate: nadie se mueve.' : `${n(u.w)} sube de ${u.de[u.w]} a ${u.a[u.w]}` + (u.cuerda ? ' (cuerda fija, +2)' : '') + '.' + (u.cae != null ? ` ${n(u.cae)} cae al campamento ${u.a[u.cae]}.` : '')) : '';
    const res = (pide, cl) => h('div', { class: 'habla' }, u ? h('span', { class: 'dados' }, [0, 1].map(i => { const m = ico(u.s[i], 40, u.s[i]); m.style.borderBottom = `4px solid ${COL[i]}`; return m; })) : null, voz(txt, pide, cl)), falta = necesitaRival(api);
    const senales = activo => h('div', { class: 'senales' }, ['piedra', 'tijera', 'papel'].map(v => h('button', { class: 'btn', type: 'button', disabled: !activo, onclick: () => { const kk = clave(); api.priv.set({ ronda: st.ronda, v, k: kk }); api.envia({ t: 'c', h: sha256(kk + v) }, yo); } }, ico(v, 58, v), h('small', {}, `sube ${PASO[v]}`))));
    if (st.gana != null) abajo.push(res(`${n(st.gana)} hace cumbre.`, 'fin'), otra(api, 'Otra ascensión'));
    else if (falta) abajo.push(falta);
    else if (yo == null) abajo.push(res('Estás mirando.'));
    else if (st.c[yo]) abajo.push(res(st.c[1 - yo] ? 'Enseñando las manos…' : 'Señal elegida. Esperando a tu rival…'), senales(false));
    else abajo.push(res(st.c[1 - yo] ? 'Tu rival ya ha elegido. Te toca.' : 'Elige tu señal en secreto.'), senales(true));
    pantalla(root, { cab: marcador(api, st.pos.map(p => `${p}/30`)), tablero: svg, abajo, alto: 136, cartel: st.gana != null ? `Gana ${api.nombre(st.gana)}` : null });
  }
};
