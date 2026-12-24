// 20 · Landnám — cada tirada es una parcela; dos clanes y un fiordo.
import { COL, dado, h, ico, pieza, s } from '../util.js';
import { letra, mancha, marco, pulsa, tinta } from '../mano.js';
import { boton, fila, habla, lienzo, marcador, otra, pantalla, tirar, voz } from './comun.js';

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
    const Q = 21, ui = api.ui, t = st.turno, puedo = !st.fin && api.puedo(t) && st.d; if (!puedo) { ui.gira = false; ui.anc = null; }
    const [hh, w] = puedo ? (ui.gira ? [st.d[1], st.d[0]] : [st.d[0], st.d[1]]) : [0, 0], svg = lienzo('20', 260, 344, 'Mapa de doce por dieciséis casillas con un fiordo y diez piedras rúnicas');
    const xy = (r, c) => [4 + (12 - r) * Q, 4 + (16 - c) * Q], prev = puedo && ui.anc && cabe(st, t, ui.anc[0], ui.anc[1], hh, w) ? ui.anc : null;
    for (const p of st.parc) { const [x, y] = xy(p.r + p.h - 1, p.c + p.w - 1), W = p.h * Q, H = p.w * Q, m = Math.min(W, H); svg.append(mancha(x + 1, y + 1, W - 2, H - 2, COL[p.s], .4), tinta(marco(x + 1.5, y + 1.5, W - 3, H - 3), 2.6, COL[p.s])); if (m >= 40) svg.append(pieza('casalarga', x + W / 2, y + H / 2 - 3, Math.min(34, m * .72))); svg.append(letra(x + W / 2, y + H / 2 + (m >= 40 ? 21 : 6), p.h * p.w, 15, { titulo: true, halo: '#fffdf6' })); }
    if (prev) { const [x, y] = xy(prev[0] + hh - 1, prev[1] + w - 1); svg.append(mancha(x + 1, y + 1, hh * Q - 2, w * Q - 2, '#f2c84b', .55), tinta(marco(x + 1, y + 1, hh * Q - 2, w * Q - 2), 3.2, COL[t])); }
    if (puedo) { // tocar en cualquier sitio elige la parcela posible más cercana al dedo
      const ops = []; for (let r = 1; r <= NR; r++) for (let c = 1; c <= NC; c++) if (cabe(st, t, r, c, hh, w)) { const [x, y] = xy(r + hh - 1, c + w - 1); ops.push([r, c, x + hh * Q / 2, y + w * Q / 2]); }
      if (ops.length) svg.append(pulsa(4, 4, 252, 336, e => { const m = svg.getScreenCTM(); if (!m) return; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()), d = o => Math.hypot(o[2] - p.x, o[3] - p.y); const o = ops.reduce((x, y) => (d(y) < d(x) ? y : x)); ui.anc = [o[0], o[1]]; api.redibuja(); }));
    }
    if (puedo) for (let r = 1; r <= NR; r++) for (let c = 1; c <= NC; c++) if (cabe(st, t, r, c, hh, w)) { const [x, y] = xy(r + hh - 1, c + w - 1); svg.append(s('circle', { cx: x + Q / 2, cy: y + Q / 2, r: 3.4, fill: COL[t], stroke: '#fffdf6', 'stroke-width': 1.3, 'pointer-events': 'none' })); }
    const n = i => api.nombre(i) + (api.asiento === i && !api.solo ? ' (tú)' : ''), abajo = [], cab = marcador(api, [0, 1].map(i => [ico('casalarga', 21), puntos(st, i), ico('tormenta', 21, 'Tormentas'), `${st.tor[i]}/3`]));
    if (st.fin) abajo.push(voz(st.msg, st.gana < 0 ? 'Empate de tierras.' : `${n(st.gana)} posee más tierra.`, 'fin'), otra(api));
    else if (!api.puedo(t)) abajo.push(habla(st.d, st.msg, `Turno de ${n(t)}.`));
    else if (!st.d) abajo.push(voz(st.msg, 'Te toca.'), tirar(2, () => api.envia({ t: 'tira', d: [dado(), dado()] }, t)));
    else {
      const hay = opciones(st, t).length > 0;
      abajo.push(habla(st.d, '', !hay ? `Un ${st.d[0]} × ${st.d[1]} no cabe en ningún sitio.` : st.primera[t] ? 'Toca donde la quieres: la primera parcela tiene que cubrir tu drakkar.' : 'Toca donde la quieres; tiene que rozar tierra tuya.'),
        fila(st.d[0] !== st.d[1] && hay ? boton('Girar', () => { ui.gira = !ui.gira; ui.anc = null; api.redibuja(); }) : null, hay ? h('button', { class: 'btn primario', type: 'button', disabled: !prev, onclick: () => { const act = { t: 'pon', r: prev[0], c: prev[1], h: hh, w }; ui.anc = null; api.envia(act, t); } }, prev ? 'Reclamar la parcela' : `${hh} × ${w}`) : boton([ico('tormenta', 28), 'Tormenta: pasar'], () => api.envia({ t: 'tormenta' }, t), 'primario')));
    }
    pantalla(root, { cab, tablero: svg, abajo, alto: 98, cartel: st.fin ? (st.gana < 0 ? 'Empate' : `Gana ${api.nombre(st.gana)}`) : null });
  }
};
