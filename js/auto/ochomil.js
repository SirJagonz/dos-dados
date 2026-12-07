// 28 · Ochomil — carrera a piedra, papel o tijera (basado en Glico).
import { h, s, COL, sha256, clave } from '../util.js';
import { marcador, aviso, otra, necesitaRival, mano } from './comun.js';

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
    const yo = api.asiento, mio = api.priv.get();
    // Enseñar mi señal en cuanto los dos nos hemos comprometido
    if (yo != null && st.c[0] && st.c[1] && !st.r[yo] && mio.ronda === st.ronda && mio.v && api.ui.env !== st.ronda) {
      api.ui.env = st.ronda; setTimeout(() => api.envia({ t: 'r', v: mio.v, k: mio.k }, yo), 0);
    }

    const svg = s('svg', { viewBox: '0 0 706 566', class: 'tablero', role: 'img', 'aria-label': 'Montaña de treinta pasos' });
    svg.append(
      s('path', { d: 'M6 558L64 470l22 14 52-108 22 20 44-100 20 16 48-116 16 14 65-162 70 150 20-10 54 124 22-12 48 104 20-14 52 104 18-12 43 76z', fill: '#fff', stroke: '#111', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }),
      s('path', { d: 'M290 150l18 18 16-20 22 24 20-22 18 20 24-18', fill: 'none', stroke: '#111', 'stroke-width': 1.6 }),
      s('path', { d: 'M353 50V12l24 8-24 9', fill: '#111', stroke: '#111', 'stroke-width': 1.8 }),
      s('path', { d: 'M' + P.map(p => p.join(' ')).join(' L'), fill: 'none', stroke: '#111', 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }));
    P.forEach(([x, y], i) => {
      const txt = (fill, dy = 5) => s('text', { x, y: y + dy, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill }, String(i));
      if (i === 30) svg.append(s('circle', { cx: x, cy: y, r: 19, fill: '#111' }), txt('#fff', 6));
      else if (CAMP.includes(i)) svg.append(s('path', { d: `M${x - 21} ${y + 17}L${x} ${y - 22}l21 39z`, fill: '#fff', stroke: '#111', 'stroke-width': 2.2, 'stroke-linejoin': 'round' }), txt('#111', 12));
      else if (CUERDA.includes(i)) svg.append(s('circle', { cx: x, cy: y, r: 15, fill: '#111' }), txt('#fff'), s('text', { x, y: y - 20, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700 }, '+2'));
      else svg.append(s('circle', { cx: x, cy: y, r: 15, fill: '#fff', stroke: '#111', 'stroke-width': 1.8 }), txt('#111'));
    });
    const juntos = st.pos[0] === st.pos[1];
    [0, 1].forEach(i => {
      const [x, y] = P[st.pos[i]], dx = juntos ? (i ? 13 : -13) : 0;
      svg.append(s('circle', { cx: x + dx, cy: y - 24, r: 13, fill: COL[i], stroke: '#fff', 'stroke-width': 3 }),
        s('path', { d: `M${x + dx - 6} ${y - 13}l6 9 6-9z`, fill: COL[i] }));
    });

    const partes = [marcador(api, st.pos, '/ 30'), svg];
    const u = st.ult;
    if (u) {
      const quien = i => api.nombre(i) + (yo === i ? ' (tú)' : '');
      let txt;
      if (u.w == null) txt = 'Empate: nadie se mueve.';
      else {
        txt = `${quien(u.w)} gana la ronda con ${u.s[u.w]} y sube de ${u.de[u.w]} a ${u.a[u.w]}` + (u.cuerda ? ' (cuerda fija, +2)' : '') + '.';
        if (u.cae != null) txt += ` ${quien(u.cae)} cae al campamento ${u.a[u.cae]}.`;
      }
      partes.push(h('div', { class: 'ultima' },
        h('div', { class: 'duelo' }, [0, 1].map(i => h('div', { class: 'senal', style: { borderColor: COL[i] } }, mano(u.s[i], 44), h('span', {}, u.s[i])))),
        h('p', {}, txt)));
    }
    if (st.gana != null) {
      partes.push(aviso(`${api.nombre(st.gana)} hace cumbre.`, 'fin'), otra(api, 'Otra ascensión'));
    } else {
      const falta = necesitaRival(api);
      if (falta) partes.push(falta);
      else if (yo == null) partes.push(aviso('Estás mirando: los dos asientos están ocupados.'));
      else if (st.c[yo]) partes.push(aviso(st.c[1 - yo] ? 'Enseñando las manos…' : 'Señal elegida. Esperando a tu rival…'));
      else {
        const elige = v => { const k = clave(); api.priv.set({ ronda: st.ronda, v, k }); api.envia({ t: 'c', h: sha256(k + v) }, yo); };
        partes.push(h('div', { class: 'senales' }, ['piedra', 'tijera', 'papel'].map(v =>
          h('button', { class: 'senalbtn', type: 'button', onclick: () => elige(v) }, mano(v), h('b', {}, v), h('small', {}, 'sube ' + PASO[v])))),
          aviso(st.c[1 - yo] ? 'Tu rival ya ha elegido. Te toca.' : `Ronda ${st.ronda}: elige tu señal en secreto.`));
      }
    }
    root.replaceChildren(...partes);
  }
};
