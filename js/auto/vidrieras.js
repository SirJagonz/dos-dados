// 35 · Vidrieras — vidrios de los talleres, andamios y un rosetón con sol que se mueve.
import { COL, pieza, s } from '../util.js';
import { aro, lateCaja, letra, marco, pulsa, tinta } from '../mano.js';
import { boton, lienzo, pantalla, voz } from './comun.js';
import { deMesa, signo } from './demesa.js';
import * as M from '../reglas/vidrieras.js';

const C = 31.6, YB = 129, XA = k => 136 - k * C, XV = c => 181 + c * C, Y = f => YB + f * C, TX = i => 36 + 68 * i;

export default deMesa({
  n: 35, motor: M, pausa: () => 1100,
  pinta(root, x) {
    const { p, v, ui, mia } = x, svg = lienzo('35', 344, 344, 'El taller de vidrieras'), ver = ui.ver ?? v, j = p.j[ver], mio = ver === v && mia, sel = mio ? ui.sel : null, u = p.ev;
    const vid = (c, cx, cy, w, gris) => svg.append(pieza('vidrio' + c, cx, cy, w, gris ? { opacity: .35 } : {}));
    p.tal.forEach((t, i) => t.forEach((c, k) => { const cx = TX(i) + (k % 2 ? 12 : -12), cy = 38 + (k > 1 ? 12 : -12), e = sel && sel.o === i; vid(c, cx, cy, 23, e && sel.c !== c); if (e && sel.c === c) svg.append(tinta(marco(cx - 12, cy - 12, 24, 24), 2.4, COL[v])); if (mio) svg.append(pulsa(cx - 13, cy - 13, 26, 26, () => { ui.sel = { o: i, c }; x.redibuja(); })); }));
    const hay = p.cen.map((n, c) => [c, n]).filter(q => q[1]); if (p.fich) svg.append(pieza('martillo', 28, 97, 30)); if (!hay.length) svg.append(letra(186, 102, 'Aquí caen los vidrios que sobran', 14, { color: '#f4ead2' }));
    hay.forEach(([c, n], i) => { const cx = 74 + i * 56; vid(c, cx, 97, 28, sel && sel.o === 'c' && sel.c !== c); svg.append(letra(cx + 22, 103, '×' + n, 17, { titulo: true, halo: '#f4ead2' })); if (sel && sel.o === 'c' && sel.c === c) svg.append(tinta(marco(cx - 15, 82, 30, 30), 2.6, COL[v])); if (mio) svg.append(pulsa(cx - 18, 77, 55, 41, () => { ui.sel = { o: 'c', c }; x.redibuja(); })); });
    const so = M.sol(p); svg.append(pieza('sol', XV(so) + 14.5, 119, 36), s('rect', { x: XV(so) - 1, y: YB - 1, width: 31, height: 5 * C - 1, rx: 4, fill: '#f2c84b', 'fill-opacity': .28, 'pointer-events': 'none' }));
    j.lin.forEach((l, f) => { for (let k = 0; k < l.n; k++) vid(l.c, XA(k) + 14.5, Y(f) + 14.5, 29); }); j.ven.forEach((r, f) => r.forEach((q, c) => { if (q) vid(M.colorEn(f, c), XV(c) + 14.5, Y(f) + 14.5, 29.5); }));
    if (p.acta) p.acta.j[ver].p.forEach(([f, c, g]) => svg.append(tinta(aro(XV(c) + 14.5, Y(f) + 14.5, 15), 1.8), letra(XV(c) + 14.5, Y(f) + 20, '+' + g, 16, { titulo: true, halo: '#fffdf6' })));
    j.sue.slice(0, 7).forEach((c, i) => (c < 0 ? svg.append(pieza('martillo', 83 + i * 38.6, 318, 24)) : vid(c, 83 + i * 38.6, 318, 25))); M.ROTO.forEach((n, i) => { if (i >= j.sue.length) svg.append(letra(83 + i * 38.6, 324, '−' + n, 15, { color: '#7a6f5a', titulo: true })); });
    if (sel) { const n = sel.o === 'c' ? p.cen[sel.c] : p.tal[sel.o].filter(c => c === sel.c).length; for (let l = 0; l < 5; l++) if (M.cabe(j, l, sel.c)) { const b = Math.max(0, n - (l + 1 - j.lin[l].n)), x0 = XA(l) - 3; svg.append(lateCaja(x0, Y(l) - 1, 171 - x0, 30.5, COL[v]), b ? letra(x0 - 5, Y(l) + 20, `−${M.ROTO.slice(j.sue.length, j.sue.length + b).reduce((a, q) => a + q, 0)}`, 14, { color: '#a3281c', titulo: true, ancla: 'end', halo: '#efe6d0' }) : '', pulsa(4, Y(l) - 1, 172, C, () => x.envia({ t: 'toma', o: sel.o, c: sel.c, l }))); } svg.append(lateCaja(62, 301, 276, 34, '#a3281c'), pulsa(4, 298, 336, 42, () => x.envia({ t: 'toma', o: sel.o, c: sel.c, l: 5 }))); }
    const nv = (n, c) => `${n} ${n === 1 ? 'vidrio' : 'vidrios'} ${['azul', 'ámbar', 'rojo', 'verde', 'violeta'][c]}${n > 1 ? (c === 1 ? '' : c === 0 ? 'es' : 's') : ''}`; let ab;
    if (p.gana != null) ab = x.final(`${p.j[v].pts} a ${p.j[1 - v].pts}. Extra por filas, columnas y colores: ${p.ext ? p.ext.map(e => e.t).join(' y ') : 0}.`);
    else if (ver !== v) ab = [voz('', `El rosetón de ${x.nombre(ver) === 'Máquina' ? 'la máquina' : x.nombre(ver)}.`), boton('Volver al mío', () => { ui.ver = null; x.redibuja(); }, 'primario')];
    else if (!mia) ab = [x.espera()];
    else if (sel) ab = [voz('El número rojo son puntos que pierdes por vidrios rotos.', 'Elige una fila de tu andamio, o el suelo.')];
    else ab = [voz(p.acta ? `Ronda ${p.acta.r}: ` + [v, 1 - v].map(i => x.di(i, 'tú ', '{n} ') + signo(p.acta.j[i].p.reduce((a, q) => a + q[2], 0) - p.acta.j[i].rotos)).join(', ') + '.' : u && u.s !== v ? x.di(u.s, '', '{n}') + ` se lleva ${nv(u.n, u.c)}.` : '', 'Toca un color en un taller o en la mesa.')];
    pantalla(root, { cab: x.cab(p.j.map(q => [`${q.pts} p`]), { centro: `Ronda ${p.ronda}`, ver, alVer: i => { ui.ver = i; ui.sel = null; x.redibuja(); } }), tablero: svg, cartel: x.cartel, alto: 100, abajo: ab });
  }
});
