// 37 · Enjambre — insectos sin tablero alrededor de dos reinas.
import { COL, h, pieza } from '../util.js';
import { aro, lateAro, letra, pulsaAro, tinta } from '../mano.js';
import { boton, estira, ico, lienzo, pantalla, voz } from './comun.js';
import { deMesa } from './demesa.js';
import * as M from '../reglas/enjambre.js';

const UN = { R: 'la Reina', E: 'un escarabajo', G: 'un grillo', A: 'una araña', H: 'una hormiga', P: 'la polilla' }, pos = k => { const [q, r] = M.qr(k); return [Math.sqrt(3) * (q + r / 2), 1.5 * r]; };

export default deMesa({
  n: 37, motor: M, pausa: () => 650,
  pinta(root, x) {
    const { p, v, o, ui, mia } = x, H = Math.min(x.caben(122), 528), svg = estira(lienzo('37', 344, 372, 'El jardín'), 372, H), T = p.tab, sel = mia ? ui.sel : null, jug = mia ? M.jugadas(p, v) : [], u = p.ev;
    const des = sel == null ? [] : typeof sel === 'string' ? jug.filter(a => a.t === 'entra' && a.b === sel).map(a => a.a) : jug.filter(a => a.t === 'mueve' && a.d === sel).map(a => a.a);
    const ks = Object.keys(T).map(Number), pts = [...ks, ...des].map(pos); if (!pts.length) pts.push(pos(2080)); const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), x0 = Math.min(...xs) - 1.1, x1 = Math.max(...xs) + 1.1, y0 = Math.min(...ys) - 1.2, y1 = Math.max(...ys) + 1.2, R = Math.min(38, 340 / (x1 - x0), (H - 6) / (y1 - y0)), P = k => { const [a, b] = pos(k); return [172 + (a - (x0 + x1) / 2) * R, 186 + (b - (y0 + y1) / 2) * R]; };
    if (!ks.length && !des.length) svg.append(letra(172, 180, 'El jardín está vacío.', 20, { titulo: true, color: '#33502a' }), letra(172, 204, 'Coloca el primer insecto.', 16, { color: '#33502a' }));
    ks.sort((a, b) => T[a].length - T[b].length || a - b); for (const k of ks) { const [X, Y] = P(k), t = T[k]; t.forEach(([q, b], i) => svg.append(pieza('b' + b + q, X - i * R * .1, Y - i * R * .16, R / .55))); if (t.length > 1) svg.append(letra(X + R * .5, Y + R * .62, '×' + t.length, Math.max(11, R * .42), { titulo: true, halo: '#fffdf6' })); }
    if (u && u.a != null && sel == null) { const [X, Y] = P(u.a); svg.append(tinta(aro(X, Y, R * .92), 2.6, COL[u.s])); }
    if (typeof sel === 'number') { const [X, Y] = P(sel); svg.append(tinta(aro(X, Y, R * .95), 3.4, '#e2b04a')); } for (const k of des) { const [X, Y] = P(k); svg.append(lateAro(X, Y, R * .72, COL[v], 2.4)); }
    const mueven = new Set(jug.filter(a => a.t === 'mueve').map(a => a.d)); if (mia) for (const k of ks) if (!des.includes(k) && T[k][T[k].length - 1][0] === v) { const [X, Y] = P(k); svg.append(pulsaAro(X, Y, R * .86, () => { ui.sel = sel === k ? null : k; x.redibuja(); })); }
    for (const k of des) { const [X, Y] = P(k); svg.append(pulsaAro(X, Y, R * .86, () => x.envia(typeof sel === 'string' ? { t: 'entra', b: sel, a: k } : { t: 'mueve', d: sel, a: k }))); }
    const bi = typeof sel === 'string' ? sel : sel != null ? T[sel][T[sel].length - 1][1] : null, dr = M.debeReina(p, v), entra = new Set(jug.filter(a => a.t === 'entra').map(a => a.b)); let t;
    if (p.gana != null) t = null; else if (!mia) t = x.espera(); else if (!jug.length) t = voz('', 'No puedes mover ni colocar nada.');
    else if (bi) t = voz(typeof sel === 'string' ? (des.length ? 'Entra tocando solo piezas tuyas.' : 'Ahora no tiene por dónde entrar.') : des.length ? '' : (p.mano[v].R ? 'Nadie se mueve hasta que salga tu Reina.' : 'Ahora no puede moverse.'), `${M.BICHO[bi]}: ${M.MUEVE[bi][0].toLowerCase() + M.MUEVE[bi].slice(1)}`);
    else t = voz(u && u.s === o ? (u.t === 'pasa' ? x.di(o, '', '{n} pasa.') : u.t === 'entra' ? x.di(o, '', '{n}') + ` coloca ${UN[u.b]}.` : x.di(o, '', '{n}') + ` mueve ${UN[T[u.a][T[u.a].length - 1][1]]}.`) : '', dr ? 'Es tu cuarto turno: tienes que colocar la Reina.' : p.mano[v].R ? 'Coloca un insecto.' : 'Coloca un insecto o toca uno de los tuyos para moverlo.');
    const mano = h('div', { class: 'bichos' }, Object.keys(M.MANO).map(b => { const n = p.mano[v][b], e = boton([ico('b' + b + v, 42), h('small', {}, n ? '×' + n : '—')], () => { ui.sel = sel === b ? null : b; x.redibuja(); }, 'col' + (sel === b ? ' elegido' : '')); e.setAttribute('aria-label', M.BICHO[b]); if (!mia || !entra.has(b)) e.disabled = true; return e; }));
    const c = i => M.cerco(T, i);
    pantalla(root, { cab: x.cab([0, 1].map(i => [ico('bR' + i, 26), p.mano[i].R ? 'sin salir' : `${c(i)}/6`]), { centro: `${Math.floor(p.n / 2) + 1}` }), tablero: svg, cartel: x.cartel, alto: 122,
      abajo: p.gana != null ? x.final(p.por === 'tope' ? 'Se acabó el verano: gana la reina con menos vecinos.' : p.gana < 0 ? 'Las dos reinas han caído a la vez.' : 'Reina rodeada.') : [t, mia && !jug.length ? boton('Pasar', () => x.envia({ t: 'pasa' }), 'primario') : x.ve ? mano : null] });
  }
});
