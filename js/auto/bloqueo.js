// 29 · Bloqueo — la Liebre y los Sabuesos: tres cruceros contra un contrabandista.
import { h, s, COL } from '../util.js';
import { marcador, aviso, otra } from './comun.js';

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
    const XS = [60, 180, 300, 420, 540], YS = [60, 190, 320], pos = n => [XS[NODOS[n][0]], YS[NODOS[n][1]]];
    const svg = s('svg', { viewBox: '0 0 600 380', class: 'tablero', role: 'img', 'aria-label': 'Once balizas unidas por rutas; el planeta queda a la izquierda' });
    svg.append(s('circle', { cx: -70, cy: 190, r: 150, fill: '#ececec', stroke: '#111', 'stroke-width': 2 }));
    const hechas = new Set();
    for (const e of E) { const [a, b] = e.split('-'); if (hechas.has(b + '-' + a)) continue; hechas.add(e); const [x1, y1] = pos(a), [x2, y2] = pos(b); svg.append(s('path', { d: `M${x1} ${y1}L${x2} ${y2}`, stroke: '#111', 'stroke-width': 2.4 })); }
    const sP = st.rol.indexOf('P'), sC = st.rol.indexOf('C');
    const miTurno = !st.gana && api.puedo(st.rol.indexOf(st.turno));
    const sel = api.ui.sel && (st.turno === 'P' ? st.h.includes(api.ui.sel) : api.ui.sel === st.c) ? api.ui.sel : (st.turno === 'C' ? st.c : null);
    const dest = miTurno && sel ? (st.turno === 'P' ? muevePatrulla(st, sel) : mueveNave(st)) : [];
    for (const n of Object.keys(NODOS)) {
      const [x, y] = pos(n), esH = st.h.includes(n), esC = st.c === n, esD = dest.includes(n);
      svg.append(s('circle', { cx: x, cy: y, r: 26, fill: '#fff', stroke: '#111', 'stroke-width': n === sel ? 5 : 2.4 }));
      if (esH) svg.append(s('path', { d: `M${x - 12} ${y - 14}l26 14-26 14 7-14z`, fill: COL[sP], stroke: '#fff', 'stroke-width': 1.5 }));
      if (esC) svg.append(s('path', { d: `M${x} ${y - 17}l13 17-13 17-13-17z`, fill: COL[sC], stroke: '#fff', 'stroke-width': 1.5 }));
      if (esD) svg.append(s('circle', { cx: x, cy: y, r: 9, fill: COL[st.rol.indexOf(st.turno)], opacity: .7 }));
      const toca = () => {
        if (!miTurno) return;
        if (esD) { api.ui.sel = null; api.envia({ t: 'mueve', de: sel, a: n }, st.rol.indexOf(st.turno)); }
        else if (st.turno === 'P' && esH) { api.ui.sel = n; api.redibuja(); }
      };
      svg.append(s('circle', { cx: x, cy: y, r: 34, fill: 'transparent', class: esD ? 'toca dest' : (miTurno && st.turno === 'P' && esH) ? 'toca' : '', onclick: toca }));
    }
    const n = i => api.nombre(i) + (api.asiento === i ? ' (tú)' : '');
    const partes = [marcador(api, st.marc, 'victorias'),
      h('div', { class: 'roles' }, h('span', { style: { color: COL[sP] } }, `Patrulla: ${n(sP)}`), h('span', {}, `Movimientos: ${st.n} / 20`), h('span', { style: { color: COL[sC] } }, `Contrabandista: ${n(sC)}`)), svg];
    if (st.gana) {
      const por = { cerco: 'La patrulla cierra el cerco.', combustible: 'La patrulla agota sus veinte movimientos.', rebasa: 'El contrabandista rebasa a los tres cruceros.', atascada: 'La patrulla se queda sin movimientos.' }[st.por];
      partes.push(aviso(`${por} Gana ${n(st.gana === 'P' ? sP : sC)}.`, 'fin'), otra(api, 'Otra manga (cambio de bando)'));
    } else if (miTurno) partes.push(aviso(st.turno === 'P' ? (sel ? 'Toca la baliza de destino. Los cruceros nunca vuelven hacia el planeta.' : 'Toca el crucero que quieres mover.') : 'Te toca: toca una baliza vecina libre.'));
    else partes.push(aviso(`Mueve ${n(st.rol.indexOf(st.turno))}.`));
    root.replaceChildren(...partes);
  }
};
