// 15 · La Sima — una sola lámpara para todos, basado en Deep Sea Adventure.
import { h, s, COL, dado, caraDado } from '../util.js';
import { marcador, aviso, boton, otra } from './comun.js';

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
    const svg = s('svg', { viewBox: '0 0 340 330', class: 'tablero', role: 'img', 'aria-label': 'Sima de veinte repisas en zigzag bajo el campamento' });
    const xy = p => { if (p === 0) return [170, 26]; const i = p - 1, f = Math.floor(i / 5), c = f % 2 ? 4 - (i % 5) : i % 5; return [42 + c * 64, 86 + f * 62]; };
    let d = `M${xy(0).join(' ')}`; for (let p = 1; p <= 20; p++) d += 'L' + xy(p).join(' ');
    svg.append(s('path', { d, fill: 'none', stroke: '#111', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }), s('rect', { x: 110, y: 8, width: 120, height: 34, fill: '#fff', stroke: '#111', 'stroke-width': 2 }), s('text', { x: 170, y: 30, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700 }, 'CAMPAMENTO'));
    for (let p = 1; p <= 20; p++) { const [x, y] = xy(p), hay = st.gema[p - 1]; svg.append(s('rect', { x: x - 24, y: y - 20, width: 48, height: 40, rx: 4, fill: hay ? '#fff' : '#ddd', stroke: '#111', 'stroke-width': 1.4 }), s('text', { x, y: y + 7, 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 700, fill: hay ? '#111' : '#999', 'text-decoration': hay ? null : 'line-through' }, String(VALOR[p - 1]))); }
    [0, 1].forEach(i => { if (st.casa[i]) return; const [x, y] = xy(st.pos[i]); svg.append(s('circle', { cx: x + (i ? 15 : -15), cy: y - (st.pos[i] ? 16 : -22), r: 8, fill: COL[i], stroke: '#fff', 'stroke-width': 2.5 })); });
    const n = i => api.nombre(i) + (api.asiento === i ? ' (tú)' : ''), t = st.turno;
    const partes = [marcador(api, st.total.map(v => `${v} a salvo`)),
      h('div', { class: 'panel' }, h('div', { class: 'dato' }, h('small', {}, 'Descenso'), h('b', {}, `${Math.min(st.desc, 3)}/3`)), h('div', { class: 'dato' }, h('small', {}, 'Luz'), h('b', {}, String(st.luz))),
        ...[0, 1].map(i => h('div', { class: 'dato', style: { borderColor: COL[i], gridColumn: i ? 'span 2' : null } }, h('small', {}, st.casa[i] ? 'En el campamento' : `Mochila ${st.dir[i] < 0 ? '· sube' : '· baja'}`), h('b', { style: { color: COL[i] } }, st.moch[i].length ? st.moch[i].join('+') : '—')))), svg];
    if (st.d) partes.push(h('div', { class: 'tirada' }, caraDado(st.d[0], 34), caraDado(st.d[1], 34), h('small', {}, '1–2 vale 1 · 3–4 vale 2 · 5–6 vale 3 · menos 1 por gema que cargues')));
    if (st.msg) partes.push(aviso(st.msg));
    if (st.fase === 'fin') partes.push(aviso(st.gana < 0 ? 'Empate.' : `${n(st.gana)} saca más gemas a la superficie.`, 'fin'), otra(api, 'Otra expedición'));
    else if (!api.puedo(t)) partes.push(aviso(`Turno de ${n(t)}.`));
    else if (st.fase === 'rumbo') partes.push(h('div', { class: 'fila' }, boton(st.dir[t] > 0 ? 'Seguir bajando (tirar)' : 'Seguir subiendo (tirar)', () => api.envia({ t: 'avanza', gira: false, d: [dado(), dado()] }, t), 'primario'),
      st.dir[t] > 0 && st.pos[t] > 0 ? boton('Dar media vuelta y subir (tirar)', () => api.envia({ t: 'avanza', gira: true, d: [dado(), dado()] }, t)) : null));
    else partes.push(h('div', { class: 'fila' }, boton(`Recoger la gema de ${VALOR[st.pos[t] - 1]}`, () => api.envia({ t: 'recoge', si: true }, t), 'primario'), boton('Dejarla', () => api.envia({ t: 'recoge', si: false }, t))));
    root.replaceChildren(...partes);
  }
};
