// 39 · Siete Vidas — bandas de gatos callejeros y un mazo que crece.
import { COL, h, lamina, pieza, s } from '../util.js';
import { letra, marco, mancha, pulsa, tinta } from '../mano.js';
import { boton, fila, ico, lienzo, pantalla, tira, voz } from './comun.js';
import { deMesa } from './demesa.js';
import * as M from '../reglas/gatos.js';

const TB = ['#3f7f9c', '#6a5fa0', '#5f7a5f', '#c98a2a'], EF = [['p', 'pescado'], ['g', 'garra'], ['v', 'corazon'], ['r', 'roba'], ['d', 'tiraya'], ['x', 'destierra']], img = c => 'c/g' + String(c).padStart(2, '0'), lista = e => EF.filter(([k]) => e[k]).map(([k, i]) => [i, e[k]]);
const dice = e => EF.filter(([k]) => e[k]).map(([k]) => ({ p: `${e[k]} de pescado`, g: e[k] === 1 ? '1 garra' : `${e[k]} garras`, v: e[k] === 1 ? '1 vida' : `${e[k]} vidas`, r: 'roba 1 carta', d: 'el rival descarta 1', x: 'destierra 1' }[k])).join(', ');
const cuenta = c => { const q = M.CARTA[c]; return [q.o ? q.o.map(dice).join(' o ') : dice(q), q.al ? `con otra de ${M.BANDA[q.b]}, además ${dice(q.al)}` : '', q.ref ? `refugio: aguanta ${q.ref}${q.gu ? ' y protege a los demás' : ''}` : ''].filter(Boolean).join('; ') + '.'; };
// carta dibujada: estampa, nombre y fila de efectos
function gata(svg, id, x, y, w, { hh = w * .8, precio = false, gris = false, marcaC = null, peq = false } = {}) {
  const c = M.CARTA[id], col = c.b == null ? '#8b7a66' : TB[c.b], g = s('g', { opacity: gris ? .42 : null, 'pointer-events': 'none' }), ah = w * .6, e = c.o ? [...lista(c.o[0]), ['/'], ...lista(c.o[1])] : lista(c); svg.append(g);
  g.append(s('rect', { x, y, width: w, height: hh, rx: 4, fill: '#fffdf6' }), lamina(img(id), x, y, w, ah), s('rect', { x, y: y + ah - 1, width: w, height: 3, fill: col }));
  const nm = c.n.length > 13 && peq ? c.n.split(' ')[0] : c.n, tn = Math.min(peq ? 10.5 : 12, w * 1.85 / nm.length); g.append(letra(x + w / 2, peq ? y + ah + 10.5 : y + ah - 4, nm, tn, peq ? {} : { halo: '#fffdf6' }));
  const iw = Math.min(peq ? 18 : 19, w / (e.length + (c.al ? lista(c.al).length + .7 : 0) + .4)), yy = y + ah + (hh - ah) / 2 + (peq ? 5 : 1), fil = (l, x0, y0) => l.forEach(([k, n], i) => { const X = x0 + i * iw + iw / 2; if (k === '/') { g.append(letra(X, y0 + 5, 'o', 13)); return; } g.append(pieza(k, X, y0, iw * .92)); if (n > 1) g.append(letra(X + iw * .16, y0 + iw * .46, n, iw * .82, { titulo: true, halo: '#fffdf6' })); });
  if (peq && c.al) { fil(e, x + (w - e.length * iw) / 2, y + ah + 20.5); const l = lista(c.al), y2 = y + ah + 37; g.append(s('rect', { x: x + 2, y: y2 - 8, width: w - 4, height: 15.5, rx: 5, fill: col, 'fill-opacity': .3 })); fil(l, x + (w - l.length * iw) / 2, y2); }
  else { const l = c.al ? lista(c.al) : [], tw = (e.length + l.length) * iw + (l.length ? 5 : 0), x0 = x + (w - tw) / 2; if (l.length) g.append(s('rect', { x: x0 + e.length * iw + 3, y: yy - iw * .52, width: l.length * iw + 3, height: iw * 1.04, rx: 5, fill: col, 'fill-opacity': .32 })); fil(e, x0, yy); fil(l, x0 + e.length * iw + 5, yy); }
  if (precio) g.append(s('circle', { cx: x + 11, cy: y + 11, r: 9.5, fill: '#f2c84b', stroke: '#1e1a18', 'stroke-width': 1.3 }), letra(x + 11, y + 16, c.c, 15, { titulo: true })); if (c.ref) g.append(pieza('aguante', x + w - 11, y + 11, 21), letra(x + w - 11, y + 16, c.ref, 13, { titulo: true, halo: '#e8cfa8' }));
  g.append(tinta(marco(x, y, w, hh), marcaC ? 3.2 : 1.5, marcaC || '#1e1a18')); return hh;
}
const vidas = n => h('span', { class: 'junto', 'aria-label': n + ' vidas' }, ico('corazon', 22), h('b', { class: 'gordo' }, String(n)));

export default deMesa({
  n: 39, motor: M, oculto: true, pausa: p => (p.ev && p.ev.t === 'compra' ? 1100 : p.j[p.turno].mano.length && p.fase === 'juega' ? 520 : 800),
  pinta(root, x) {
    const { p, v, o, ui, mia } = x, svg = lienzo('39', 344, 372, 'El callejón'), yo = p.j[v], el = p.j[o], act = p.turno, sel = mia ? ui.sel : null, pend = mia && p.pen > 0, tira_ = mia && p.fase === 'descarta', pide = c => { ui.sel = c; x.redibuja(); }; let ab;
    const tr = [['pescado', mia || act === o ? p.pz : 0, 'pescado', { apagado: !p.pz }], ['garra', p.ga, 'garras', { apagado: !p.ga }], ['roba', yo.mz.length, 'tu mazo'], ['tiraya', yo.des.length, 'descarte']], hecho = p.ult && p.ult.s === o ? p.ult : null;
    if (pend) { // elegir a quién desterrar
      const l = [...yo.mano.map((c, i) => ['mano', i, c]), ...yo.des.map((c, i) => ['des', i, c])], n = l.length, co = n > 20 ? 6 : n > 12 ? 5 : 4, w = 336 / co - 6, hh = Math.min(w * .8, 330 / Math.ceil(n / co) - 6); svg.append(letra(172, 18, 'Tu mano y tu descarte', 17, { titulo: true, color: '#fffdf6' }));
      l.forEach(([z, i, c], k) => { const X = 7 + (k % co) * (w + 6), Y = 28 + Math.floor(k / co) * (hh + 6), e = sel && sel.z === z && sel.i === i; gata(svg, c, X, Y, w, { hh, marcaC: e ? '#e2b04a' : null }); if (z === 'mano') svg.append(letra(X + w - 4, Y + 12, 'mano', 11, { ancla: 'end', halo: '#fffdf6' })); svg.append(pulsa(X - 3, Y - 3, w + 6, hh + 6, () => pide({ z, i, c }))); });
      ab = [voz('La carta desterrada sale del juego: tu mazo queda más fino.', sel ? `¿Desterrar ${M.CARTA[sel.c].n}?` : 'Elige una carta para desterrar.'), fila(sel ? boton('Desterrarla', () => x.envia({ t: 'exilia', z: sel.z, i: sel.i }), 'primario') : null, boton('Ninguna', () => x.envia({ t: 'salta' })))];
      pantalla(root, { cab: x.cab([0, 1].map(i => [vidas(p.j[i].vi)])), datos: tira(tr), tablero: svg, alto: 104, abajo: ab }); return;
    }
    // el callejón: cinco cartas y la gata
    const w = 108, hh = 84; [...p.fila, 'gata'].forEach((id, i) => { const X = 6 + (i % 3) * 112, Y = 46 + Math.floor(i / 3) * 89, c = id === 'gata' ? M.GATA : id; if (c == null || (id === 'gata' && !p.gatas)) { svg.append(tinta(marco(X, Y, w, hh), 1, '#cbb9a8', { 'stroke-dasharray': '6 6' })); return; } const k = id === 'gata' ? 'gata' : i, e = sel && sel.t === 'fila' && sel.i === k; gata(svg, c, X, Y, w, { hh, precio: true, gris: mia && !yo.mano.length && M.CARTA[c].c > p.pz, marcaC: e ? '#e2b04a' : null }); if (id === 'gata') svg.append(letra(X + w - 5, Y + 14, '×' + p.gatas, 14, { titulo: true, halo: '#fffdf6', ancla: 'end' })); if (x.ve) svg.append(pulsa(X - 2, Y - 2, 112, 88, () => { if (mia) pide(e ? null : { t: 'fila', i: k, c }); })); });
    // refugios del rival, arriba, y los míos con lo jugado, en medio
    svg.append(letra(8, 26, `${x.nombre(o)}: ${el.mano.length} en mano, ${el.mz.length} en el mazo`, 13, { ancla: 'start', color: '#fffdf6' })); el.ref.slice(0, 4).forEach((r, i) => { const X = 296 - i * 46, c = M.CARTA[r.c]; svg.append(lamina(img(r.c), X, 4, 42, 25), tinta(marco(X, 4, 42, 34), 1.6, COL[o]), mancha(X + 1, 28, 40, 9, '#fffdf6', 1), pieza('aguante', X + 12, 33, 15), letra(X + 28, 38, c.ref + (c.gu ? '!' : ''), 13, { titulo: true })); if (mia) svg.append(pulsa(X - 2, 0, 46, 43, () => pide({ t: 'ref', i, c: r.c }))); });
    const jug = act === v || p.gana != null ? yo : el, enM = [...yo.ref.map(r => [r.c, 1, v]), ...jug.mesa.map(r => [r.c, 0, act])], pw = Math.min(46, 332 / Math.max(1, enM.length)); enM.forEach(([c, r, q], i) => { const X = 8 + i * pw; svg.append(lamina(img(c), X, 226, 42, 25), tinta(marco(X, 226, 42, 25), r ? 2.6 : 1.3, r ? COL[v] : q === v ? '#1e1a18' : COL[o])); if (r) svg.append(letra(X + 36, 249, M.CARTA[c].ref, 13, { titulo: true, halo: '#fffdf6' })); }); if (!enM.length) svg.append(letra(172, 243, 'Aquí se ven las cartas jugadas', 13, { color: '#e8dccb' }));
    // mi mano
    const n = yo.mano.length, mw = 62, pa = Math.min(66, (338 - mw) / Math.max(1, n - 1)), x0 = 172 - ((n - 1) * pa + mw) / 2; if (x.ve) yo.mano.forEach((id, i) => { const e = sel && sel.t === 'mano' && sel.i === i; gata(svg, id, x0 + i * pa, e ? 262 : 270, mw, { hh: 80, peq: true, marcaC: e ? '#e2b04a' : null }); if (mia) svg.append(pulsa(x0 + i * pa - 2, 262, i === n - 1 ? mw + 4 : pa, 96, () => { const c = M.CARTA[id]; if (tira_) x.envia({ t: 'tira', i }); else if (c.o) pide({ t: 'mano', i, c: id }); else x.envia({ t: 'carta', i }); })); }); if (!n && x.ve) svg.append(letra(172, 312, 'Mano vacía', 15, { color: '#e8dccb' }));
    const guar = M.guardia(p, o), c = sel && M.CARTA[sel.c];
    if (p.gana != null) ab = x.final(`${x.nombre(p.gana) === 'Tú' ? 'Tu banda se queda' : 'La banda de ' + (x.maq ? 'la máquina' : x.nombre(p.gana)) + ' se queda'} con el callejón.`);
    else if (!mia) ab = [p.ev && p.ev.s === o && p.ev.t !== 'fin' ? voz(`${x.di(o, '', '{n}')} ${({ carta: 'juega', compra: 'compra', exilia: 'destierra', rompe: 'te rompe' })[p.ev.t] || ''} ${M.CARTA[p.ev.c].n}.`, '') : x.espera()];
    else if (tira_) ab = [voz('Te han asustado.', `Toca una carta para descartarla${yo.tira > 1 ? ` (faltan ${yo.tira})` : ''}.`)];
    else if (sel && sel.t === 'mano') ab = [voz('', `${c.n}: ¿qué prefieres?`), fila(c.o.map((q, k) => boton([...lista(q).map(([i]) => ico(i, 26)), dice(q)], () => x.envia({ t: 'carta', i: sel.i, o: k }))))];
    else if (sel && sel.t === 'fila') { const b = boton(`Comprar por ${c.c}`, () => x.envia({ t: 'compra', i: sel.i }), 'primario'); if (c.c > p.pz) b.disabled = true; ab = [voz(cuenta(sel.c), c.n + '. '), fila(b, boton('Volver', () => pide(null)))]; }
    else if (sel && sel.t === 'ref') { const b = boton(`Romper con ${c.ref} garras`, () => x.envia({ t: 'rompe', i: sel.i }), 'primario'); if (p.ga < c.ref || (guar && !c.gu)) b.disabled = true; ab = [voz(guar && !c.gu ? 'Antes hay que romper el refugio que protege.' : cuenta(sel.c), c.n + '. '), fila(b, boton('Volver', () => pide(null)))]; }
    else { const op = yo.mano.some(q => !M.CARTA[q].o), todo = () => { const st = x.st; for (let g = 0; g < 40; g++) { const q = st.p.j[v]; if (st.p !== p || p.pen || p.gana != null) break; const i = q.mano.findIndex(z => !M.CARTA[z].o); if (i < 0) break; x.envia({ t: 'carta', i }); } };
      const rep = hecho && !yo.mesa.length ? `${x.di(o, '', '{n}')} ${[hecho.g ? `te quita ${hecho.g} ${hecho.g === 1 ? 'vida' : 'vidas'}` : '', hecho.com.length ? 'compra ' + hecho.com.map(q => M.CARTA[q].n).join(' y ') : ''].filter(Boolean).join(' y ') || 'no hace nada'}.` : '', compra = p.fila.some(q => q != null && M.CARTA[q].c <= p.pz);
      ab = [voz(rep, n ? (op ? 'Toca tus cartas para jugarlas.' : 'Te queda una carta con elección: tócala.') : compra ? 'Compra en el callejón o termina.' : guar && p.ga ? 'Sus refugios frenan las garras: tócalos.' : 'Termina el turno.'), fila(n && op ? boton('Jugar todo', todo, 'primario') : null, boton(p.ga && !guar ? `Fin: ${p.ga} ${p.ga === 1 ? 'garra' : 'garras'}` : 'Fin del turno', () => x.envia({ t: 'fin' }), n ? '' : 'primario'))]; }
    pantalla(root, { cab: x.cab([0, 1].map(i => [vidas(p.j[i].vi)])), datos: tira(tr), tablero: svg, cartel: x.cartel, alto: 104, abajo: ab });
  }
});
