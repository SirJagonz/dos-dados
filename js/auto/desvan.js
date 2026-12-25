// 43 · La Guerra del Desván — juguetes de cuerda que pelean por las alfombras.
import { COL, h, pieza, s } from '../util.js';
import { aro, lateAro, lateCaja, letra, marco, pulsa, pulsaAro, tinta } from '../mano.js';
import { boton, fila, ico, lienzo, pantalla, voz } from './comun.js';
import { deMesa, leyenda } from './demesa.js';
import * as M from '../reglas/desvan.js';

const el = n => (/^(Avioneta|Bailarina|Caja|Matrioska|Peonza)/.test(n) ? 'la ' : 'el ') + n, UN = u => (u === M.LLAVE ? 'la Llave de cuerda' : el(M.JUG[u].n)), Mm = t => t[0].toUpperCase() + t.slice(1), pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;

export default deMesa({
  n: 43, motor: M, oculto: true, abierto: p => p.fase === 'elige', pausa: p => (p.fase === 'elige' ? 700 : p.sig ? 700 : 1100),
  pinta(root, x) {
    const { p, v, o, ui, mia } = x, u = p.ev;
    const cab = x.cab([0, 1].map(i => [h('b', { class: 'gordo' }, `${M.alfombras(p, i)}/${M.META}`), ico('alfombra' + i, 20), (p.pide ?? p.ini) === i && p.fase === 'juega' ? ico('ju15_' + i, 17) : null]), { centro: p.fase === 'juega' ? String(p.ronda) : null });
    if (p.fase === 'elige') {
      const t = h('div', { class: 'tienda' }, [...p.ofe, ...p.uni[0], ...p.uni[1]].sort((a, b) => a - b).map(k => { const d = p.uni[0].includes(k) ? 0 : p.uni[1].includes(k) ? 1 : null, b = h('button', { class: 'estante' + (d != null ? ' cogida' : ''), type: 'button', style: d != null ? { borderColor: COL[d] } : null, onclick: () => x.envia({ t: 'elige', u: k }) }, ico(`ju${k}_${d ?? v}`, 42), h('span', { class: 'que' }, h('b', {}, M.JUG[k].n, h('i', {}, ` ${M.JUG[k].f} fichas`)), h('small', {}, M.JUG[k].tx))); if (!mia || d != null) b.disabled = true; return b; }));
      pantalla(root, { cab, tablero: t, alto: 44, abajo: [mia ? voz('', `Elige un juguete para tu bando (${p.uni[v].length + 1} de 4).`) : x.espera()] }); return;
    }
    const alta = x.caben(152) >= 422, R = alta ? 28 : 25, cy = alta ? 213 : 184, svg = lienzo(alta ? '43a' : '43', 344, alta ? 430 : 372, 'El suelo del desván'), gi = v ? -1 : 1, P = k => { const [q, r] = M.HEX[k]; return [172 + gi * R * 1.732 * (q + r / 2), cy + gi * R * 1.5 * r]; }, j = p.j[v], sig = mia ? p.sig : null, sel = mia && !sig && j.mano.includes(ui.sel) ? ui.sel : null, w = R * 1.74, pon = f => () => { f(); x.redibuja(); }, envia = a => { ui.obj = ui.v = ui.k = ui.lee = null; x.envia(a); };
    for (const k of M.ALF) { const [X, Y] = P(k), c = p.ctl[k]; svg.append(pieza('alfombra' + (c ?? ''), X, Y, R * 1.62)); }
    // quién maniobra y qué puede hacer
    const mis = sel != null && sel !== M.LLAVE ? M.mios(p, v, sel) : [], yo = sig ? sig.k : mis.length === 1 ? mis[0] : mis.includes(ui.k) ? ui.k : null, man = yo != null ? M.maniobras(p, yo).filter(m => !sig || sig.r !== 'paso' || m.m === 'mueve') : [], hace = m => envia(sig ? { t: 'otra', m } : { t: 'man', c: sel, k: yo, m }), sal = sel != null ? M.salidas(p, v, sel) : [], ret = !!ui.recluta && sel != null;
    for (const k0 of Object.keys(p.tab)) { const k = +k0, q = p.tab[k], [X, Y] = P(k), g = k === yo || mis.includes(k); if (g) svg.append(tinta(aro(X, Y, R * .92), 3.2, '#e2b04a')); svg.append(pieza(`ju${q.id}_${q.s}`, X, Y, w)); if (q.n > 1) svg.append(s('circle', { cx: X + R * .6, cy: Y + R * .56, r: 8, fill: '#fffdf6', stroke: '#1e1a18', 'stroke-width': 1.3, 'pointer-events': 'none' }), letra(X + R * .6, Y + R * .56 + 5, q.n, 14, { titulo: true })); }
    if (u && u.a != null && sel == null && !sig) { const [X, Y] = P(u.a); svg.append(tinta(aro(X, Y, R * .95), 2.4, COL[u.s])); if (u.m === 'ataca' || u.m === 'tiro' || u.m === 'carga' || u.m === 'toque') svg.append(pieza('explosion', X, Y, R * .9, { opacity: .85 })); }
    const marca = (k, c, f, gr = 2.8) => { const [X, Y] = P(k); svg.append(lateAro(X, Y, R * .66, c, gr), pulsaAro(X, Y, R * .86, f)); }, ROJO = '#a3281c', ORO = '#c98a2a';
    let pideT = null; if (!ret && (yo != null || sal.length)) {
      const obj = ui.obj != null ? man.filter(m => m.a === ui.obj && ['ataca', 'tiro', 'carga'].includes(m.m)) : [], porV = ui.v != null ? man.filter(m => m.v === ui.v && (m.m === 'redoble' || m.m === 'toque')) : [];
      if (obj.length > 1) { pideT = '¿Desde dónde ataca?'; for (const m of obj) marca(m.v ?? yo, ORO, () => hace(m)); }
      else if (porV.length) { pideT = porV[0].m === 'redoble' ? '¿Adónde lo mandas?' : '¿A quién ataca?'; for (const m of porV) marca(m.a, porV[0].m === 'redoble' ? COL[v] : ROJO, () => hace(m)); }
      else {
        for (const k of sal) marca(k, COL[v], () => envia({ t: 'sale', c: sel, a: k })); for (const m of man) if (m.m === 'mueve' && !sal.includes(m.a)) marca(m.a, COL[v], () => hace(m));
        for (const a of new Set(man.filter(m => ['ataca', 'tiro', 'carga'].includes(m.m)).map(m => m.a))) marca(a, ROJO, () => { const l = man.filter(m => m.a === a && ['ataca', 'tiro', 'carga'].includes(m.m)); if (l.length === 1) hace(l[0]); else { ui.obj = a; x.redibuja(); } }, 3.4);
        for (const a of new Set(man.filter(m => m.m === 'redoble' || m.m === 'toque').map(m => m.v))) marca(a, ORO, pon(() => { ui.v = a; }));
        if (mis.length > 1) for (const k of mis) if (k !== yo) { const [X, Y] = P(k); svg.append(pulsaAro(X, Y, R * .86, pon(() => { ui.k = k; ui.obj = ui.v = null; }))); }
      }
    }
    if (sel == null && !sig) for (const k0 of Object.keys(p.tab)) { const k = +k0, [X, Y] = P(k); svg.append(pulsaAro(X, Y, R * .86, pon(() => { ui.lee = ui.lee === p.tab[k].id ? null : p.tab[k].id; }))); }
    // los dos bandos: fichas en la caja
    const banda = (i, y, alto) => p.uni[i].forEach((k, n) => { const X = 6 + n * 84, r = p.j[i].res[k], cyy = y + alto / 2, f = alto > 44 ? 40 : 34; svg.append(pieza(`ju${k}_${i}`, X + 21, cyy, f), pieza('cajon', X + 51, cyy, 20), letra(X + 68, cyy + 6, r, 17, { titulo: true, color: '#fffdf6' })); if (ret && i === v && r > 0) svg.append(lateCaja(X, y + 2, 80, alto - 4, '#e2b04a', 2.6), pulsa(X, y, 82, alto, () => { ui.recluta = null; envia({ t: 'recluta', c: sel, u: k }); })); else svg.append(pulsa(X, y, 82, alto, pon(() => { ui.lee = ui.lee === k ? null : k; }))); }); banda(o, 3, alta ? 48 : 38); banda(v, alta ? 372 : 326, alta ? 56 : 46);
    // la mano
    const mano = x.ve ? h('div', { class: 'fichas' }, j.mano.map((c, i) => { const b = boton([ico(`ju${c}_${v}`, 44), h('span', {}, c === M.LLAVE ? 'Llave' : M.JUG[c].n.split(' ')[0])], pon(() => { const e = ui.sel === c; ui.sel = e ? null : c; ui.recluta = ui.obj = ui.v = ui.k = ui.lee = null; }), sel === c ? 'elegido' : ''); if (!mia || sig) b.disabled = true; return b; }), j.mano.length ? null : h('span', { class: 'vacia' }, 'Sin fichas en la mano')) : null; let ab;
    if (p.gana != null) ab = x.final(p.por === 'tope' ? 'Se hace de día: gana quien tiene más alfombras.' : 'Seis alfombras conquistadas.');
    else if (ui.lee != null && sel == null && !sig) ab = [leyenda(M.JUG[ui.lee].n, M.JUG[ui.lee].tx), mano];
    else if (!mia) ab = [x.espera(), mano];
    else if (sig) ab = [voz(M.JUG[p.tab[sig.k].id].tx, pideT || (sig.r === 'robot' ? '¿Gasta una ficha para seguir?' : sig.r === 'dos' ? 'Ahora el otro Soldadito.' : 'Puede dar un paso.')), fila(man.some(m => m.m === 'toma') ? boton('Tomar la alfombra', () => hace({ m: 'toma' }), 'primario') : null, boton('Terminar', () => envia({ t: 'basta' })))];
    else if (sel == null) { const ev = u && u.s === o ? x.di(o, '', '{n}') + ({ sale: ` saca ${UN(u.id ?? 0)}`, refuerza: ` refuerza ${UN(u.id ?? 0)}`, recluta: ` recluta ${UN(u.u ?? 0)}`, inicia: ' irá primero en la próxima ronda', pasa: ' pasa', man: { mueve: ` mueve ${UN(u.id ?? 0)}`, ataca: ` ataca con ${UN(u.id ?? 0)}`, tiro: ` dispara con ${UN(u.id ?? 0)}`, carga: ` carga con ${UN(u.id ?? 0)}`, toma: ' toma una alfombra', redoble: ' redobla los platillos', toque: ' toca a ataque' }[u.m] })[u.t] + '. ' : ''; ab = [voz(ev, 'Elige una de tus fichas.'), mano]; }
    else if (ret) ab = [voz('La ficha va a tu descarte y saldrá del baúl más adelante.', '¿Qué juguete reclutas?'), mano, boton('Volver', pon(() => { ui.recluta = null; }))];
    else {
      const ll = sel === M.LLAVE, t = ll ? 'La llave no lucha: sirve para reclutar, pedir la iniciativa o pasar.' : pideT ? '' : mis.length ? (yo == null ? '' : M.JUG[sel].tx) : sal.length ? M.JUG[sel].tx : 'No tiene por dónde salir: hace falta una alfombra tuya libre.', q = ll ? '¿Para qué la usas?' : pideT || (mis.length ? (yo == null ? 'Toca cuál de los dos maniobra.' : '') : sal.length ? 'Toca dónde sale.' : ''), bs = [];
      if (yo != null && man.some(m => m.m === 'toma')) bs.push(boton('Tomar', () => hace({ m: 'toma' }), 'primario mini')); if (yo != null) bs.push(boton('Reforzar', () => envia({ t: 'refuerza', c: sel, a: yo }), 'mini')); const re = boton('Reclutar', pon(() => { ui.recluta = 1; }), 'mini'), ini = boton('Ir primero', () => envia({ t: 'inicia', c: sel }), 'mini'); if (!p.uni[v].some(k => j.res[k] > 0)) re.disabled = true; if (p.pide != null || p.ini === v) ini.disabled = true; bs.push(re, ini, boton('Pasar', () => envia({ t: 'pasa', c: sel }), 'mini'));
      ab = [!ll && !pideT && mis.length && yo != null ? leyenda(M.JUG[sel].n, t) : voz(t, q), mano, h('div', { class: 'fila cinco' }, bs)];
    }
    pantalla(root, { cab, tablero: svg, cartel: x.cartel, alto: 152, abajo: ab });
  }
});
