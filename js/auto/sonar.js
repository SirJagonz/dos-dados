// 21 · Operación Sonar — hundir la flota con dados. Cada flota vive solo en el móvil de su comandante.
import { h, s, COL, dado, caraDado, sha256, clave, azar } from '../util.js';
import { marcador, aviso, boton, otra, necesitaRival } from './comun.js';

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
    if (falta || yo == null) { root.replaceChildren(falta || aviso('Estás mirando: los dos puestos de mando están ocupados.')); return; }
    const o = 1 - yo, t = st.turno;
    // respuestas automáticas de mi móvil: contestar a un disparo y enseñar la flota al final
    if (st.fase === 'resp' && t === o && mio.b && ui.resp !== JSON.stringify(st.pend)) { ui.resp = JSON.stringify(st.pend); const r = responde(mio.b, st.marc[yo], st.pend); setTimeout(() => api.envia({ t: 'resp', ...r }, yo), 0); }
    if (st.fase === 'fin' && !st.rev[yo] && mio.b && !ui.rev) { ui.rev = true; setTimeout(() => api.envia({ t: 'revela', b: mio.b, k: mio.k }, yo), 0); }
    if (st.fase !== 'fin') ui.rev = false;
    const rejilla = (titulo, celda, toca) => {
      const Q = 40, O = 20, svg = s('svg', { viewBox: `0 0 ${6 * Q + O + 2} ${6 * Q + O + 2}`, class: 'tablero cuadrado peq2', role: 'img', 'aria-label': titulo });
      for (let i = 1; i <= 6; i++) svg.append(s('text', { x: O + (i - .5) * Q, y: 14, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700 }, String(i)), s('text', { x: 8, y: O + (i - .5) * Q + 4, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700 }, String(i)));
      for (let r = 1; r <= 6; r++) for (let c = 1; c <= 6; c++) { const x = O + (c - 1) * Q, y = O + (r - 1) * Q, v = celda(r, c);
        svg.append(s('rect', { x, y, width: Q, height: Q, fill: v.fondo || '#fff', stroke: '#111', 'stroke-width': 1 }));
        if (v.marca === 't') svg.append(s('circle', { cx: x + Q / 2, cy: y + Q / 2, r: 9, fill: '#d43a2f' })); else if (v.marca === 'a') svg.append(s('circle', { cx: x + Q / 2, cy: y + Q / 2, r: 7, fill: 'none', stroke: '#111', 'stroke-width': 1.6 }));
        if (toca && v.toca) svg.append(s('rect', { x, y, width: Q, height: Q, fill: 'transparent', class: 'toca', onclick: () => toca(r, c) })); }
      return h('div', { class: 'mitad' }, h('small', {}, titulo), svg);
    };
    const partes = [marcador(api, [0, 1].map(i => `${st.toc[i]}/8 impactos`))];
    if (st.fase === 'coloca') {
      if (st.listo[yo]) partes.push(aviso('Flota lista. Esperando al otro comandante…'), rejilla('Tu flota', (r, c) => ({ fondo: mio.b && mio.b.flat().includes(k(r, c)) ? COL[yo] : '#fff' })));
      else {
        ui.b = ui.b || []; ui.hor = ui.hor ?? true; const i = ui.b.length;
        const cabe = (r, c) => { if (i >= 4) return false; const cs = Array.from({ length: ESLORAS[i] }, (_, j) => (ui.hor ? [r, c + j] : [r + j, c])); return cs.every(([a, b]) => d6(a) && d6(b) && !ui.b.flat().some(x => { const [p, q] = x.split(',').map(Number); return Math.abs(p - a) <= 1 && Math.abs(q - b) <= 1; })); };
        partes.push(aviso(i < 4 ? `Coloca: ${NOMBRES[i]} (${ESLORAS[i]} ${ESLORAS[i] > 1 ? 'casillas' : 'casilla'}). Toca dónde empieza; los barcos no pueden tocarse.` : 'Flota completa.'),
          rejilla('Tu flota (solo la ves tú)', (r, c) => ({ fondo: ui.b.flat().includes(k(r, c)) ? COL[yo] : cabe(r, c) ? '#eef3ff' : '#fff', toca: cabe(r, c) }), (r, c) => { ui.b.push(Array.from({ length: ESLORAS[i] }, (_, j) => (ui.hor ? k(r, c + j) : k(r + j, c)))); api.redibuja(); }),
          h('div', { class: 'fila' }, i < 4 ? boton(ui.hor ? 'En horizontal (cambiar)' : 'En vertical (cambiar)', () => { ui.hor = !ui.hor; api.redibuja(); }) : null, boton('Al azar', () => { ui.b = flotaAlAzar(); api.redibuja(); }), ui.b.length ? boton('Borrar', () => { ui.b = []; api.redibuja(); }) : null,
            i === 4 && flotaValida(ui.b) ? boton('Flota lista', () => { const kk = clave(); api.priv.set({ b: ui.b, k: kk }); api.envia({ t: 'listo', h: sha256(kk + JSON.stringify(ui.b)) }, yo); ui.b = null; }, 'primario') : null));
      }
      root.replaceChildren(...partes); return;
    }
    const apunta = st.fase === 'tira' && t === yo && st.mis[yo] > 0 && ui.misil;
    partes.push(h('div', { class: 'mitades' },
      rejilla('Rastreo del rival', (r, c) => ({ marca: st.marc[o][k(r, c)], toca: apunta, fondo: st.pend && t === yo && st.pend.c && st.pend.c.some(q => q[0] === r && q[1] === c) ? '#fff3c4' : '#fff' }), (r, c) => { ui.misil = false; api.envia({ t: 'misil', r, c }, yo); }),
      rejilla('Tu flota', (r, c) => ({ fondo: mio.b && mio.b.flat().includes(k(r, c)) ? COL[yo] : '#fff', marca: st.marc[yo][k(r, c)] }))));
    if (st.son[yo].length) partes.push(h('p', { class: 'nota' }, 'Sónar: ' + st.son[yo].join(' · ')));
    if (st.d) partes.push(h('div', { class: 'tirada' }, caraDado(st.d[0], 36), caraDado(st.d[1], 36)));
    if (st.msg) partes.push(aviso(st.msg));
    if (st.fase === 'fin') {
      partes.push(aviso(`${n(st.gana)} hunde la flota rival.`, 'fin'));
      if (st.rev[o]) partes.push(rejilla(`La flota de ${api.nombre(o)}` + (st.rev[o].ok ? '' : ' (no coincide con la declarada)'), (r, c) => ({ fondo: st.rev[o].b.flat().includes(k(r, c)) ? COL[o] : '#fff', marca: st.marc[o][k(r, c)] })));
      partes.push(otra(api));
    } else if (st.fase === 'resp') partes.push(aviso(t === yo ? 'Esperando el parte del rival…' : 'Tu sala de máquinas responde…'));
    else if (t !== yo) partes.push(aviso(`Turno de ${n(t)}.`));
    else if (st.fase === 'tira') partes.push(h('div', { class: 'fila' }, boton('Tirar 2 dados', () => api.envia({ t: 'tira', d: [dado(), dado()] }, yo), 'primario'), st.mis[yo] > 0 ? h('button', { class: 'btn' + (ui.misil ? ' primario' : ''), type: 'button', onclick: () => { ui.misil = !ui.misil; api.redibuja(); } }, `Misil (${st.mis[yo]})`) : null), ui.misil ? aviso('Misil: toca cualquier casilla del rastreo.') : null);
    else partes.push(aviso('Torpedo (una de las dos casillas) o sónar (cuántas casillas con barco hay en una línea).'),
      h('div', { class: 'fila' }, [0, 1].map(f => boton(`Torpedo: fila ${st.d[1 - f]}, columna ${st.d[f]}`, () => api.envia({ t: 'torpedo', f }, yo), 'primario'))),
      h('div', { class: 'fila' }, [0, 1].flatMap(i => [['f', 'fila'], ['c', 'columna']].map(([tp, nom]) => boton(`Sónar: ${nom} ${st.d[i]}`, () => api.envia({ t: 'sonar', i, tp }, yo), 'mini')))));
    root.replaceChildren(...partes.filter(Boolean));
  }
};
