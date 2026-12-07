// 32 · La Dama y el Trono — el juego de Wythoff con columnas.
import { h, s, COL } from '../util.js';
import { marcador, aviso, otra, boton } from './comun.js';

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
    const C = 40, W = N * C;
    const svg = s('svg', { viewBox: `-2 -2 ${W + 4} ${W + 4}`, class: 'tablero cuadrado', role: 'img', 'aria-label': 'Tablero de doce por doce; el trono está abajo a la izquierda' });
    const puedoPoner = st.fase === 'pon' && api.puedo(st.pone);
    const puedoMover = st.fase === 'juega' && api.puedo(st.turno);
    const dest = puedoMover ? jugadas(st.q) : [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const X = x * C, Y = (N - 1 - y) * C;
      if (bloq(x, y)) { svg.append(s('rect', { x: X, y: Y, width: C, height: C, fill: '#111' }), s('circle', { cx: X + C / 2, cy: Y + C / 2, r: 10, fill: 'none', stroke: '#fff', 'stroke-width': 2 })); continue; }
      const salida = (x === N - 1 || y === N - 1);
      const esDest = dest.some(m => m[0] === x && m[1] === y), ponible = puedoPoner && salida;
      const r = s('rect', { x: X, y: Y, width: C, height: C, fill: (x + y) % 2 ? '#fff' : '#ececec', stroke: '#111', 'stroke-width': .6 });
      svg.append(r);
      if (x === 0 && y === 0) svg.append(s('path', { d: `M${X + 8} ${Y + 30}h24l3-17-8 7-7-12-7 12-8-7z`, fill: '#111' }));
      if (esDest || ponible) {
        const act = esDest ? { t: 'mueve', x, y } : { t: 'pon', x, y };
        const by = esDest ? st.turno : st.pone;
        svg.append(s('circle', { cx: X + C / 2, cy: Y + C / 2, r: esDest ? 7 : 5, fill: esDest ? COL[by] : 'none', stroke: COL[by], 'stroke-width': 2, opacity: .75 }),
          s('rect', { x: X, y: Y, width: C, height: C, fill: 'transparent', class: 'toca', onclick: () => api.envia(act, by) }));
      }
    }
    svg.append(s('rect', { x: 0, y: 0, width: W, height: W, fill: 'none', stroke: '#111', 'stroke-width': 3 }),
      s('path', { d: `M0 ${C}H${W - C}V${W}`, fill: 'none', stroke: '#111', 'stroke-width': 2, 'stroke-dasharray': '7 4' }));
    if (st.q) {
      const X = st.q[0] * C + C / 2, Y = (N - 1 - st.q[1]) * C + C / 2;
      svg.append(s('circle', { cx: X, cy: Y, r: 15, fill: '#111', stroke: '#fff', 'stroke-width': 3 }),
        s('path', { d: `M${X - 9} ${Y + 7}h18l2-13-6 5-5-9-5 9-6-5z`, fill: '#fff' }));
    }
    const partes = [marcador(api, st.marc, 'victorias'), svg];
    const n = i => api.nombre(i) + (api.asiento === i ? ' (tú)' : '');
    if (st.fase === 'pon') partes.push(aviso(puedoPoner ? 'Coloca la Dama en la fila de arriba o en la columna derecha.' : `${n(st.pone)} está colocando la Dama.`));
    else if (st.fase === 'elige') {
      const el = 1 - st.pone;
      if (api.puedo(el)) partes.push(aviso('La Dama está puesta. ¿Quién mueve primero?'),
        h('div', { class: 'fila' }, boton('Muevo yo', () => api.envia({ t: 'elige', yo: true }, el), 'primario'), boton('Que mueva el otro', () => api.envia({ t: 'elige', yo: false }, el))));
      else partes.push(aviso(`${n(el)} decide quién mueve primero.`));
    } else if (st.fase === 'juega') partes.push(aviso(puedoMover ? 'Te toca: izquierda, abajo o en diagonal hacia el trono.' : `Mueve ${n(st.turno)}.`));
    else partes.push(aviso(`${n(st.gana)} sienta a la Dama en el trono.`, 'fin'), otra(api));
    root.replaceChildren(...partes);
  }
};
