// 21 · Operación Sonar — hundir la flota con dados. Cada flota vive solo en el móvil de su comandante.
import { azar, clave, dado, h, ico, lamina, pieza, s, sha256 } from '../util.js';
import { lateCaja, letra, linea, marco, pulsa, tinta } from '../mano.js';
import { boton, fila, habla, lienzo, marcador, necesitaRival, otra, pantalla, tirar, voz } from './comun.js';

const ESLORAS = [3, 2, 2, 1], NOMBRES = ['Submarino', 'Destructor', 'Destructor', 'Boya espía'], TOTAL = 8;
const d6 = x => Number.isInteger(x) && x >= 1 && x <= 6, k = (r, c) => r + ',' + c;
const vec = (r, c) => [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => d6(a) && d6(b));
export function flotaValida(b) {
  if (!Array.isArray(b) || b.length !== 4) return false; const todas = new Set();
  for (let i = 0; i < 4; i++) {
    const cs = b[i]; if (!Array.isArray(cs) || cs.length !== ESLORAS[i]) return false;
    const p = cs.map(x => String(x).split(',').map(Number)); if (!p.every(([r, c]) => d6(r) && d6(c))) return false;
    const enFila = p.every(q => q[0] === p[0][0]), enCol = p.every(q => q[1] === p[0][1]); if (!enFila && !enCol) return false;
    const v = p.map(q => (enFila ? q[1] : q[0])).sort((x, y) => x - y); if (v.some((x, j) => j && x !== v[j - 1] + 1)) return false;
    for (const [r, c] of p) { for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (todas.has(k(r + dr, c + dc))) return false; }
    for (const [r, c] of p) todas.add(k(r, c));
  }
  return true;
}
export function flotaAlAzar() {
  for (;;) { const b = []; let ok = true;
    for (const n of ESLORAS) { let puesto = false;
      for (let i = 0; i < 60 && !puesto; i++) { const hor = azar(2), r = azar(hor ? 6 : 7 - n) + 1, c = azar(hor ? 7 - n : 6) + 1, cs = Array.from({ length: n }, (_, j) => (hor ? k(r, c + j) : k(r + j, c)));
        const cand = [...b, cs, ...ESLORAS.slice(b.length + 1).map(() => null)];
        const libre = cs.every(x => { const [a, d] = x.split(',').map(Number); for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (b.flat().includes(k(a + dr, d + dc))) return false; return true; });
        if (libre) { b.push(cs); puesto = true; } }
      if (!puesto) { ok = false; break; } }
    if (ok && flotaValida(b)) return b; }
}
export function responde(barcos, marcas, pend) { // lo que contesta el defensor
  if (pend.tipo === 'sonar') { const [tp, n] = pend.linea; return { n: barcos.flat().filter(x => x.split(',')[tp === 'f' ? 0 : 1] === String(n)).length }; }
  const res = pend.c.map(([r, c]) => (barcos.flat().includes(k(r, c)) ? 't' : 'a'));
  const tras = new Set(Object.keys(marcas).filter(x => marcas[x] === 't')); const antes = barcos.filter(b => b.every(x => tras.has(x))).length;
  pend.c.forEach(([r, c], i) => { if (res[i] === 't') tras.add(k(r, c)); });
  return { res, h: barcos.filter(b => b.every(x => tras.has(x))).length - antes };
}
const nueva = () => ({ listo: [null, null], turno: 0, d: null, mis: [3, 3], marc: [{}, {}], hund: [0, 0], toc: [0, 0], son: [[], []], pend: null, fase: 'coloca', gana: null, rev: [null, null], msg: 'Cada comandante coloca su flota en secreto.' });

export default {
  n: 21,
  init: nueva,
  apply(st, a, seat) {
    if (seat !== 0 && seat !== 1) return false;
    if (a.t === 'otra') { if (st.fase !== 'fin') return false; Object.assign(st, nueva()); return true; }
    if (a.t === 'revela') { if (st.fase !== 'fin' || st.rev[seat] || !flotaValida(a.b)) return false; st.rev[seat] = { b: a.b, ok: sha256(a.k + JSON.stringify(a.b)) === st.listo[seat] }; return true; }
    if (st.fase === 'fin') return false;
    if (a.t === 'listo') { if (st.fase !== 'coloca' || st.listo[seat] || typeof a.h !== 'string' || a.h.length !== 64) return false; st.listo[seat] = a.h; if (st.listo[0] && st.listo[1]) { st.fase = 'tira'; st.msg = 'Flotas en posición. Empieza el comandante azul.'; } return true; }
    const t = st.turno, o = 1 - t;
    if (a.t === 'resp') {
      if (st.fase !== 'resp' || seat !== o) return false; const p = st.pend;
      if (p.tipo === 'sonar') { if (!Number.isInteger(a.n) || a.n < 0 || a.n > 6) return false; st.son[t].push(`${p.linea[0] === 'f' ? 'Fila' : 'Columna'} ${p.linea[1]}: ${a.n}`); st.msg = `Sónar: en la ${p.linea[0] === 'f' ? 'fila' : 'columna'} ${p.linea[1]} hay ${a.n} ${a.n === 1 ? 'casilla' : 'casillas'} con barco.`; }
      else {
        if (!Array.isArray(a.res) || a.res.length !== p.c.length || !a.res.every(x => x === 'a' || x === 't') || !Number.isInteger(a.h) || a.h < 0 || a.h > 4) return false;
        let nuevos = 0; p.c.forEach(([r, c], i) => { const kk = k(r, c); if (a.res[i] === 't' && st.marc[o][kk] !== 't') nuevos++; st.marc[o][kk] = a.res[i]; });
        st.toc[o] += nuevos; st.hund[o] += a.h;
        st.msg = (p.c.length > 1 ? 'Carga de profundidad: ' : `Disparo a fila ${p.c[0][0]}, columna ${p.c[0][1]}: `) + (nuevos ? `${nuevos > 1 ? nuevos + ' tocados' : 'tocado'}` : 'agua') + (a.h ? ` y ${a.h > 1 ? a.h + ' barcos hundidos' : 'hundido'}.` : '.');
        if (st.toc[o] >= TOTAL) { st.fase = 'fin'; st.gana = t; st.pend = null; return true; }
      }
      st.pend = null; st.d = null; st.turno = o; st.fase = 'tira'; return true;
    }
    if (seat !== t) return false;
    if (a.t === 'misil') { if (st.fase !== 'tira' || st.mis[t] < 1 || !d6(a.r) || !d6(a.c)) return false; st.mis[t]--; st.pend = { tipo: 'tiro', c: [[a.r, a.c]] }; st.fase = 'resp'; return true; }
    if (a.t === 'tira') {
      if (st.fase !== 'tira' || !Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false; st.d = a.d;
      if (a.d[0] === a.d[1]) { st.pend = { tipo: 'tiro', c: [[a.d[0], a.d[0]], ...vec(a.d[0], a.d[0])] }; st.fase = 'resp'; } else st.fase = 'elige';
      return true;
    }
    if (st.fase !== 'elige') return false;
    if (a.t === 'torpedo') { if (a.f !== 0 && a.f !== 1) return false; st.pend = { tipo: 'tiro', c: [[st.d[1 - a.f], st.d[a.f]]] }; st.fase = 'resp'; return true; }
    if (a.t === 'sonar') { if ((a.i !== 0 && a.i !== 1) || (a.tp !== 'f' && a.tp !== 'c')) return false; st.pend = { tipo: 'sonar', linea: [a.tp, st.d[a.i]] }; st.fase = 'resp'; return true; }
    return false;
  },
  render(root, st, api) {
    const yo = api.asiento, falta = necesitaRival(api), mio = api.priv.get(), ui = api.ui, n = i => api.nombre(i) + (yo === i ? ' (tú)' : '');
    if (falta || yo == null) { const p = lienzo(null, 320, 220, 'Portada'); p.append(lamina('p/21', 0, 0, 320, 220)); pantalla(root, { tablero: p, abajo: [falta || voz('', 'Estás mirando: los dos puestos de mando están ocupados.')] }); return; }
    const o = 1 - yo, t = st.turno;
    // respuestas automáticas de mi móvil: contestar a un disparo y enseñar la flota al final
    if (st.fase === 'resp' && t === o && mio.b && ui.resp !== JSON.stringify(st.pend)) { ui.resp = JSON.stringify(st.pend); const r = responde(mio.b, st.marc[yo], st.pend); setTimeout(() => api.envia({ t: 'resp', ...r }, yo), 0); }
    if (st.fase === 'fin' && !st.rev[yo] && mio.b && !ui.rev) { ui.rev = true; setTimeout(() => api.envia({ t: 'revela', b: mio.b, k: mio.k }, yo), 0); }
    if (st.fase !== 'fin') ui.rev = false;
    const flota = (g, barcos, Q, O, op) => (barcos || []).filter(Boolean).forEach(b => { const p = b.map(x => x.split(',').map(Number)), cy = O + (p.reduce((a, q) => a + q[0], 0) / p.length - .5) * Q, cx = O + (p.reduce((a, q) => a + q[1], 0) / p.length - .5) * Q, ver = p.length > 1 && p[0][1] === p[1][1]; g.append(pieza('flota' + p.length, cx, cy, Q, { largo: p.length, rot: ver ? 90 : 0, opacity: op })); });
    const marcas = (g, m, Q, O) => Object.entries(m).forEach(([kk, v]) => { const [r, c] = kk.split(',').map(Number); g.append(pieza(v === 't' ? 'explosion' : 'salpicadura', O + (c - .5) * Q, O + (r - .5) * Q, Q * (v === 't' ? .92 : .72))); });
    const ejes = (g, claro) => { for (let i = 1; i <= 6; i++) g.append(letra(20 + (i - .5) * 40, 16, i, 15, { titulo: true, color: claro }), letra(11, 20 + (i - .5) * 40 + 5, i, 15, { titulo: true, color: claro })); };
    const marc = marcador(api, [0, 1].map(i => [ico('explosion', 20), `${st.toc[i]}/8`, st.fase === 'coloca' ? '' : [ico('misil', 20, 'Misiles'), st.mis[i]]]));
    if (st.fase === 'coloca') {
      const svg = lienzo('21b', 266, 266, 'Tu flota'), abajo = []; ejes(svg, '#fffdf6'); ui.b = ui.b || []; ui.hor = ui.hor ?? true; const i = ui.b.length;
      if (st.listo[yo]) { flota(svg, mio.b, 40, 20); abajo.push(voz('Flota en posición.', 'Esperando al otro comandante…')); }
      else {
        const celdas = (r, c) => Array.from({ length: ESLORAS[i] }, (_, q) => (ui.hor ? [r, c + q] : [r + q, c]));
        const cabe = (r, c) => i < 4 && celdas(r, c).every(([a, b]) => d6(a) && d6(b) && !ui.b.flat().some(x => { const [p, q] = x.split(',').map(Number); return Math.abs(p - a) <= 1 && Math.abs(q - b) <= 1; }));
        for (let r = 1; r <= 6; r++) for (let c = 1; c <= 6; c++) if (cabe(r, c)) { const x = 20 + (c - 1) * 40, y = 20 + (r - 1) * 40; svg.append(s('circle', { cx: x + 20, cy: y + 20, r: 5, fill: '#fffdf6', 'fill-opacity': .8 }), pulsa(x, y, 40, 40, () => { ui.b.push(celdas(r, c).map(q => k(...q))); api.redibuja(); })); }
        flota(svg, ui.b, 40, 20);
        abajo.push(h('div', { class: 'habla' }, i < 4 ? ico('flota' + ESLORAS[i], 44) : ico('visto', 40), voz(i < 4 ? `${NOMBRES[i]}, de ${ESLORAS[i]} ${ESLORAS[i] > 1 ? 'casillas' : 'casilla'}.` : 'Flota completa.', i < 4 ? 'Toca dónde empieza. No pueden tocarse.' : '¿Lista?')),
          fila(i < 4 && ESLORAS[i] > 1 ? boton(ui.hor ? 'Tumbado' : 'De pie', () => { ui.hor = !ui.hor; api.redibuja(); }) : null, boton('Al azar', () => { ui.b = flotaAlAzar(); api.redibuja(); }), ui.b.length ? boton('Borrar', () => { ui.b = []; api.redibuja(); }) : null,
            i === 4 && flotaValida(ui.b) ? boton('Flota lista', () => { const kk = clave(); api.priv.set({ b: ui.b, k: kk }); api.envia({ t: 'listo', h: sha256(kk + JSON.stringify(ui.b)) }, yo); ui.b = null; }, 'primario') : null));
      }
      pantalla(root, { cab: marc, tablero: svg, abajo, alto: 98 }); return;
    }
    const svg = lienzo(null, 266, 352, 'Rastreo del rival y tu flota'), apunta = st.fase === 'tira' && t === yo && st.mis[yo] > 0 && ui.misil, abajo = [];
    svg.append(lamina('t/21a', 0, 0, 266, 266)); ejes(svg, '#fffdf6'); if (st.fase === 'fin' && st.rev[o]) flota(svg, st.rev[o].b, 40, 20, .85); marcas(svg, st.marc[o], 40, 20);
    if (st.pend && t === yo && st.pend.c) for (const [r, c] of st.pend.c) svg.append(lateCaja(20 + (c - 1) * 40, 20 + (r - 1) * 40, 40, 40, '#f2c84b'));
    if (st.fase === 'elige' && t === yo) for (const f of [0, 1]) { const r = st.d[1 - f], c = st.d[f]; svg.append(lateCaja(21 + (c - 1) * 40, 21 + (r - 1) * 40, 38, 38, '#f2c84b', 3.2), pulsa(20 + (c - 1) * 40, 20 + (r - 1) * 40, 40, 40, () => api.envia({ t: 'torpedo', f }, yo))); }
    if (apunta) for (let r = 1; r <= 6; r++) for (let c = 1; c <= 6; c++) svg.append(pulsa(20 + (c - 1) * 40, 20 + (r - 1) * 40, 40, 40, () => { ui.misil = false; api.envia({ t: 'misil', r, c }, yo); }));
    if (apunta) svg.append(tinta(marco(20, 20, 240, 240), 4, '#f2c84b', { class: 'late' }));
    const g = s('g', { transform: 'translate(2 271) scale(.3)' }, lamina('t/21b', 0, 0, 266, 266)); flota(g, mio.b, 40, 20, 1); marcas(g, st.marc[yo], 40, 20); svg.append(g, letra(90, 284, 'Tu flota', 15, { titulo: true, ancla: 'start' }));
    const sons = st.son[yo].slice(-6); if (sons.length) { svg.append(pieza('sonar_', 104, 316, 26)); sons.forEach((x, i) => svg.append(letra(124 + (i % 2) * 70, 304 + Math.floor(i / 2) * 17, x.replace('Columna', 'Col.'), 14, { ancla: 'start' }))); } else svg.append(pieza('submarino', 222, 312, 66), letra(90, 306, 'A flote y en silencio.', 13, { ancla: 'start' }));
    if (st.fase === 'fin') abajo.push(voz(st.msg + (st.rev[o] && !st.rev[o].ok ? ' Ojo: la flota enseñada no coincide con la declarada.' : ''), `${n(st.gana)} hunde la flota rival.`, 'fin'), otra(api));
    else if (st.fase === 'resp') abajo.push(habla(st.d, '', t === yo ? 'Esperando el parte del rival…' : 'Tu sala de máquinas responde…'));
    else if (t !== yo) abajo.push(habla(st.d, st.msg, `Turno de ${n(t)}.`));
    else if (st.fase === 'tira') abajo.push(voz(st.msg, ui.misil ? 'Misil: toca cualquier casilla del radar.' : 'Te toca.'), fila(tirar(2, () => api.envia({ t: 'tira', d: [dado(), dado()] }, yo)), st.mis[yo] > 0 ? boton([ico('misil', 28), `Misil (${st.mis[yo]})`], () => { ui.misil = !ui.misil; api.redibuja(); }, ui.misil ? 'elegido' : '') : null));
    else abajo.push(habla(st.d, '', 'Toca una de las dos casillas para el torpedo, o pregunta con el sónar:'), fila((st.d[0] === st.d[1] ? [0] : [0, 1]).flatMap(i => [['f', 'Fila'], ['c', 'Col.']].map(([tp, nom]) => boton(`${nom} ${st.d[i]}`, () => api.envia({ t: 'sonar', i, tp }, yo))))));
    pantalla(root, { cab: marc, tablero: svg, abajo, alto: 98, cartel: st.fase === 'fin' ? `Gana ${api.nombre(st.gana)}` : null });
  }
};
