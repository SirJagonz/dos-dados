// 40 · Pirotecnia — una bolsa de pólvoras y parar a tiempo.
import { COL, h, pieza, s } from '../util.js';
import { lateAro, letra, tinta, aro } from '../mano.js';
import { boton, fila, ico, lienzo, pantalla, tira, voz } from './comun.js';
import { deMesa } from './demesa.js';
import * as M from '../reglas/pirotecnia.js';

const mo = n => `${n} ${n === 1 ? 'moneda' : 'monedas'}`, pu = n => `${n} ${n === 1 ? 'punto' : 'puntos'}`;
const ficha = (f, w = 34) => { const e = s('svg', { viewBox: '0 0 40 40', width: w, height: w, class: 'fpol' }); e.append(pieza('polvo' + M.col(f), 20, 20, 37), letra(29, 37, M.num(f), 24, { titulo: true, halo: '#fffdf6' })); return e; };

export default deMesa({
  n: 40, motor: M, pausa: p => (p.j.some(j => j.est === 'carga') ? 1100 : 700),
  pinta(root, x) {
    const { p, v, o, ui, mia } = x, j = p.j[v], el = p.j[o], ca = M.CARTEL[p.car[p.noche]], top = M.tope(p), r = p.res && p.res[v], envia = a => x.envia(a, v);
    const est = q => ({ carga: q.tubo.length ? `sube ${q.pos}` : 'empieza', para: `para en ${q.pos}`, pum: '¡pum!', premio: '¡pum!', compra: 'compra', listo: 'listo' })[q.est], cab = x.cab(p.j.map(q => [h('b', { class: 'gordo' }, q.pts + ' p'), est(q)]), { centro: `${p.noche + 1}/${M.NOCHES}` });
    if (j.est === 'compra' && p.gana == null && x.ve) {
      const fin = p.noche + 1 >= M.NOCHES, filas = [1, 2, 3, 4, 5, 6, 7].map(c => h('div', { class: 'estante' }, ico('polvo' + c, 36), h('span', { class: 'que' }, h('b', {}, M.MATERIAL[c]), h('small', {}, M.HACE[c])), h('span', { class: 'precios' }, M.TIENDA.map((t, i) => { if (t[0] !== c) return null; const b = boton([h('b', {}, '+' + t[1]), h('small', {}, t[2])], () => envia({ t: 'compra', i }), 'mini'); b.setAttribute('aria-label', `${M.MATERIAL[c]} de ${t[1]} por ${t[2]} monedas`); if (!mia || !M.comprable(p, v, i)) b.disabled = true; return b; }))));
      const res = h('div', { class: 'tienda' }, filas), ex = r.x.map(q => `${q[0]} +${q[1]}`).join(', '), b1 = boton([h('span', { class: 'dosl' }, 'Salir más arriba', h('small', {}, '2 mechas'))], () => envia({ t: 'mejora', q: 'ini' }), 'mini'), b2 = boton([h('span', { class: 'dosl' }, 'Llenar el cubo', h('small', {}, '2 mechas'))], () => envia({ t: 'mejora', q: 'cubo' }), 'mini'); if (!mia || j.mec < 2 || fin) b1.disabled = b2.disabled = true; if (j.cubo) b2.disabled = true;
      pantalla(root, { cab, datos: tira([['moneda', j.oro, 'monedas'], ['mecha', j.mec, 'mechas'], ['cubo', j.cubo ? 'lleno' : 'vacío', 'cubo', { apagado: !j.cubo }], ['bolsa', j.bol.length + j.tubo.length, 'fichas']]), tablero: res, alto: 104,
        abajo: [voz(`${r.pum && !r.dos ? (r.eli === 'pts' ? pu(r.pts) : mo(r.oro)) : `${pu(r.pts)} y ${mo(r.oro)}`} por la altura${ex ? '. ' + ex : ''}.`, fin ? 'Última noche: cada 5 monedas dan 1 punto, y cada 2 mechas, otro.' : j.com.length >= 2 ? 'Ya llevas dos fichas.' : 'Compra hasta dos fichas de materiales distintos.'), fin ? null : fila(b1, b2), boton(fin ? 'Contar los puntos' : 'A la siguiente noche', () => envia({ t: 'listo' }), 'primario')] }); return;
    }
    const alta = x.caben(104, true) >= 422, E = alta ? 1.13 : 1, pos = i => { const f = Math.floor(i / 7), c = i % 7; return [34 + 46 * (f % 2 ? 6 - c : c), alta ? 394 - 80 * f : 336 - 66 * f]; }, svg = lienzo(alta ? '40a' : '40', 344, alta ? 430 : 372, 'El cielo de la fiesta'); for (let i = 0; i <= M.FIN; i++) { const [X, Y] = pos(i); svg.append(letra(X, Y + 1, M.oro(i), 14 * E, { color: '#f2c84b', titulo: true }), letra(X, Y + 12 * E, M.gloria(i), 11 * E, { color: '#e8e2f4' })); if (M.mecha(i)) svg.append(pieza('mecha', X + 15, Y - 15, 17)); }
    const usada = {}; j.tubo.forEach(([f, i]) => { const [X, Y] = pos(i), k = usada[i] = (usada[i] || 0) + 1; svg.append(pieza('polvo' + M.col(f), X, Y - (k - 1) * 4, 34 * E), letra(X + 10 * E, Y + 17 * E - (k - 1) * 4, M.num(f), 22 * E, { titulo: true, halo: '#fffdf6' })); }); if (!j.tubo.length || j.base > 0) { const [X, Y] = pos(j.base); if (!usada[j.base]) svg.append(pieza('cohete' + v, X, Y - 5, 38)); }
    { const [X, Y] = pos(j.pos); svg.append(tinta(aro(X, Y, 20 * E), 2.8, '#f2c84b')); const [A, B] = pos(el.pos); svg.append(pieza('cohete' + o, A - 15, B - 20, 26)); } if (j.est === 'pum' || j.est === 'premio' || (p.res && r && r.pum && j.est === 'listo')) { const [X, Y] = pos(j.pos); svg.append(pieza('explosion', X, Y, 74)); }
    const ri = M.riesgo(p, v), u = j.tubo[j.tubo.length - 1], carga = j.est === 'carga'; let ab;
    if (p.gana != null) ab = x.final(`${pu(p.j[v].pts)} contra ${p.j[o].pts}.`);
    else if (!mia) ab = [x.yo == null ? x.espera() : voz(j.est === 'pum' ? 'Has explotado.' : '', x.maq ? 'La máquina sigue con lo suyo…' : `Esperando a ${x.nombre(o)}…`)];
    else if (j.est === 'premio') ab = [voz('¡Ha explotado! Solo te llevas una cosa.', '¿Qué salvas?'), fila(boton([ico('moneda', 28), mo(r.oro)], () => envia({ t: 'premio', q: 'oro' })), boton([ico('estrellita', 28), pu(r.pts)], () => envia({ t: 'premio', q: 'pts' })))];
    else if (j.ve) ab = [voz('El cobre te deja mirar en la bolsa.', 'Carga una de estas o devuélvelas.'), fila(j.ve.map((f, i) => boton([ficha(f, 34)], () => envia({ t: 'elige', i }))), boton('Ninguna', () => envia({ t: 'elige', i: null })))];
    else { const cu = boton([ico('cubo', 28), h('span', { class: 'dosl' }, 'Cubo', h('small', {}, 'devuelve'))], () => envia({ t: 'cubo' }), 'mini'), pa = boton('Parar', () => envia({ t: 'para' })); if (!j.cubo || !u || M.col(u[0]) !== 0) cu.disabled = true; if (!j.tubo.length) pa.disabled = true;
      ab = [voz(!j.tubo.length ? `${ca[0]}. ${ca[1]}` : `${M.MATERIAL[M.col(u[0])]} de ${M.num(u[0])}.`, !j.tubo.length ? (j.ay ? `El público te anima: sales ${j.ay} más arriba.` : 'Mete la mano en la bolsa.') : ri > 0 ? `Riesgo de explotar: ${Math.round(ri * 100)} %.` : 'Sin riesgo todavía.'), fila(cu, pa, boton([ico('bolsa', 30), 'Sacar ficha'], () => envia({ t: 'saca' }), 'primario ancho'))]; }
    pantalla(root, { cab, datos: carga || !p.res ? tira([['polvo0', `${j.pol}/${top}`, 'pólvora', { alerta: j.pol >= top - 1 }], ['bolsa', j.bol.length, 'bolsa'], ['moneda', M.oro(j.pos) + (p.car[p.noche] === 5 ? 4 : 0), 'monedas'], ['estrellita', M.gloria(j.pos), 'puntos'], ['mecha', j.mec, 'mechas']]) : null, tablero: svg, cartel: x.cartel, alto: 104, abajo: ab });
  }
});
