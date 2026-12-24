// 03 · Deriva — seis módulos, dos dados y cada vez menos oxígeno.
import { COL, caraDado, dado, h, ico, pieza } from '../util.js';
import { lateCaja, letra, mancha, pulsa } from '../mano.js';
import { boton, fila, habla, lienzo, pantalla, tira, tirar, voz } from './comun.js';
import { paralelo } from './marcos.js';

export const MOD = { 1: ['Puente', '+1 de Rumbo (máx. 3)'], 2: ['Escudos', '+2 Escudos (máx. 3)'], 3: ['Reactor', '+3 de Energía (máx. 6)'], 4: ['Soporte vital', '+3 de O₂ (máx. 10)'], 5: ['Taller', 'Repara 2 daños'], 6: ['Motor de salto', 'Toda tu Energía pasa a Salto'] };
const d6 = x => Number.isInteger(x) && x >= 1 && x <= 6;
const puntos = j => j.o2 + [1, 2, 3, 4, 5, 6].filter(m => j.dan[m] === 0).length;
const rango = p => (p >= 8 ? 'As del vacío' : p >= 5 ? 'Buen piloto' : 'Por los pelos');

function cierra(j) { // impacto pendiente y gasto de aire
  const m = j.pend; j.pend = null; let t = j.msg;
  if (m != null) {
    if (j.esc > 0) { j.esc--; t += ` Impacto en ${MOD[m][0]}: lo paran los escudos.`; }
    else if (j.dan[m] < 2) { j.dan[m]++; t += ` Impacto en ${MOD[m][0]}` + (j.dan[m] === 2 ? ': queda inutilizado.' : '.'); }
    else { j.o2 -= 2; t += ` Impacto en ${MOD[m][0]}, ya inutilizado: brecha, −2 de O₂.`; }
  }
  j.o2 -= 1; j.d = null; j.volt = false;
  if (j.o2 <= 0) { j.o2 = 0; j.fase = 'fin'; j.gana = false; t += ' Te quedas sin aire.'; } else j.fase = 'tira';
  j.msg = t;
}

const def = {
  n: 3,
  init: () => ({ o2: 8, e: 0, esc: 0, rumbo: 2, salto: 0, dan: [0, 0, 0, 0, 0, 0, 0], d: null, volt: false, fase: 'tira', rep: 0, pend: null, msg: 'La tormenta de iones amaina un instante.', gana: null }),
  resumen: j => (j.fase === 'fin' ? (j.gana ? `Escapa · ${puntos(j)}` : 'Sin aire') : `salto ${j.salto}/9 · O₂ ${j.o2}`),
  apply(j, a) {
    if (j.fase === 'fin') return false;
    if (a.t === 'tira') { if (j.fase !== 'tira' || !Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false; j.d = a.d; j.fase = 'reparte'; j.msg = ''; return true; }
    if (a.t === 'voltea') { if (j.fase !== 'reparte' || j.volt || j.rumbo < 1 || (a.i !== 0 && a.i !== 1)) return false; j.d[a.i] = 7 - j.d[a.i]; j.rumbo--; j.volt = true; return true; }
    if (a.t === 'reparte') {
      if (j.fase !== 'reparte' || (a.o !== 0 && a.o !== 1)) return false;
      const calma = j.d[0] === j.d[1], m = j.d[a.o];
      j.pend = calma ? null : j.d[1 - a.o];
      let t = calma ? 'Dobles: calma, no hay impacto. ' : '';
      if (j.dan[m] >= 2) t += `${MOD[m][0]} está inutilizado: la orden se pierde.`;
      else if (m === 1) { j.rumbo = Math.min(3, j.rumbo + 1); t += 'Puente: +1 de Rumbo.'; }
      else if (m === 2) { j.esc = Math.min(3, j.esc + 2); t += 'Escudos: +2.'; }
      else if (m === 3) { j.e = Math.min(6, j.e + 3); t += 'Reactor: +3 de Energía.'; }
      else if (m === 4) { j.o2 = Math.min(10, j.o2 + 3); t += 'Soporte vital: +3 de O₂.'; }
      else if (m === 6) {
        j.salto = Math.min(9, j.salto + j.e); t += `Motor de salto: ${j.e} de Energía al salto.`; j.e = 0;
        if (j.salto >= 9) { j.fase = 'fin'; j.gana = true; j.d = null; j.pend = null; j.msg = t + ` ¡Saltas! ${puntos(j)} puntos: ${rango(puntos(j))}.`; return true; }
      } else if (m === 5) {
        t += 'Taller: repara hasta 2 daños.'; j.msg = t;
        if (j.dan.some(x => x > 0)) { j.rep = 2; j.fase = 'repara'; return true; }
      }
      j.msg = t; cierra(j); return true;
    }
    if (a.t === 'repara') {
      if (j.fase !== 'repara') return false;
      if (a.m != null) { if (!d6(a.m) || j.dan[a.m] < 1) return false; j.dan[a.m]--; j.rep--; }
      if (a.m == null || j.rep === 0 || !j.dan.some(x => x > 0)) { j.rep = 0; cierra(j); }
      return true;
    }
    return false;
  },
  render(root, j, ctx) {
    const datos = tira([['oxigeno', `${j.o2}/10`, 'O₂', { alerta: j.o2 <= 3 }], ['reactor', `${j.e}/6`, 'Energía'], ['campo_fuerza', `${j.esc}/3`, 'Escudos'], ['rumbo', `${j.rumbo}/3`, 'Rumbo'], ['motor', `${j.salto}/9`, 'Salto']]);
    const SITIO = { 6: [0, 0], 5: [0, 1], 3: [1, 0], 4: [1, 1], 2: [2, 0], 1: [2, 1] }, CORTO = { 1: '+1 Rumbo', 2: '+2 Escudos', 3: '+3 Energía', 4: '+3 de O₂', 5: 'repara 2', 6: 'Energía → Salto' };
    const svg = lienzo('03', 344, 344, 'La nave y sus seis módulos'), rep = j.fase === 'repara' && !ctx.lectura, orden = j.fase === 'reparte' && !ctx.lectura;
    for (const m of [1, 2, 3, 4, 5, 6]) {
      const [c, f] = SITIO[m], x = 34 + c * 94, y = 47 + f * 125, w = c === 2 ? 78 : 88, cx = x + 42, d = caraDado(m, 21);
      d.setAttribute('x', x + 3); d.setAttribute('y', y + 4 + (c === 2 && f ? 0 : 0)); svg.append(d, letra(cx, y + 91, MOD[m][0], MOD[m][0].length > 11 ? 14.5 : 16.5, { titulo: true }), letra(cx, y + 106, CORTO[m], 12.5));
      if (j.dan[m] >= 2) svg.append(mancha(x, y, w, 117, '#1e1a18', .42), pieza('grieta', cx, y + 44, 86)); else if (j.dan[m] === 1) svg.append(pieza('grieta', cx + 26, y + 24, 40));
      const oi = orden ? j.d.indexOf(m) : -1;
      if (oi >= 0) svg.append(lateCaja(x + 2, y + 2, w - 4, 114, COL[0], 3), pulsa(x, y, w, 119, () => ctx.envia({ t: 'reparte', o: oi })));
      if (rep && j.dan[m] > 0) svg.append(lateCaja(x + 2, y + 2, w - 4, 114, '#3f8f4f', 3), pulsa(x, y, w, 119, () => ctx.envia({ t: 'repara', m })));
    }
    const abajo = [];
    if (ctx.pie) abajo.push(ctx.pie);
    else if (j.fase === 'fin') abajo.push(voz(j.msg, '', 'fin'), ctx.otra());
    else if (j.fase === 'tira') abajo.push(voz(j.msg), tirar(2, () => ctx.envia({ t: 'tira', d: [dado(), dado()] })));
    else if (j.fase === 'reparte') {
      const calma = j.d[0] === j.d[1];
      abajo.push(habla(j.d, '', calma ? 'Dobles: calma. Da la orden sin miedo al impacto.' : 'Un dado da la Orden; el otro es el Impacto.'),
        fila(calma ? boton(`Orden: ${MOD[j.d[0]][0]}`, () => ctx.envia({ t: 'reparte', o: 0 }), 'primario') : [0, 1].map(i => boton([h('span', {}, `Orden: ${MOD[j.d[i]][0]}`), h('small', {}, `impacto en ${MOD[j.d[1 - i]][0]}`)], () => ctx.envia({ t: 'reparte', o: i }), 'primario col'))),
        !j.volt && j.rumbo > 0 ? fila([0, 1].map(i => boton([ico('rumbo', 24), `el ${j.d[i]} pasa a ${7 - j.d[i]}`], () => ctx.envia({ t: 'voltea', i }), 'mini'))) : null);
    } else abajo.push(voz(j.msg, `Toca un módulo dañado: ${j.rep} ${j.rep > 1 ? 'reparaciones' : 'reparación'}.`), boton('No reparar más', () => ctx.envia({ t: 'repara', m: null })));
    pantalla(root, { datos, tablero: svg, abajo, alto: 142, cartel: j.fase === 'fin' ? (j.gana ? '¡Saltas!' : 'Sin aire') : null });
  }
};
export default paralelo(def);
export { def as derivaDef };
