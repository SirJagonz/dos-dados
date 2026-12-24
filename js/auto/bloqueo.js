// 29 · Bloqueo — la Liebre y los Sabuesos: tres cruceros contra un contrabandista.
import { h, ico, pieza, s } from '../util.js';
import { aro, lateAro, tinta } from '../mano.js';
import { lienzo, marcador, otra, pantalla, voz } from './comun.js';

export const NODOS = { L: [0, 1], R: [4, 1] };
for (const c of [1, 2, 3]) for (const r of [0, 1, 2]) NODOS['' + c + r] = [c, r];
const E = new Set();
const une = (a, b) => { E.add(a + '-' + b); E.add(b + '-' + a); };
for (const r of [0, 1, 2]) { une('L', '1' + r); une('R', '3' + r); }
for (const c of [1, 2, 3]) for (const r of [0, 1, 2]) { if (c < 3) une('' + c + r, '' + (c + 1) + r); if (r < 2) une('' + c + r, '' + c + (r + 1)); }
for (const k of ['10', '12', '30', '32']) une('21', k);
export const VEC = Object.fromEntries(Object.keys(NODOS).map(n => [n, Object.keys(NODOS).filter(m => E.has(n + '-' + m))]));
const col = n => NODOS[n][0];
export const mueveNave = st => VEC[st.c].filter(m => !st.h.includes(m));
export const muevePatrulla = (st, de) => VEC[de].filter(m => m !== st.c && !st.h.includes(m) && col(m) >= col(de));
const nueva = (rol, marc) => ({ h: ['L', '10', '12'], c: 'R', turno: 'P', n: 0, rol, gana: null, por: null, marc });

export default {
  n: 29,
  init: () => nueva(['P', 'C'], [0, 0]),
  apply(st, a, seat) {
    if (seat !== 0 && seat !== 1) return false;
    if (a.t === 'otra') { if (!st.gana) return false; Object.assign(st, nueva([st.rol[1], st.rol[0]], st.marc)); return true; }
    if (a.t !== 'mueve' || st.gana || st.rol[seat] !== st.turno) return false;
    const fin = (quien, por) => { st.gana = quien; st.por = por; st.marc[st.rol.indexOf(quien)]++; };
    if (st.turno === 'P') {
      if (!st.h.includes(a.de) || !muevePatrulla(st, a.de).includes(a.a)) return false;
      st.h[st.h.indexOf(a.de)] = a.a; st.n++;
      if (!mueveNave(st).length) fin('P', 'cerco');
      else if (st.n >= 20) fin('C', 'combustible');
      else st.turno = 'C';
    } else {
      if (a.de !== st.c || !mueveNave(st).includes(a.a)) return false;
      st.c = a.a;
      if (col(st.c) < Math.min(...st.h.map(col))) fin('C', 'rebasa');
      else if (!st.h.some(x => muevePatrulla(st, x).length)) fin('C', 'atascada');
      else st.turno = 'P';
    }
    return true;
  },

  render(root, st, api) {
    const XS = [38, 106, 174, 242, 310], YS = [42, 120, 198], pos = q => [XS[NODOS[q][0]], YS[NODOS[q][1]]], svg = lienzo('29', 344, 240, 'Once balizas unidas por rutas; el planeta queda a la izquierda');
    const sP = st.rol.indexOf('P'), sC = st.rol.indexOf('C'), tu = st.rol.indexOf(st.turno), mia = !st.gana && api.puedo(tu), sel = api.ui.sel && (st.turno === 'P' ? st.h.includes(api.ui.sel) : api.ui.sel === st.c) ? api.ui.sel : (st.turno === 'C' ? st.c : null);
    const dest = mia && sel ? (st.turno === 'P' ? muevePatrulla(st, sel) : mueveNave(st)) : [];
    for (const q of Object.keys(NODOS)) {
      const [x, y] = pos(q), esH = st.h.includes(q), esC = st.c === q, esD = dest.includes(q);
      if (q === sel) svg.append(tinta(aro(x, y, 25), 3.4, '#f2c84b')); else if (mia && st.turno === 'P' && esH && !sel) svg.append(lateAro(x, y, 25, '#f2c84b'));
      if (esH) svg.append(pieza('crucero' + sP, x, y, 44)); if (esC) svg.append(pieza('contra' + sC, x, y, 46)); if (esD) svg.append(lateAro(x, y, 17, '#f2c84b', 3.4));
      svg.append(s('circle', { cx: x, cy: y, r: 33, fill: 'transparent', class: esD ? 'toca dest' : (mia && st.turno === 'P' && esH) ? 'toca' : '', onclick: () => { if (!mia) return; if (esD) { api.ui.sel = null; api.envia({ t: 'mueve', de: sel, a: q }, tu); } else if (st.turno === 'P' && esH) { api.ui.sel = q; api.redibuja(); } } }));
    }
    const n = i => api.nombre(i) + (api.asiento === i && !api.solo ? ' (tú)' : ''), abajo = [], cab = marcador(api, [0, 1].map(i => [ico((i === sP ? 'crucero' : 'contra') + i, 23), i === sP ? 'patrulla' : 'fugitivo', h('b', {}, String(st.marc[i]))]), { centro: `${st.n}/20` });
    if (st.gana) abajo.push(voz({ cerco: 'La patrulla cierra el cerco.', combustible: 'La patrulla agota sus veinte movimientos.', rebasa: 'El contrabandista rebasa a los tres cruceros.', atascada: 'La patrulla se queda sin movimientos.' }[st.por], `Gana ${n(st.gana === 'P' ? sP : sC)}.`, 'fin'), otra(api, 'Otra manga, cambiando de bando'));
    else if (mia) abajo.push(voz(st.turno === 'P' ? 'Los cruceros nunca vuelven hacia el planeta.' : 'Eres el contrabandista: llega al planeta.', st.turno === 'P' ? (sel ? 'Toca adónde va.' : 'Toca el crucero que mueves.') : 'Toca una baliza vecina libre.'));
    else abajo.push(voz('', `Mueve ${n(tu)}.`));
    pantalla(root, { cab, tablero: svg, abajo, alto: 98, cartel: st.gana ? `Gana ${api.nombre(st.gana === 'P' ? sP : sC)}` : null });
  }
};
