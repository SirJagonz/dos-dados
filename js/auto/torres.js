// 38 · Torres de Marfil — mover, construir y llegar antes al tercer piso.
import { COL, h, pieza } from '../util.js';
import { aro, lateAro, letra, marco, pulsa, tinta } from '../mano.js';
import { boton, fila, ico, lienzo, pantalla, voz } from './comun.js';
import { deMesa } from './demesa.js';
import * as M from '../reglas/torres.js';

const CX = c => 43 + (c % 5) * 64.4, CY = c => 88 + Math.floor(c / 5) * 60.4, SU = 11.5, nivel = (p, c) => CY(c) + (p.h[c] ? 20 - p.h[c] * SU : 14); // y del suelo que se pisa

export default deMesa({
  n: 38, motor: M, pausa: () => 700,
  pinta(root, x) {
    const { p, v, o, ui, mia } = x;
    if (p.fase === 'escuela') {
      const l = h('div', { class: 'lista' }, p.ofe.map(e => { const q = p.esc.indexOf(e), b = h('button', { class: 'opcion' + (q >= 0 ? ' cogida' : ''), type: 'button', style: q >= 0 ? { borderColor: COL[q] } : null, onclick: () => x.envia({ t: 'escuela', e }) }, ico('escuela' + e, 54), h('span', {}, h('b', {}, M.ESCUELA[e][0]), h('small', {}, M.ESCUELA[e][1]))); if (!mia || q >= 0) b.disabled = true; return b; }));
      pantalla(root, { cab: x.cab(['', '']), tablero: l, alto: 70, abajo: [mia ? voz(p.esc[o] != null ? x.di(o, '', '{n}') + ` elige ${M.ESCUELA[p.esc[o]][0]}.` : 'Cada escuela da un poder para toda la partida.', 'Elige tu escuela de magia.') : x.espera()] }); return;
    }
    const svg = lienzo('38', 344, 372, 'La isla de las torres'), e = p.esc[v], q = { ...p, h: p.h.slice(), t: p.t.slice(), m: p.m.map(a => a.slice()) }, pl = mia && p.fase === 'juega' ? ui.prov || (ui.prov = { i: null, a: [] }) : null, tocas = [], u = p.ev;
    // la jugada a medias se enseña ya hecha
    if (pl && pl.i != null) for (const c of pl.a) { const d = q.m[v][pl.i], r = q.m[o].indexOf(c); if (r >= 0) q.m[o][r] = e === 0 ? d : 2 * c - d; q.m[v][pl.i] = c; }
    const jug = pl ? (ui.jug && ui.jugde === p.ev && ui.juge === p ? ui.jug : (ui.jugde = p.ev, ui.juge = p, ui.jug = M.jugadas(p, v))) : [], mias = pl && pl.i != null ? jug.filter(a => a.i === pl.i && pl.a.every((c, k) => a.a[k] === c)) : [];
    const pasos = [...new Set(mias.filter(a => a.a.length > pl.a.length).map(a => a.a[pl.a.length]))], obras = pl && pl.a.length ? mias.filter(a => a.a.length === pl.a.length && a.c != null) : [];
    for (let c = 0; c < 25; c++) {
      const cx = CX(c), cy = CY(c), hh = q.h[c]; for (let i = 0; i < hh; i++) svg.append(pieza(`piso${i + 1}`, cx, cy + 1 - i * SU, 62)); if (q.t[c]) svg.append(pieza('cupula', cx, nivel(q, c) - 13, 52 - hh * 4));
      if (hh || q.t[c]) svg.append(letra(cx + 25, cy + 26, q.t[c] ? '×' : hh, 15, { titulo: true, halo: '#fffdf6', color: hh === 3 && !q.t[c] ? '#a3281c' : '#1e1a18' }));
      const s0 = M.quien(q, c); if (u && u.c === c && !(pl && pl.a.length)) svg.append(tinta(marco(cx - 31, cy - 29, 62, 58), 2.2, COL[u.s]));
      if (s0 != null) { const y = nivel(q, c); if (pl && pl.i != null && s0 === v && q.m[v][pl.i] === c) svg.append(tinta(aro(cx, y - 2, 22), 3, '#e2b04a')); svg.append(pieza('mago' + s0, cx, y - 18, 40)); }
      const marca = (f, col = COL[v]) => { const y = nivel(q, c) - (q.h[c] ? 1 : 14); svg.append(lateAro(cx, y, 17, col, 2.6)); tocas.push(pulsa(cx - 32, cy - 30, 64.4, 60.4, f)); };
      if (mia && p.fase === 'coloca' && s0 == null) marca(() => x.envia({ t: 'coloca', c }));
      else if (pl) {
        if (obras.some(a => a.c === c) && !(pl.op != null)) marca(() => { const ops = obras.filter(a => a.c === c); if (ops.length > 1) { pl.op = c; x.redibuja(); } else x.envia(ops[0]); }, '#a3281c');
        else if (pasos.includes(c) && pl.op == null && !(obras.length && obras.some(a => a.c === c))) marca(() => { const a = [...pl.a, c], g = jug.find(b => b.i === pl.i && b.a.join() === a.join() && b.c == null); if (g) x.envia(g); else { pl.a = a; x.redibuja(); } });
        else if (s0 === v && !pl.a.length) { const i = p.m[v].indexOf(c); if (jug.some(a => a.i === i)) tocas.push(pulsa(cx - 32, cy - 30, 64.4, 60.4, () => { pl.i = pl.i === i ? null : i; x.redibuja(); })); }
      }
    }
    svg.append(...tocas); const poder = `${M.ESCUELA[e][0]}: ${M.ESCUELA[e][1][0].toLowerCase()}${M.ESCUELA[e][1].slice(1)}`, atras = () => boton('Deshacer', () => { ui.prov = { i: null, a: [] }; x.redibuja(); }); let ab;
    if (p.gana != null) ab = x.final({ cima: 'Un mago en el tercer piso.', abismo: 'Salto al abismo: baja dos pisos.', atasco: 'El rival se queda sin jugada.' }[u && u.por] || '');
    else if (!mia) ab = [x.espera()];
    else if (p.fase === 'coloca') ab = [voz(poder, `Coloca a tu ${p.m[v].length ? 'segundo' : 'primer'} mago.`)];
    else if (pl.op != null) { const c = pl.op, ops = obras.filter(a => a.c === c); ab = [voz('', '¿Qué construyes?'), fila(ops.map(a => boton(e === 3 ? (a.x ? 'Dos plantas' : 'Una planta') : a.x ? 'Un tejado' : 'Una planta', () => x.envia(a), a.x ? '' : 'primario')), atras())]; }
    else if (pl.a.length) ab = [voz(pasos.length ? 'El aro de tu color es un segundo paso.' : e === 4 ? 'También bajo tus pies.' : '', 'Construye en una casilla marcada en rojo.'), atras()];
    else ab = [voz(p.hielo === v ? 'La Escarcha no te deja subir este turno.' : poder, pl.i == null ? 'Toca uno de tus magos.' : 'Muévelo: como mucho, un piso hacia arriba.')];
    pantalla(root, { cab: x.cab([0, 1].map(i => [ico('escuela' + p.esc[i], 26), M.ESCUELA[p.esc[i]][0]])), tablero: svg, cartel: x.cartel, alto: 100, abajo: ab });
  }
});
