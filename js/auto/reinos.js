// 02 · Reinos de Tinta — cartografía a golpe de dado: una tirada común, un mapa por jugador.
import { COL, caraDado, h, ico, pieza, s } from '../util.js';
import { mancha, marco, pulsa, tinta } from '../mano.js';
import { boton, cambio, fila, lienzo, pantalla, tira, voz } from './comun.js';
import { compartido } from './marcos.js';

const N = 8, MONT = [[2, 1], [5, 2], [1, 5], [6, 5]];
export const TERR = { 1: ['B'], 2: ['C'], 3: ['A'], 4: ['V'], 5: ['B', 'C'], 6: ['A', 'V'] }, NOM = { B: 'Bosque', C: 'Campo', A: 'Agua', V: 'Aldea', M: 'Montaña', X: 'Ceniza' };
const FORMAS = { 1: [[[0, 0]]], 2: [[[0, 0], [1, 0]]], 3: [[[0, 0], [1, 0], [0, 1]]], 4: [[[0, 0], [1, 0], [2, 0]]], 5: [[[0, 0], [1, 0], [0, 1], [1, 1]]], 6: [[[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]]] };
const norma = pts => { const mx = Math.min(...pts.map(p => p[0])), my = Math.min(...pts.map(p => p[1])); return pts.map(p => (p[0] - mx) + ',' + (p[1] - my)).sort().join(' '); };
function orienta(sh) { const out = new Set(); for (const flip of [0, 1]) { let pts = sh.map(([x, y]) => (flip ? [-x, y] : [x, y])); for (let i = 0; i < 4; i++) { pts = pts.map(([x, y]) => [y, -x]); out.add(norma(pts)); } } return out; }
export const ORI = Object.fromEntries(Object.entries(FORMAS).map(([k, v]) => [k, new Set(v.flatMap(sh => [...orienta(sh)]))]));
const vec = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N);
function grupos(g, t) {
  const visto = new Set(), out = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x] === t && !visto.has(x + ',' + y)) {
    const pila = [[x, y]], gr = []; visto.add(x + ',' + y);
    while (pila.length) { const p = pila.pop(); gr.push(p); for (const q of vec(...p)) if (g[q[1]][q[0]] === t && !visto.has(q.join())) { visto.add(q.join()); pila.push(q); } }
    out.push(gr);
  }
  return out;
}
export function puntua(g) {
  const bos = 4 * grupos(g, 'B').filter(x => x.length >= 4).length;
  let campo = 0, aldea = 0, vac = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const c = g[y][x], v = vec(x, y).map(q => g[q[1]][q[0]]);
    if (c === 'C' && v.includes('A')) campo++;
    if (c === 'V') aldea += ['B', 'C', 'A', 'M'].filter(t => v.includes(t)).length;
    if (c === '.' || c === 'X') vac--;
  }
  const rio = grupos(g, 'A').some(gr => { const xs = gr.map(p => p[0]), ys = gr.map(p => p[1]); return (xs.includes(0) && xs.includes(N - 1)) || (ys.includes(0) && ys.includes(N - 1)); }) ? 8 : 0;
  const mont = 3 * MONT.filter(([x, y]) => vec(x, y).every(q => 'BCAVM'.includes(g[q[1]][q[0]]))).length;
  return { bos, campo, rio, aldea, mont, vac, total: bos + campo + rio + aldea + mont + vac };
}
const libres = g => { const o = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x] === '.') o.push([x, y]); return o; };
const tocaMont = (g, x, y) => vec(x, y).some(q => g[q[1]][q[0]] === 'M');

const DIBUJO = { B: ['bosque', 'bosque2'], C: ['campo', 'campo2'], A: ['agua', 'agua2'], V: ['aldea', 'aldea'], X: ['ceniza', 'ceniza'] }, FONDO = { B: '#a9c48a', V: '#dcd3a8' };
function mapa(g, { sel = [], terr = null, toca = null, fuego = false }) {
  const svg = lienzo('02', 344, 344, 'Mapa de ocho por ocho casillas');
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const c = g[y][x], X = 12 + x * 40, Y = 12 + y * 40, on = sel.some(p => p[0] === x && p[1] === y), d = on ? terr : c;
    if (FONDO[d]) svg.append(mancha(X + 1, Y + 1, 38, 38, FONDO[d], on ? .5 : .9)); if (DIBUJO[d]) svg.append(pieza(DIBUJO[d][(x + y) % 2], X + 20, Y + 20, 'CAX'.includes(d) ? 39 : 37, on ? { opacity: .6 } : {}));
    if (on) svg.append(tinta(marco(X + 1.5, Y + 1.5, 37, 37), 3, COL[0]));
    if (toca && c === '.') { if (fuego) svg.append(s('circle', { cx: X + 20, cy: Y + 20, r: 4, fill: '#e2803a', 'pointer-events': 'none', class: 'late' })); svg.append(pulsa(X, Y, 40, 40, () => toca(x, y))); }
  }
  return svg;
}

const def = {
  n: 2, rondas: 18, dados: 2,
  init: () => { const g = Array.from({ length: N }, () => Array(N).fill('.')); for (const [x, y] of MONT) g[y][x] = 'M'; return { g, quema: false }; },
  total: j => puntua(j.g).total,
  rango: p => (p >= 55 ? 'Leyenda.' : p >= 45 ? 'Cartógrafo Real.' : p >= 35 ? 'Agrimensor.' : 'Aprendiz.'),
  alTirar(st) { const dob = st.d[0] === st.d[1]; for (const i of [0, 1]) st.j[i].quema = dob && st.dentro[i] && libres(st.j[i].g).length > 0; },
  apply(st, seat, a) {
    const dos = st.dentro[0] && st.dentro[1], yo = st.j[seat];
    if (a.t === 'quema') {
      const j = st.j[dos ? 1 - seat : seat];
      if (!j.quema || !Number.isInteger(a.x) || !Number.isInteger(a.y) || !j.g[a.y] || j.g[a.y][a.x] !== '.') return false;
      if (!dos && !tocaMont(j.g, a.x, a.y) && libres(j.g).some(([x, y]) => tocaMont(j.g, x, y))) return false;
      j.g[a.y][a.x] = 'X'; j.quema = false; return true;
    }
    if (st.hecho[seat] || yo.quema) return false;
    if (a.t === 'pasa') return 'fin';
    if (a.t === 'dibuja') {
      if ((a.f !== 0 && a.f !== 1) || !Array.isArray(a.c) || !a.c.length || a.c.length > 4) return false;
      const forma = st.d[a.f], terr = st.d[1 - a.f];
      if (!TERR[terr].includes(a.t2) || !a.c.every(p => Array.isArray(p) && yo.g[p[1]] && yo.g[p[1]][p[0]] === '.') || new Set(a.c.map(p => p.join())).size !== a.c.length || !ORI[forma].has(norma(a.c))) return false;
      for (const [x, y] of a.c) yo.g[y][x] = a.t2;
      return 'fin';
    }
    return false;
  },
  render(root, j, ctx) {
    const abajo = [], ui = ctx.ui, p = puntua(j.g), st = ctx.st, FNOM = [, 'una casilla', 'dos en línea', 'tres en L', 'tres en línea', 'un cuadrado', 'cuatro en T o en S'];
    const datos = tira([['bosque', p.bos, 'Bosque'], ['campo', p.campo, 'Campo'], ['agua', p.rio, 'Río'], ['aldea', p.aldea, 'Aldea'], ['montana', p.mont, 'Monte'], ['ceniza', p.vac, 'Vacío']]);
    const rival = ctx.yo != null ? st.j[1 - ctx.yo] : null, puedo = ctx.propia && !ctx.lectura;
    if (ctx.propia && ctx.dos && rival && rival.quema) {
      pantalla(root, { datos, tablero: mapa(rival.g, { toca: (x, y) => ctx.envia({ t: 'quema', x, y }), fuego: true }), alto: 112, abajo: [h('div', { class: 'habla' }, ico('dragon', 58), voz('¡Dobles! Sale el dragón.', `Este es el mapa de ${ctx.nombre(1 - ctx.yo)}: toca la casilla libre que arde.`))] }); return;
    }
    let svg;
    if (puedo && j.quema) {
      svg = mapa(j.g, ctx.dos ? {} : { toca: (x, y) => ctx.envia({ t: 'quema', x, y }), fuego: true });
      abajo.push(h('div', { class: 'habla' }, ico('dragon', 58), voz('¡Dobles! Sale el dragón.', ctx.dos ? 'Tu rival está eligiendo qué casilla tuya arde.' : 'Toca la casilla libre que arde, junto a una montaña si se puede.')));
    } else if (puedo) {
      if (ui.ronda !== ctx.ronda) { ui.ronda = ctx.ronda; ui.f = 0; ui.sel = []; ui.t2 = null; }
      const forma = ctx.d[ui.f], terrs = TERR[ctx.d[1 - ui.f]]; if (!terrs.includes(ui.t2)) ui.t2 = terrs[0];
      const ok = ui.sel.length > 0 && ORI[forma].has(norma(ui.sel)), IC = { B: 'bosque', C: 'campo', A: 'agua', V: 'aldea' };
      const mini = s('svg', { viewBox: '-2 -2 52 34', width: 44, height: 29, 'aria-hidden': 'true' }, FORMAS[forma][0].map(([x, y]) => s('g', {}, mancha(x * 15, y * 15, 14, 14, { B: '#5d9068', C: '#e2b04a', A: '#8ec3cf', V: '#cc6243' }[ui.t2], .9), tinta(marco(x * 15, y * 15, 14, 14), 1.6))));
      svg = mapa(j.g, { sel: ui.sel, terr: ui.t2, toca: (x, y) => { const i = ui.sel.findIndex(q => q[0] === x && q[1] === y); if (i >= 0) ui.sel.splice(i, 1); else if (ui.sel.length < 4) ui.sel.push([x, y]); ctx.redibuja(); } });
      abajo.push(h('div', { class: 'habla' }, h('span', { class: 'dados' }, caraDado(ctx.d[ui.f], 34)), mini, voz('', `Dibuja ${FNOM[forma]} de ${NOM[ui.t2].toLowerCase()}: toca las casillas.`)),
        fila(ctx.d[0] !== ctx.d[1] ? boton([cambio(), 'Dados'], () => { ui.f = 1 - ui.f; ui.sel = []; ctx.redibuja(); }, 'mini') : null, ...terrs.map(t => boton([ico(IC[t], 26), NOM[t]], () => { ui.t2 = t; ctx.redibuja(); }, 'mini' + (ui.t2 === t ? ' elegido' : '')))),
        fila(h('button', { class: 'btn primario', type: 'button', disabled: !ok, onclick: () => { const c = ui.sel; ui.sel = []; ctx.envia({ t: 'dibuja', f: ui.f, t2: ui.t2, c }); } }, 'Dibujar'), boton('Pasar', () => ctx.envia({ t: 'pasa' }))));
    } else { svg = mapa(j.g, {}); if (ctx.pie) abajo.push(ctx.pie); }
    pantalla(root, { datos, tablero: svg, abajo, alto: 140, cartel: ctx.cartel });
  }
};
export default compartido(def);
export { def as reinosDef };
