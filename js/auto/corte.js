// 34 · La Corte del Bosque — bazas a dos con promesa y animales con poder.
import { COL, h, pieza } from '../util.js';
import { letra, marco, pulsa, tinta } from '../mano.js';
import { boton, fila, lienzo, pantalla, voz } from './comun.js';
import { deMesa, naipe, signo } from './demesa.js';
import * as M from '../reglas/bosque.js';

const nom = c => `${M.ANIMAL[M.val(c)]} de ${M.CORTE[M.palo(c)]}`, img = c => 'b' + String(c).padStart(2, '0'), bz = n => `${n} ${n === 1 ? 'baza' : 'bazas'}`;

const BAJA = { f: '34', H: 372, TX: 28, TY: 96, tw: 58, MX: 112, MY: 66, mw: 82, dm: 104, BZ: 200, BA: 204, F1: 226, F2: 284, F0: 268 }, ALTA = { f: '34a', H: 430, TX: 18, TY: 86, tw: 70, MX: 106, MY: 54, mw: 98, dm: 112, BZ: 209, BA: 206, F1: 247, F2: 338, F0: 292 };

export default deMesa({
  n: 34, motor: M, oculto: true, abierto: p => p.fase === 'acta', pausa: p => (p.fase === 'juega' && !p.mesa.length && p.ult ? 1700 : 1000),
  pinta(root, x) {
    const { p, v, o, ui, mia } = x, G = x.caben(104) >= 422 ? ALTA : BAJA, svg = lienzo(G.f, 344, G.H, 'El claro del bosque'), sel = mia ? ui.sel : null, acta = p.fase === 'acta' || p.fase === 'fin', a = p.actas[p.actas.length - 1];
    for (let i = 0; i < p.mano[o].length; i++) naipe(svg, 'b_dorso', 172 - p.mano[o].length * 8 + i * 16 - 4, 8, 24);
    if (!acta) {
      naipe(svg, img(p.tri), G.TX, G.TY, G.tw, { num: M.val(p.tri), rot: -4 }); svg.append(letra(G.TX + G.tw / 2, G.TY - 8, 'Triunfo', 16, { titulo: true, halo: '#dfe3b4' })); [v, o].forEach((q, i) => { if (p.bay[q]) svg.append(pieza('baya', 34 + i * 38, G.BA, 24), letra(50 + i * 38, G.BA + 7, p.bay[q], 17, { titulo: true, color: COL[q], halo: '#dfe3b4' })); });
      const mesa = p.mesa.length ? p.mesa : p.ult && p.fase === 'juega' ? p.ult.m : [], vieja = !p.mesa.length;
      [0, 1].forEach(i => { const m = mesa[i], cx = G.MX + i * G.dm; if (!m) { svg.append(tinta(marco(cx, G.MY, G.mw, G.mw * 1.39), 1.2, '#7c8a5a', { 'stroke-dasharray': '7 6' })); return; } const gana = vieja && p.ult.g === i; naipe(svg, img(m.c), cx, G.MY, G.mw, { num: M.val(m.c), gris: vieja && !gana }); svg.append(tinta(marco(cx - 2, G.MY - 2, G.mw + 4, G.mw * 1.39 + 4), gana || !vieja ? 3 : 1.4, COL[m.s])); if (gana) svg.append(letra(cx + G.mw / 2, G.BZ, x.maq ? (m.s === v ? 'Baza tuya' : 'Baza suya') : x.nombre(m.s), 16, { titulo: true, halo: '#dfe3b4', color: COL[m.s] })); });
    } else p.actas.forEach((r, i) => { const y = 46 + i * 27, u = i === p.actas.length - 1; svg.append(letra(36, y, `Ronda ${i + 1}`, 16, { ancla: 'start', titulo: true })); [0, 1].forEach(q => svg.append(letra(150 + q * 104, y, `${r.baz[q]} de ${r.prom[q]}${r.bay[q] ? ` · ${r.bay[q]} b.` : ''}`, 14), letra(205 + q * 104, y, signo(r.pt[q]), u ? 23 : 18, { titulo: true, color: COL[q] }))); });
    const ley = p.fase === 'juega' && mia ? M.legales(p, v) : p.mano[v], libre = mia && ['juega', 'urraca', 'tejon'].includes(p.fase);
    if (x.ve) p.mano[v].forEach((c, i, l) => { const n1 = l.length > 5 ? Math.ceil(l.length / 2) : l.length, f = i < n1 && l.length > 5 ? 0 : 1, k = f && l.length > 5 ? i - n1 : i, nf = l.length > 5 ? (f ? l.length - n1 : n1) : l.length, w = 63, X = 172 - nf * 33.5 + k * 67 + 2, Y = (l.length <= 5 ? G.F0 : f ? G.F2 : G.F1) - (sel === c ? 9 : 0); naipe(svg, img(c), X, Y, w, { num: M.val(c), gris: libre && !ley.includes(c) }); if (sel === c) svg.append(tinta(marco(X - 1, Y - 1, w + 2, w * 100 / 72 + 2), 3, COL[v])); });
    if (libre) p.mano[v].forEach((c, i, l) => { if (!ley.includes(c)) return; const n1 = l.length > 5 ? Math.ceil(l.length / 2) : l.length, f = i < n1 && l.length > 5 ? 0 : 1, k = f && l.length > 5 ? i - n1 : i, nf = l.length > 5 ? (f ? l.length - n1 : n1) : l.length; svg.append(pulsa(172 - nf * 33.5 + k * 67, (l.length <= 5 ? G.F0 : f ? G.F2 : G.F1) - 4, 67, f ? 94 : G.F2 - G.F1, () => { ui.sel = sel === c ? null : c; x.redibuja(); })); });
    let ab;
    if (p.gana != null) ab = x.final(`${p.pts[v]} a ${p.pts[o]}.`.replaceAll('-', '−'));
    else if (p.fase === 'acta') { const f = q => Math.min(2, Math.abs(a.prom[q] - a.baz[q])), g = i => x.di(i, ['Cumples la promesa: ', 'Te quedas a una baza: ', 'Fallas la promesa: '][f(i)], ['{n} cumple: ', '{n} se queda a una: ', '{n} falla: '][f(i)]) + signo(a.pt[i]); ab = [voz(`${g(v)}. ${g(o)}.`, `Ronda ${p.ronda} de ${M.RONDAS} terminada.`), x.yo != null && !p.ok[x.dos ? 0 : v] ? boton(p.ronda < M.RONDAS ? 'Siguiente ronda' : 'Ver el resultado', () => { if (x.dos) { x.envia({ t: 'vale' }, 0); x.envia({ t: 'vale' }, 1); } else x.envia({ t: 'vale' }, v); }, 'primario') : voz('', 'Esperando a tu rival…')]; }
    else if (!mia) ab = [x.espera()];
    else if (p.fase === 'promete') { const no = M.prohibida(p, v); ab = [voz(p.prom[o] != null ? x.di(o, '', '{n}') + ` promete ${bz(p.prom[o])}. No podéis sumar 10. ` : '', '¿Cuántas bazas vas a ganar?'), h('div', { class: 'numeros' }, Array.from({ length: 11 }, (_, n) => { const b = boton(String(n), () => x.envia({ t: 'promete', n })); if (n === no) b.disabled = true; return b; }))]; }
    else if (p.fase === 'urraca') ab = [voz('La Urraca puede cambiar el triunfo.', sel == null ? 'Toca una carta para dejarla como triunfo.' : `¿${nom(sel)} por ${nom(p.tri)}?`), fila(sel != null ? boton('Cambiar', () => x.envia({ t: 'cambia', c: sel }), 'primario') : null, boton('Dejarlo como está', () => x.envia({ t: 'cambia', c: null })))];
    else if (p.fase === 'tejon') ab = [voz('El Tejón ha sacado una carta más.', sel == null ? 'Toca la que quieras enterrar.' : `¿Enterrar ${nom(sel)}?`), sel != null ? boton('Enterrarla', () => x.envia({ t: 'entierra', c: sel }), 'primario') : null];
    else { const r = p.ult && !p.mesa.length ? [p.ult.raton != null ? `Ratón: 1 baya para ${x.nombre(p.ult.raton).toLowerCase() === 'tú' ? 'ti' : x.nombre(p.ult.raton)}.` : '', p.ult.liebre != null ? 'Sale quien jugó la Liebre.' : ''].filter(Boolean).join(' ') : '';
      ab = sel == null ? [voz(r, p.mesa.length ? (ley.length < p.mano[v].length ? `Tienes que seguir la corte de ${M.CORTE[M.palo(p.mesa[0].c)]}.` : 'Responde con la carta que quieras.') : 'Sales tú: elige una carta.')] : [voz(M.PODER[M.val(sel)] || 'Sin poder.', nom(sel) + '.'), boton('Jugar la carta', () => x.envia({ t: 'juega', c: sel }), 'primario')]; }
    pantalla(root, { cab: x.cab([0, 1].map(i => [h('b', { class: 'gordo' }, p.prom[i] == null ? '–' : `${p.baz[i]} de ${p.prom[i]}`), `${String(p.pts[i]).replace('-', '−')} p`]), { centro: `${p.ronda}/${M.RONDAS}` }), tablero: svg, cartel: x.cartel, alto: 104, abajo: ab });
  }
});
