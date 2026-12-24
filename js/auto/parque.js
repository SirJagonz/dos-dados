// 17 · Parque 9 — rescate en solitario basado en Flash Point.
import { COL, dado, ico, pieza } from '../util.js';
import { aro, lateCaja, letra, mancha, pulsa, tinta } from '../mano.js';
import { boton, fila, habla, lienzo, pantalla, tira, tirar, voz } from './comun.js';
import { paralelo } from './marcos.js';

const PUERTAS = ['1,3', '4,6', '6,4', '3,1'], VICT = ['2,2', '2,5', '3,4', '4,2', '5,5', '5,3'], FOCOS = ['1,6', '3,3', '6,1'];
const d6 = x => Number.isInteger(x) && x >= 1 && x <= 6, k = (r, c) => r + ',' + c;
const vec = (r, c) => [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 1 && a <= 6 && b >= 1 && b <= 6);
const junto = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
function arde(j, notas) { // consecuencias de las casillas en llamas
  for (const v of [...j.vic]) if (j.g[v] === 2) { j.vic.splice(j.vic.indexOf(v), 1); j.perd++; notas.push('Una persona queda atrapada por el fuego.'); }
  if (j.g[k(...j.pos)] === 2) {
    j.vidas--; notas.push('El fuego te alcanza: pierdes una vida.');
    if (j.carga) { j.carga = false; j.perd++; notas.push('Pierdes a quien llevabas.'); }
    const cola = [j.pos], visto = new Set([k(...j.pos)]); let dest = null;
    while (cola.length && !dest) { const p = cola.shift(); for (const q of vec(...p)) { if (visto.has(k(...q))) continue; visto.add(k(...q)); if (j.g[k(...q)] !== 2) { dest = q; break; } cola.push(q); } }
    if (dest) j.pos = dest;
  }
  if (j.perd >= 2 || j.vidas <= 0) { j.fase = 'fin'; j.gana = false; notas.push(j.vidas <= 0 ? 'Te quedas sin vidas.' : 'Han caído dos personas.'); }
}
function sube(j, r, c, notas) {
  const kk = k(r, c);
  if (j.g[kk] === 2) { notas.push(`Explosión en fila ${r}, columna ${c}.`); for (const [a, b] of vec(r, c)) if (j.g[k(a, b)] < 2) j.g[k(a, b)]++; }
  else { j.g[kk]++; notas.push(`Fila ${r}, columna ${c}: ${j.g[kk] === 2 ? 'fuego' : 'humo'}.`); }
}
function propaga(j) { let ch = true; while (ch) { ch = false; for (let r = 1; r <= 6; r++) for (let c = 1; c <= 6; c++) if (j.g[k(r, c)] === 1 && vec(r, c).some(q => j.g[k(...q)] === 2)) { j.g[k(r, c)] = 2; ch = true; } } }
function trasFuego(j, notas) {
  arde(j, notas); j.nf++; j.d = null;
  if (j.fase !== 'fin') {
    if (j.nf >= 2) { propaga(j); arde(j, notas); if (j.fase !== 'fin') { j.fase = 'actua'; j.pa = 4; j.nf = 0; notas.push('Tu turno: 4 puntos.'); } } else j.fase = 'fuego';
  }
  j.msg = notas.join(' ');
}

const def = {
  n: 17,
  init: () => { const g = {}; for (let r = 1; r <= 6; r++) for (let c = 1; c <= 6; c++) g[k(r, c)] = FOCOS.includes(k(r, c)) ? 2 : 0; return { g, pos: [1, 3], carga: false, vic: [...VICT], resc: 0, perd: 0, vidas: 2, pa: 4, nf: 0, d: null, fase: 'actua', msg: 'Entras por la puerta norte. 4 puntos de acción.', gana: null }; },
  resumen: j => (j.fase === 'fin' ? (j.gana ? 'Cinco a salvo' : 'Derrota') : `${j.resc}/5 a salvo`),
  apply(j, a) {
    if (j.fase === 'fin') return false;
    if (j.fase === 'actua') {
      if (a.t === 'mueve') {
        const coste = j.carga ? 2 : 1;
        if (!d6(a.r) || !d6(a.c) || !junto(j.pos, [a.r, a.c]) || j.g[k(a.r, a.c)] === 2 || j.pa < coste) return false;
        j.pos = [a.r, a.c]; j.pa -= coste; j.msg = '';
        const kk = k(a.r, a.c), i = j.vic.indexOf(kk);
        if (!j.carga && i >= 0) { j.vic.splice(i, 1); j.carga = true; j.msg = 'Cargas con una persona.'; }
        if (j.carga && PUERTAS.includes(kk)) { j.carga = false; j.resc++; j.msg = `¡Rescatada! Van ${j.resc}.`; if (j.resc >= 5) { j.fase = 'fin'; j.gana = true; j.msg = 'La quinta persona sale a la calle. Trabajo hecho.'; return true; } }
        if (j.pa === 0) j.fase = 'fuego';
        return true;
      }
      if (a.t === 'apaga') {
        if (!d6(a.r) || !d6(a.c) || !(junto(j.pos, [a.r, a.c]) || (j.pos[0] === a.r && j.pos[1] === a.c)) || j.g[k(a.r, a.c)] < 1 || j.pa < 1) return false;
        j.g[k(a.r, a.c)]--; j.pa--; j.msg = ''; if (j.pa === 0) j.fase = 'fuego'; return true;
      }
      if (a.t === 'fin') { j.fase = 'fuego'; j.pa = 0; return true; }
      return false;
    }
    if (a.t === 'fuego') {
      if (j.fase !== 'fuego' || !Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false;
      if (a.d[0] === a.d[1]) { const notas = []; sube(j, a.d[0], a.d[1], notas); trasFuego(j, notas); } else { j.d = a.d; j.fase = 'elige'; j.msg = ''; }
      return true;
    }
    if (a.t === 'elige') { if (j.fase !== 'elige' || (a.f !== 0 && a.f !== 1)) return false; const notas = []; j.fase = 'fuego'; sube(j, j.d[a.f], j.d[1 - a.f], notas); trasFuego(j, notas); return true; }
    return false;
  },
  render(root, j, ctx) {
    const Q = 50, O = 22, ui = ctx.ui, act = j.fase === 'actua' && !ctx.lectura; if (!act) ui.modo = 'mueve'; ui.modo = ui.modo || 'mueve';
    const svg = lienzo('17', 344, 344, 'Planta de seis por seis con cuatro puertas');
    for (let i = 1; i <= 6; i++) svg.append(letra(O + (i - .5) * Q + (i === 3 ? 21 : 0), 12, i, 13, { titulo: true }), letra(8, O + (i - .5) * Q + 5 + (i === 3 ? 19 : 0), i, 13, { titulo: true }));
    for (let r = 1; r <= 6; r++) for (let c = 1; c <= 6; c++) {
      const cx = O + (c - .5) * Q, cy = O + (r - .5) * Q, g = j.g[k(r, c)], cerca = junto(j.pos, [r, c]), aqui = j.pos[0] === r && j.pos[1] === c;
      if (g === 2) svg.append(mancha(cx - 24, cy - 24, 48, 48, '#cb3f31', .4), pieza('llama', cx, cy, 44)); else if (g === 1) svg.append(mancha(cx - 24, cy - 24, 48, 48, '#7f8286', .35), pieza('humo', cx, cy, 44, { opacity: .85 }));
      if (j.vic.includes(k(r, c))) svg.append(pieza('persona', cx, cy + 1, 36));
      if (aqui) svg.append(tinta(aro(cx, cy, 23), 2.4, COL[ctx.asiento] || COL[0]), pieza('bombero', cx, cy, 44), j.carga ? pieza('persona', cx + 15, cy + 9, 27) : '');
      const puedeMover = act && ui.modo === 'mueve' && cerca && g !== 2 && j.pa >= (j.carga ? 2 : 1), puedeApagar = act && ui.modo === 'apaga' && (cerca || aqui) && g > 0, apagaDirecto = act && ui.modo === 'mueve' && cerca && g === 2;
      const elige = j.fase === 'elige' && !ctx.lectura && ((r === j.d[0] && c === j.d[1]) || (r === j.d[1] && c === j.d[0]));
      if (puedeMover || puedeApagar || elige || apagaDirecto) svg.append(lateCaja(cx - 23, cy - 23, 46, 46, elige ? '#cb3f31' : apagaDirecto || puedeApagar ? '#4f93ab' : COL[0]), pulsa(cx - 25, cy - 25, Q, Q, () => ctx.envia(elige ? { t: 'elige', f: r === j.d[0] && c === j.d[1] ? 0 : 1 } : { t: puedeMover ? 'mueve' : 'apaga', r, c })));
    }
    const datos = tira([['persona', `${j.resc}/5`, 'A salvo'], ['calavera', `${j.perd}/2`, 'Perdidos', { alerta: j.perd > 0 }], ['corazon', j.vidas, 'Vidas', { alerta: j.vidas === 1 }], ['bombero', j.pa, 'Puntos']]), abajo = [];
    if (ctx.pie) abajo.push(ctx.pie);
    else if (j.fase === 'fin') abajo.push(voz(j.msg, '', 'fin'), ctx.otra());
    else if (j.fase === 'actua') abajo.push(voz(j.msg, ui.modo === 'mueve' ? (j.carga ? 'Llevas a alguien: cada paso cuesta 2. Ve a una puerta.' : 'Toca adónde vas, o un fuego vecino para apagarlo.') : 'Toca el humo o el fuego que apagas.'),
      fila(boton([ico('bombero', 27), 'Mover'], () => { ui.modo = 'mueve'; ctx.redibuja(); }, ui.modo === 'mueve' ? 'elegido' : ''), boton([ico('manguera', 27), 'Apagar'], () => { ui.modo = 'apaga'; ctx.redibuja(); }, ui.modo === 'apaga' ? 'elegido' : ''), boton('Terminar', () => ctx.envia({ t: 'fin' }))));
    else if (j.fase === 'fuego') abajo.push(voz(j.msg), tirar(2, () => ctx.envia({ t: 'fuego', d: [dado(), dado()] }), `El fuego avanza (${j.nf + 1} de 2)`));
    else abajo.push(habla(j.d, '', 'El fuego avanza: toca en cuál de las dos casillas.'));
    pantalla(root, { datos, tablero: svg, abajo, alto: 98, cartel: j.fase === 'fin' ? (j.gana ? '¡Cinco a salvo!' : 'El fuego gana') : null });
  }
};
export default paralelo(def);
