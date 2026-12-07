// 03 · Deriva — seis módulos, dos dados y cada vez menos oxígeno.
import { h, dado, caraDado } from '../util.js';
import { aviso, boton } from './comun.js';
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
  resumen: j => (j.fase === 'fin' ? (j.gana ? `Escapa · ${puntos(j)}` : 'Sin aire') : `Salto ${j.salto}/9 · O₂ ${j.o2}`),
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
    const med = (t, v, max) => h('div', { class: 'dato' }, h('small', {}, t), h('b', {}, `${v}/${max}`));
    const partes = [h('div', { class: 'panel' }, med('O₂', j.o2, 10), med('Energía', j.e, 6), med('Escudos', j.esc, 3), med('Rumbo', j.rumbo, 3), med('Salto', j.salto, 9)),
      h('div', { class: 'modulos' }, [1, 2, 3, 4, 5, 6].map(m => {
        const rep = j.fase === 'repara' && j.dan[m] > 0 && !ctx.lectura;
        return h(rep ? 'button' : 'div', { class: 'modulo' + (j.dan[m] >= 2 ? ' roto' : '') + (rep ? ' toca' : ''), type: rep ? 'button' : null, onclick: rep ? () => ctx.envia({ t: 'repara', m }) : null },
          caraDado(m, 26), h('b', {}, MOD[m][0]), h('small', {}, MOD[m][1]), h('span', { class: 'danos' }, 'Daños: ' + '■'.repeat(j.dan[m]) + '□'.repeat(2 - j.dan[m])));
      }))];
    if (j.msg) partes.push(aviso(j.msg, j.fase === 'fin' ? 'fin' : ''));
    if (j.fase === 'fin') partes.push(ctx.otra());
    else if (!ctx.lectura) {
      if (j.fase === 'tira') partes.push(boton('Tirar 2 dados', () => ctx.envia({ t: 'tira', d: [dado(), dado()] }), 'primario'));
      else if (j.fase === 'reparte') {
        const calma = j.d[0] === j.d[1];
        partes.push(h('div', { class: 'tirada' }, caraDado(j.d[0], 42), caraDado(j.d[1], 42), h('b', {}, calma ? 'Dobles: calma' : 'Uno es la Orden, el otro el Impacto')));
        if (calma) partes.push(boton(`Orden a ${MOD[j.d[0]][0]}`, () => ctx.envia({ t: 'reparte', o: 0 }), 'primario'));
        else partes.push(h('div', { class: 'fila' }, [0, 1].map(i => boton(`Orden: ${MOD[j.d[i]][0]} · Impacto: ${MOD[j.d[1 - i]][0]}`, () => ctx.envia({ t: 'reparte', o: i }), 'primario'))));
        if (!j.volt && j.rumbo > 0) partes.push(h('div', { class: 'fila' }, [0, 1].map(i => boton(`Rumbo: voltear el ${j.d[i]} a ${7 - j.d[i]}`, () => ctx.envia({ t: 'voltea', i })))));
      } else partes.push(aviso(`Taller: toca un módulo dañado para reparar (${j.rep} ${j.rep > 1 ? 'reparaciones' : 'reparación'}).`), boton('No reparar más', () => ctx.envia({ t: 'repara', m: null })));
    }
    root.replaceChildren(...partes);
  }
};
export default paralelo(def);
export { def as derivaDef };
