// 20 · Landnám — cada tirada es una parcela; dos clanes y un fiordo.
import { h, s, COL, dado, caraDado } from '../util.js';
import { marcador, aviso, boton, otra } from './comun.js';

const NR = 12, NC = 16, rot = ([r, c]) => [13 - r, 17 - c], k = (r, c) => r + ',' + c;
const con = l => [...l, ...l.map(rot)].map(p => k(...p));
const AGUA = con([[1, 8], [2, 8], [3, 8], [3, 9], [6, 8]]), RUNA = con([[2, 3], [4, 6], [5, 12], [2, 13], [6, 10]]), DRAKKAR = ['12,1', '1,16'];
const d6 = x => Number.isInteger(x) && x >= 1 && x <= 6;
export function cabe(st, seat, r, c, hh, w) {
  if (!Number.isInteger(r) || !Number.isInteger(c) || r < 1 || c < 1 || r + hh - 1 > NR || c + w - 1 > NC) return false;
  let toca = false, cubre = false;
  for (let a = r; a < r + hh; a++) for (let b = c; b < c + w; b++) {
    const kk = k(a, b); if (AGUA.includes(kk) || st.g[kk] != null) return false;
    if (kk === DRAKKAR[seat]) cubre = true;
    if ([[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]].some(q => st.g[k(...q)] === seat)) toca = true;
  }
  return st.primera[seat] ? cubre : toca;
}
export function opciones(st, seat) { const o = [], [a, b] = st.d; for (const [hh, w] of a === b ? [[a, b]] : [[a, b], [b, a]]) for (let r = 1; r <= NR; r++) for (let c = 1; c <= NC; c++) if (cabe(st, seat, r, c, hh, w)) o.push([r, c, hh, w]); return o; }
export const puntos = (st, p) => Object.entries(st.g).filter(e => e[1] === p).reduce((a, [kk]) => a + 1 + (RUNA.includes(kk) ? 3 : 0), 0);
const nueva = () => ({ g: {}, parc: [], tor: [0, 0], primera: [true, true], turno: 0, d: null, fin: false, gana: null, msg: 'El Clan del Cuervo (azul) desembarca abajo a la izquierda; el del Oso, arriba a la derecha.' });
function pasa(st) {
  st.d = null; const o = 1 - st.turno;
  if (st.tor[0] >= 3 && st.tor[1] >= 3) { st.fin = true; const p = [puntos(st, 0), puntos(st, 1)]; st.gana = p[0] === p[1] ? -1 : p[0] > p[1] ? 0 : 1; return; }
  if (st.tor[o] < 3) st.turno = o;
}

export default {
  n: 20,
  init: nueva,
  apply(st, a, seat) {
    if (seat !== 0 && seat !== 1) return false;
    if (a.t === 'otra') { if (!st.fin) return false; Object.assign(st, nueva()); return true; }
    if (st.fin || seat !== st.turno) return false;
    if (a.t === 'tira') { if (st.d || !Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false; st.d = a.d; st.msg = ''; return true; }
    if (!st.d) return false;
    if (a.t === 'pon') {
      const ok = (a.h === st.d[0] && a.w === st.d[1]) || (a.h === st.d[1] && a.w === st.d[0]);
      if (!ok || !cabe(st, seat, a.r, a.c, a.h, a.w)) return false;
      for (let r = a.r; r < a.r + a.h; r++) for (let c = a.c; c < a.c + a.w; c++) st.g[k(r, c)] = seat;
      st.parc.push({ s: seat, r: a.r, c: a.c, h: a.h, w: a.w }); st.primera[seat] = false; st.msg = `Parcela de ${a.h * a.w} casillas.`; pasa(st); return true;
    }
    if (a.t === 'tormenta') { if (opciones(st, seat).length) return false; st.tor[seat]++; st.msg = st.tor[seat] >= 3 ? 'Tercera tormenta: ese clan deja de jugar.' : 'No cabe: una tormenta.'; pasa(st); return true; }
    return false;
  },
  render(root, st, api) {
    const Q = 22, ui = api.ui, t = st.turno, puedo = !st.fin && api.puedo(t) && st.d;
    if (!puedo) { ui.gira = false; ui.anc = null; }
    const [hh, w] = puedo ? (ui.gira ? [st.d[1], st.d[0]] : [st.d[0], st.d[1]]) : [0, 0];
    const svg = s('svg', { viewBox: `-2 -2 ${NC * Q + 4} ${NR * Q + 4}`, class: 'tablero', role: 'img', 'aria-label': 'Mapa de dieciséis por doce casillas con un fiordo y diez piedras rúnicas' });
    const prev = puedo && ui.anc && cabe(st, t, ui.anc[0], ui.anc[1], hh, w) ? ui.anc : null;
    for (let r = 1; r <= NR; r++) for (let c = 1; c <= NC; c++) {
      const x = (c - 1) * Q, y = (r - 1) * Q, kk = k(r, c), d = st.g[kk], enPrev = prev && r >= prev[0] && r < prev[0] + hh && c >= prev[1] && c < prev[1] + w;
      svg.append(s('rect', { x, y, width: Q, height: Q, fill: AGUA.includes(kk) ? '#111' : d != null ? COL[d] : enPrev ? '#bcd3ff' : '#fff', 'fill-opacity': d != null ? .45 : 1, stroke: '#111', 'stroke-width': .5 }));
      if (RUNA.includes(kk)) svg.append(s('path', { d: `M${x + 7} ${y + 18}v-12l8 4-8 4`, fill: 'none', stroke: '#111', 'stroke-width': 2 }));
      const di = DRAKKAR.indexOf(kk); if (di >= 0) svg.append(s('path', { d: `M${x + 3} ${y + 12}q8 9 16 0l-2 -6q-6 5 -12 0z`, fill: COL[di], stroke: '#111', 'stroke-width': 1 }));
      if (puedo && cabe(st, t, r, c, hh, w)) svg.append(s('circle', { cx: x + Q / 2, cy: y + Q / 2, r: 3, fill: COL[t] }), s('rect', { x, y, width: Q, height: Q, fill: 'transparent', class: 'toca', onclick: () => { ui.anc = [r, c]; api.redibuja(); } }));
    }
    for (const p of st.parc) svg.append(s('rect', { x: (p.c - 1) * Q, y: (p.r - 1) * Q, width: p.w * Q, height: p.h * Q, fill: 'none', stroke: COL[p.s], 'stroke-width': 2.5 }),
      s('text', { x: (p.c - 1 + p.w / 2) * Q, y: (p.r - 1 + p.h / 2) * Q + 5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#111' }, String(p.h * p.w)));
    const n = i => api.nombre(i) + (api.asiento === i ? ' (tú)' : '');
    const partes = [marcador(api, [0, 1].map(i => `${puntos(st, i)} puntos · ${st.tor[i]}/3 tormentas`)), svg, h('p', { class: 'nota' }, 'Negro: agua. Runa: +3 puntos si queda dentro de tu parcela. El punto marca dónde puede ir la esquina superior izquierda del rectángulo.')];
    if (st.d) partes.push(h('div', { class: 'tirada' }, caraDado(st.d[0], 36), caraDado(st.d[1], 36), h('b', {}, `Rectángulo de ${st.d[0]} × ${st.d[1]}`)));
    if (st.msg) partes.push(aviso(st.msg));
    if (st.fin) partes.push(aviso(st.gana < 0 ? 'Empate de tierras.' : `${n(st.gana)} posee más tierra.`, 'fin'), otra(api));
    else if (!api.puedo(t)) partes.push(aviso(`Turno de ${n(t)}.`));
    else if (!st.d) partes.push(boton('Tirar 2 dados', () => api.envia({ t: 'tira', d: [dado(), dado()] }, t), 'primario'));
    else {
      const hay = opciones(st, t).length > 0;
      partes.push(h('div', { class: 'fila' }, st.d[0] !== st.d[1] ? boton(`Girar (${w} × ${hh})`, () => { ui.gira = !ui.gira; ui.anc = null; api.redibuja(); }) : null,
        prev ? boton('Reclamar esta parcela', () => { const act = { t: 'pon', r: prev[0], c: prev[1], h: hh, w }; ui.anc = null; api.envia(act, t); }, 'primario') : null,
        !hay ? boton('No cabe: tormenta', () => api.envia({ t: 'tormenta' }, t), 'primario') : null), hay ? aviso(st.primera[t] ? 'Tu primera parcela debe cubrir tu drakkar. Toca un punto.' : 'Toca un punto para colocar la parcela; debe tocar tierra tuya.') : null);
    }
    root.replaceChildren(...partes.filter(Boolean));
  }
};
