// 32 · La Dama y el Trono — el juego de Wythoff con columnas.
import { COL, ico, pieza } from '../util.js';
import { lateAro, pulsa } from '../mano.js';
import { boton, fila, lienzo, marcador, otra, pantalla, voz } from './comun.js';

export const N = 12;
export const BLOQ = [[3, 2], [6, 4], [2, 7], [8, 8], [5, 9], [9, 3], [10, 6], [4, 5]];
const bloq = (x, y) => BLOQ.some(b => b[0] === x && b[1] === y);
export function jugadas([x, y]) {
  const out = [];
  for (const [dx, dy] of [[-1, 0], [0, -1], [-1, -1]]) {
    let nx = x + dx, ny = y + dy;
    while (nx >= 0 && ny >= 0 && !bloq(nx, ny)) { out.push([nx, ny]); nx += dx; ny += dy; }
  }
  return out;
}
const nueva = (pone, marc) => ({ q: null, fase: 'pon', pone, turno: null, gana: null, marc });

export default {
  n: 32,
  init: () => nueva(0, [0, 0]),
  apply(st, a, seat) {
    if (seat !== 0 && seat !== 1) return false;
    if (a.t === 'otra') { if (st.fase !== 'fin') return false; Object.assign(st, nueva(1 - st.pone, st.marc)); return true; }
    if (a.t === 'pon') {
      if (st.fase !== 'pon' || seat !== st.pone || !Number.isInteger(a.x) || !Number.isInteger(a.y)) return false;
      if (a.x < 0 || a.y < 0 || a.x >= N || a.y >= N || (a.x !== N - 1 && a.y !== N - 1) || bloq(a.x, a.y)) return false;
      st.q = [a.x, a.y]; st.fase = 'elige'; return true;
    }
    if (a.t === 'elige') {
      if (st.fase !== 'elige' || seat !== 1 - st.pone) return false;
      st.turno = a.yo ? seat : st.pone; st.fase = 'juega'; return true;
    }
    if (a.t === 'mueve') {
      if (st.fase !== 'juega' || seat !== st.turno || !jugadas(st.q).some(m => m[0] === a.x && m[1] === a.y)) return false;
      st.q = [a.x, a.y];
      if (a.x === 0 && a.y === 0) { st.gana = seat; st.marc[seat]++; st.fase = 'fin'; } else st.turno = 1 - st.turno;
      return true;
    }
    return false;
  },

  render(root, st, api) {
    const C = 27.6, O = 6.4, svg = lienzo('32', 344, 344, 'Tablero de doce por doce; el trono está abajo a la izquierda'), cen = (x, y) => [O + (x + .5) * C, O + (N - .5 - y) * C], abajo = [];
    const pone = st.fase === 'pon' && api.puedo(st.pone), mueve = st.fase === 'juega' && api.puedo(st.turno), dest = mueve ? jugadas(st.q) : [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (bloq(x, y)) continue; const es = dest.some(m => m[0] === x && m[1] === y), po = pone && (x === N - 1 || y === N - 1); if (!es && !po) continue; const [cx, cy] = cen(x, y), by = es ? st.turno : st.pone; svg.append(lateAro(cx, cy, 8, COL[by], 2.4), pulsa(cx - C / 2, cy - C / 2, C, C, () => api.envia(es ? { t: 'mueve', x, y } : { t: 'pon', x, y }, by))); }
    if (st.q) { const [cx, cy] = cen(...st.q); svg.append(pieza('dama', cx, cy - 7, 42)); }
    const n = i => api.nombre(i) + (api.asiento === i && !api.solo ? ' (tú)' : '');
    if (st.fase === 'pon') abajo.push(voz('', pone ? 'Coloca la Dama en la fila de arriba o en la columna derecha.' : `${n(st.pone)} está colocando la Dama.`));
    else if (st.fase === 'elige') { const el = 1 - st.pone; if (api.puedo(el)) abajo.push(voz('La Dama está puesta.', `${api.solo ? n(el) + ': ' : ''}¿Quién mueve primero?`), fila(boton('Muevo yo', () => api.envia({ t: 'elige', yo: true }, el), 'primario'), boton('Que mueva el otro', () => api.envia({ t: 'elige', yo: false }, el)))); else abajo.push(voz('', `${n(el)} decide quién mueve primero.`)); }
    else if (st.fase === 'juega') abajo.push(voz(mueve ? 'Izquierda, abajo o en diagonal hacia el trono; las columnas estorban.' : '', mueve ? (api.solo ? `Mueve ${n(st.turno)}.` : 'Te toca.') : `Mueve ${n(st.turno)}.`));
    else abajo.push(voz('', `${n(st.gana)} sienta a la Dama en el trono.`, 'fin'), otra(api));
    pantalla(root, { cab: marcador(api, st.marc.map(v => [ico('trono', 21), v])), tablero: svg, abajo, alto: 98, cartel: st.fase === 'fin' ? `Gana ${api.nombre(st.gana)}` : null });
  }
};
