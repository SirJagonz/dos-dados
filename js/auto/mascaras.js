// 33 · Máscaras — tríos y escaleras en siete puentes, con tres máscaras de un solo uso.
import { COL, h, pieza, s } from '../util.js';
import { aro, lateCaja, letra, mancha, marco, pulsa, tinta } from '../mano.js';
import { boton, fila, ico, lienzo, pantalla, voz } from './comun.js';
import { deMesa, naipe } from './demesa.js';
import * as M from '../reglas/mascaras.js';

const W = 45, X = b => 5 + b * 48.2, HC = W * 100 / 72, BAJA = { f: '33', H: 372, EL: 3, YO: 160, PASO: 23, PU: 136, MA: 289 }, ALTA = { f: '33a', H: 430, EL: 3, YO: 188, PASO: 34, PU: 160, MA: 343 };
const carta = c => (c === M.COMODIN ? 'el Arlequín' : `${M.val(c)} de ${M.FAM[M.fam(c)]}`);
const PODER = { arle: ['p_arle', 'Arlequín', 'comodín'], medico: ['p_medico', 'Médico', 'quita una'], colom: ['p_colom', 'Colombina', 'mueve una'] }, CL = { arle: 'a', medico: 'm', colom: 'c' };

export default deMesa({
  n: 33, motor: M, oculto: true, pausa: () => 950,
  pinta(root, x) {
    const { p, v, o, ui, mia } = x, { f, H, EL, YO, PASO, PU, MA } = x.caben(100) >= 422 ? ALTA : BAJA, svg = lienzo(f, 344, H, 'Los siete puentes'), modo = mia ? ui.modo : null, sel = mia ? ui.sel : null, u = p.ev, pon = [], elige = i => { ui.sel = i; x.redibuja(); };
    p.pu.forEach((q, b) => {
      const cx = X(b) + W / 2;
      for (const l of [o, v]) {
        const y0 = l === v ? YO : EL; q.c[l].forEach((c, i) => {
          naipe(svg, c === M.COMODIN ? 'm_comodin' : 'm' + M.fam(c), X(b), y0 + i * PASO, W, { num: c === M.COMODIN ? '★' : M.val(c), gris: q.d != null && q.d !== l });
          if (u && (u.t === 'pon' || u.t === 'arle') && u.b === b && u.s === l && i === q.c[l].length - 1 && p.turno !== l) svg.append(tinta(marco(X(b) - 1, y0 + i * PASO - 1, W + 2, HC + 2), 2.4, COL[l]));
        });
      }
      if (q.d != null) { svg.append(s('g', { 'pointer-events': 'none' }, s('circle', { cx, cy: PU, r: 14, fill: COL[q.d], stroke: '#1e1a18', 'stroke-width': 1.6 }), tinta(aro(cx, PU, 14), 1.4), letra(cx, PU + 6.5, '★', 19, { color: '#fffdf6' }))); }
    });
    // la mano
    const mano = x.ve ? p.mano[v] : [], hw = 53, hx = i => (344 - mano.length * 56) / 2 + 1.5 + i * 56;
    mano.forEach((c, i) => { const e = modo == null && sel === c; naipe(svg, 'm' + M.fam(c), hx(i), e ? MA - 9 : MA, hw, { num: M.val(c), gris: mia && modo != null }); if (e) svg.append(tinta(marco(hx(i) - 1, MA - 10, hw + 2, hw * 100 / 72 + 2), 2.6, COL[v])); if (mia) svg.append(pulsa(hx(i) - 1.5, MA - 11, 56, 92, () => { ui.modo = null; elige(sel === c && modo == null ? null : c); })); });
    const columna = (b, act) => { const n = p.pu[b].c[v].length; svg.append(s('rect', { x: X(b), y: YO + n * PASO, width: W, height: HC - (n === 2 ? 4 : 0), rx: 4, fill: '#fffdf6', 'fill-opacity': .6, 'pointer-events': 'none' }), lateCaja(X(b), YO + n * PASO, W, HC - (n === 2 ? 4 : 0), COL[v]), pulsa(X(b) - 1.5, PU - 18, 48.2, MA - 15 - PU + 18, act)); };
    let t = x.espera(), bt = null; const ab = b => M.abierto(p, b, v);
    if (p.gana != null) t = null;
    else if (mia && !M.puedeJugar(p, v)) { t = voz('', 'No te queda sitio ni cartas que jugar.'); bt = boton('Pasar', () => x.envia({ t: 'pasa' }), 'primario'); }
    else if (mia && modo === 'arle') { t = voz('Vale por la carta que mejor te venga.', '¿En qué puente se cuela el Arlequín?'); p.pu.forEach((_, b) => { if (ab(b)) columna(b, () => x.envia({ t: 'arle', b })); }); }
    else if (mia && (modo === 'medico' || modo === 'colom')) {
      const l = modo === 'medico' ? o : v, y0 = l === v ? YO : EL; t = voz(modo === 'medico' ? 'El Médico se lleva una carta del rival.' : 'Colombina cambia de puente una carta tuya.', 'Toca la carta.');
      const va = b => modo === 'colom' && sel && sel.c != null && b !== sel.b && ab(b); p.pu.forEach((q, b) => { if (q.d == null && !va(b)) q.c[l].forEach((c, i) => { const ult = i === q.c[l].length - 1; if (sel && sel.b === b && sel.i === i) svg.append(lateCaja(X(b), y0 + i * PASO, W, ult ? HC : PASO, COL[2])); svg.append(pulsa(X(b) - 1.5, y0 + i * PASO, 48.2, ult ? HC : PASO, () => elige({ b, i, c }))); }); });
      if (sel && sel.c != null && modo === 'medico') { t = voz('', `¿Quitar ${carta(sel.c)}?`); bt = boton('Quitar la carta', () => x.envia({ t: 'medico', b: sel.b, i: sel.i }), 'primario'); }
      if (sel && sel.c != null && modo === 'colom') { t = voz('', `¿A qué puente va ${carta(sel.c)}?`); p.pu.forEach((_, b) => { if (va(b)) columna(b, () => x.envia({ t: 'colom', b: sel.b, i: sel.i, a: b })); }); }
    } else if (mia) {
      if (sel != null) { t = voz('', `${carta(sel)[0].toUpperCase() + carta(sel).slice(1)}: elige un puente.`); p.pu.forEach((_, b) => { if (ab(b)) columna(b, () => x.envia({ t: 'pon', c: sel, b })); }); }
      else { const d = u && u.s === o ? { pon: 'pone una carta.', arle: 'saca el Arlequín.', medico: `te quita ${carta(u.c)}.`, colom: 'cambia una carta de puente.', pasa: 'pasa.' }[u.t] : ''; t = voz(d ? x.di(o, '', '{n} ') + d : '', p.mazo.length ? 'Elige una carta de tu mano.' : 'Elige una carta. Ya no quedan en el mazo.'); }
    }
    const g = i => p.pu.filter(q => q.d === i).length, mk = (k, i) => boton([ico(PODER[k][0], 30), h('span', { class: 'dosl' }, PODER[k][1], h('small', {}, PODER[k][2]))], () => { ui.modo = modo === k ? null : k; elige(null); }, 'mini' + (modo === k ? ' elegido' : ''));
    const masc = p.gana == null && x.ve ? fila(['arle', 'medico', 'colom'].map(k => { const e = mk(k); if (!mia || !p.mas[v][CL[k]] || (k !== 'arle' && !p.pu.some(q => q.d == null && q.c[k === 'medico' ? o : v].length))) e.disabled = true; return e; })) : null;
    pantalla(root, { cab: x.cab([0, 1].map(i => [h('b', { class: 'gordo' }, '★ ' + g(i)), ...['arle', 'medico', 'colom'].filter(k => p.mas[i][CL[k]]).map(k => ico(PODER[k][0], 18))]), { centro: String(p.mazo.length) }), tablero: svg, cartel: x.cartel, alto: 100,
      abajo: p.gana != null ? x.final(p.por === 'tres' ? 'Tres puentes seguidos.' : 'Cuatro puentes.') : [t, bt || masc] });
  }
});
