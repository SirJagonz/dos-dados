// 22 · Hoyo en la Luna — golf de dados en tres hoyos, basado en Paper Apps Golf.
import { COL, dado, h, lamina, pieza, s } from '../util.js';
import { aro, lateAro, letra, linea, pulsaAro, tinta } from '../mano.js';
import { boton, fila, habla, lienzo, pantalla, tirar, voz } from './comun.js';
import { paralelo } from './marcos.js';

export const HOYOS = [
  ['......................', '..##.....oo.......~~..', '....cccccc....ccc...#.', 'T..cccccccc..ccccc..H.', '....cccc....o..ccc....', '..o.......##......o...', '..........~~..........'],
  ['T...ccc....##.........', '...ccccc...##..oo.....', '....ccc.....~~~.......', '..o.........~~~..ccc..', '......##.......ccccc..', '.....###..oo...ccc..H.', '...................#..'],
  ['........~~......o.....', '.cc.....~~..ccc....##.', 'Tccc.......ccccc...H..', '.cc...##....ccc.......', '......##.o........o...', '...o......~~..cc......', '..........~~..........']];
const NOM = ['Mar de la Calma', 'Paso de las Grietas', 'Cráter del Águila'], PAR = [4, 5, 5], DIRS = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
const d6 = x => Number.isInteger(x) && x >= 1 && x <= 6;
const busca = (g, ch) => { for (let y = 0; y < g.length; y++) { const x = g[y].indexOf(ch); if (x >= 0) return [x, y]; } };
const terr = (g, [x, y]) => (y < 0 || y >= g.length || x < 0 || x >= g[0].length ? null : g[y][x]);
export function valores(j) { // distancias permitidas con la tirada, según el terreno que pisas
  if (!j.d) return []; const t = terr(HOYOS[j.hoyo], j.pos), [a, b] = j.d;
  return [...new Set(t === 'o' ? [Math.min(a, b)] : t === 'c' ? [a, b, a + b] : [a, b])];
}
export const cae = (j, dx, dy, n) => { const p = [j.pos[0] + dx * n, j.pos[1] + dy * n], t = terr(HOYOS[j.hoyo], p); return t == null || t === '#' ? null : p; };
const total = j => j.golpes.reduce((a, b) => a + b, 0);
const rango = p => (p <= 12 ? 'Leyenda lunar' : p <= 14 ? 'Profesional' : p <= 16 ? 'Aficionado' : 'Turista');
function golpe(j, p, txt) {
  const g = HOYOS[j.hoyo], t = terr(g, p);
  j.d = null;
  if (t === '~') { j.golpes[j.hoyo] += 2; j.msg = txt + ' Cae en una grieta: vuelve atrás y +1 golpe.'; return; }
  j.pos = p; j.golpes[j.hoyo]++;
  if (t === 'H') {
    j.msg = `¡Embocada en ${j.golpes[j.hoyo]} (par ${PAR[j.hoyo]})!`;
    if (j.hoyo === 2) { j.fase = 'fin'; j.msg += ` Total ${total(j)} (par 14): ${rango(total(j))}.`; } else { j.hoyo++; j.pos = busca(HOYOS[j.hoyo], 'T'); j.rep = true; }
  } else j.msg = txt;
}

const def = {
  n: 22,
  init: () => ({ hoyo: 0, pos: busca(HOYOS[0], 'T'), golpes: [0, 0, 0], rep: true, d: null, fase: 'juega', msg: 'Hoyo 1: Mar de la Calma, par 4.' }),
  resumen: j => (j.fase === 'fin' ? `Total ${total(j)}` : `hoyo ${j.hoyo + 1} · ${total(j)}`),
  apply(j, a) {
    if (j.fase === 'fin') return false;
    const dir = DIRS.some(([x, y]) => x === a.dx && y === a.dy);
    if (a.t === 'tira') { if (j.d || !Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false; j.d = a.d; j.msg = ''; return true; }
    if (a.t === 'repite') { if (!j.d || !j.rep || !Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false; j.rep = false; j.d = a.d; j.msg = 'Baja gravedad: repites la tirada.'; return true; }
    if (a.t === 'putt') { if (!dir) return false; const p = cae(j, a.dx, a.dy, 1); if (!p) return false; golpe(j, p, 'Putt.'); return true; }
    if (a.t === 'golpe') { if (!dir || !valores(j).includes(a.n)) return false; const p = cae(j, a.dx, a.dy, a.n); if (!p) return false; golpe(j, p, `Vuela ${a.n}.`); return true; }
    return false;
  },
  render(root, j, ctx) {
    const Q = 15.4, O = 2.6, Y0 = 27, ui = ctx.ui, puedo = !ctx.lectura && j.fase !== 'fin', vals = puedo ? valores(j) : [], svg = lienzo('22', 344, 168, `Hoyo ${j.hoyo + 1}: cuadrícula de veintidós por siete`);
    if (!puedo || (ui.n !== 1.5 && !vals.includes(ui.n))) ui.n = vals.length ? Math.max(...vals) : 1.5; // 1.5 = putt
    const putt = ui.n === 1.5, dist = putt ? 1 : ui.n, dest = DIRS.map(([dx, dy]) => (puedo ? cae(j, dx, dy, dist) : null)), pega = i => { const [dx, dy] = DIRS[i]; ctx.envia(putt ? { t: 'putt', dx, dy } : { t: 'golpe', dx, dy, n: ui.n }); };
    const cen = ([x, y]) => [O + (x + .5) * Q, Y0 + O + (y + .5) * Q], [bx, by] = cen(j.pos);
    svg.append(letra(172, 19, `Hoyo ${j.hoyo + 1} · ${NOM[j.hoyo]} · par ${PAR[j.hoyo]}`, 19, { titulo: true }), lamina('t/22' + 'abc'[j.hoyo], 0, Y0, 344, 113));
    dest.forEach((p, i) => { if (!p) return; const [x, y] = cen(p); svg.append(tinta(linea(bx, by, x, y), 1, COL[0], { opacity: .35, 'stroke-dasharray': '3 4' }), lateAro(x, y, 7, COL[0], 2.2), s('circle', { cx: x, cy: y, r: 2.4, fill: COL[0], 'pointer-events': 'none' })); });
    svg.append(pieza('pelota', bx, by, 17), tinta(aro(bx, by, 10), 2, '#cb3f31')); dest.forEach((p, i) => { if (p) svg.append(pulsaAro(...cen(p), putt ? 8 : 13, () => pega(i))); });
    svg.append(letra(172, 159, [0, 1, 2].map(i => (i <= j.hoyo ? `hoyo ${i + 1}: ${j.golpes[i]}` : '')).filter(Boolean).join('  ·  ') + `  ·  total ${total(j)}`, 14.5, { halo: '#d6d0c4' }));
    const abajo = [];
    if (ctx.pie) abajo.push(ctx.pie);
    else if (j.fase === 'fin') abajo.push(voz(j.msg, '', 'fin'), ctx.otra());
    else {
      const flecha = i => { const [dx, dy] = DIRS[i], a = Math.atan2(dy, dx) * 180 / Math.PI + 90; return h('button', { class: 'btn', type: 'button', disabled: !dest[i], 'aria-label': 'Dirección ' + (i + 1), onclick: () => pega(i) }, s('svg', { viewBox: '-20 -20 40 40', width: 30, height: 30 }, s('path', { d: 'M0 -15L12 1H5V14H-5V1H-12z', transform: `rotate(${a})`, fill: dest[i] ? '#e9b949' : '#e3dcc8', stroke: '#1e1a18', 'stroke-width': 2.2, 'stroke-linejoin': 'round' }))); };
      abajo.push(h('div', { class: 'golf' }, h('div', { class: 'timon' }, [0, 1, 2, 3].map(flecha), h('span', { class: 'centro' }, putt ? 'putt' : `vuela ${ui.n}`), [4, 5, 6, 7].map(flecha)),
        h('div', {}, j.d ? habla(j.d, j.msg) : voz(j.msg, 'Tira, o haz un putt.'), j.d ? fila(vals.map(v => boton(String(v), () => { ui.n = v; ctx.redibuja(); }, 'mini' + (ui.n === v ? ' elegido' : '')))) : tirar(2, () => ctx.envia({ t: 'tira', d: [dado(), dado()] }), 'Tirar'),
          j.d ? fila(boton('Putt', () => { ui.n = 1.5; ctx.redibuja(); }, 'mini' + (putt ? ' elegido' : '')), j.rep ? boton('Repetir', () => ctx.envia({ t: 'repite', d: [dado(), dado()] }), 'mini') : null) : null)));
    }
    pantalla(root, { tablero: svg, abajo, alto: 150, cartel: j.fase === 'fin' ? `${total(j)} golpes` : null });
  }
};
export default paralelo(def);
