// 11 · La Cámara de Thot — seis cifras, una resta y once noches.
import { h, dado, caraDado } from '../util.js';
import { aviso, boton } from './comun.js';
import { paralelo } from './marcos.js';

const d6 = x => Number.isInteger(x) && x >= 1 && x <= 6;
const RELIQUIAS = ['Ojo', 'Anj', 'Escarabajo', 'Loto'];
const puntos = j => (11 - j.noche) + j.vid + j.esc;
const rango = p => (p >= 5 ? 'Elegida de Thot' : p >= 3 ? 'Arqueóloga' : 'Aficionado');
function resta(j) {
  const [a, b, c, d, e, f] = j.reg, arriba = a * 100 + b * 10 + c, abajo = d * 100 + e * 10 + f, dif = arriba - abajo;
  let t = `${arriba} − ${abajo} = ${dif}. `;
  if (dif === 0) { j.rel++; j.vid = Math.min(3, j.vid + 1); t += 'Exacto: reliquia y +1 Vida.'; }
  else if (dif >= 1 && dif <= 9) { j.rel++; t += 'Reliquia.'; }
  else if (dif >= 10 && dif <= 99) { j.esc = Math.min(6, j.esc + 1); t += 'Un escarabajo.'; }
  else if (dif >= 100) t += 'Nada.';
  else if (dif <= -100) { j.vid -= 2; t += 'Pierdes 2 Vidas.'; }
  else { j.vid -= 1; t += 'Pierdes 1 Vida.'; }
  j.hist.push({ arriba, abajo, dif });
  if (j.rel >= 4) { j.fase = 'fin'; j.gana = true; t += ` ¡La cuarta reliquia! ${puntos(j)} puntos: ${rango(puntos(j))}.`; }
  else if (j.vid <= 0) { j.vid = 0; j.fase = 'fin'; j.gana = false; t += ' Sin Vidas: la tumba se queda contigo.'; }
  else if (j.noche >= 11) { j.fase = 'fin'; j.gana = false; t += ' Se acabaron las noches: la arena sella la tumba.'; }
  else { j.noche++; j.reg = [null, null, null, null, null, null]; j.fase = 'tira'; }
  j.msg = t;
}

const def = {
  n: 11,
  init: () => ({ noche: 1, reg: [null, null, null, null, null, null], vid: 3, esc: 0, rel: 0, dados: [], fase: 'tira', hist: [], msg: 'Primera noche.', gana: null }),
  resumen: j => (j.fase === 'fin' ? (j.gana ? `Victoria · ${puntos(j)}` : 'Sepultado') : `${j.rel}/4 reliquias · noche ${j.noche}`),
  apply(j, a) {
    if (j.fase === 'fin') return false;
    if (a.t === 'tira') { if (j.fase !== 'tira' || !Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false; j.dados = a.d; j.fase = 'escribe'; j.msg = ''; return true; }
    if (a.t === 'escribe') {
      if (j.fase !== 'escribe' || !Number.isInteger(a.k) || a.k < 0 || a.k >= j.dados.length || !Number.isInteger(a.c) || a.c < 0 || a.c > 5 || j.reg[a.c] != null || ![0, 1, -1].includes(a.aj)) return false;
      const v = j.dados[a.k] + a.aj;
      if (a.aj !== 0) { if (j.esc < 1 || v < 1 || v > 6) return false; j.esc--; }
      j.reg[a.c] = v; j.dados.splice(a.k, 1);
      if (j.reg.every(x => x != null)) resta(j); else if (!j.dados.length) j.fase = 'tira';
      return true;
    }
    return false;
  },
  render(root, j, ctx) {
    const ui = ctx.ui, puedo = !ctx.lectura && j.fase === 'escribe';
    if (ui.k == null || ui.k >= j.dados.length) ui.k = 0; if (!puedo) ui.aj = 0; ui.aj = ui.aj || 0;
    const val = puedo ? j.dados[ui.k] + ui.aj : null;
    const cas = i => h(puedo && j.reg[i] == null ? 'button' : 'div', { class: 'cifra' + (puedo && j.reg[i] == null ? ' toca' : ''), type: puedo && j.reg[i] == null ? 'button' : null, onclick: puedo && j.reg[i] == null ? () => { const act = { t: 'escribe', k: ui.k, c: i, aj: ui.aj }; ui.aj = 0; ui.k = 0; ctx.envia(act); } : null }, j.reg[i] == null ? '' : String(j.reg[i]));
    const partes = [h('div', { class: 'panel' }, h('div', { class: 'dato' }, h('small', {}, 'Noche'), h('b', {}, `${j.noche}/11`)), h('div', { class: 'dato' }, h('small', {}, 'Vidas'), h('b', {}, `${j.vid}/3`)), h('div', { class: 'dato' }, h('small', {}, 'Escarabajos'), h('b', {}, String(j.esc))), h('div', { class: 'dato', style: { gridColumn: 'span 2' } }, h('small', {}, 'Reliquias'), h('b', {}, `${j.rel}/4`))),
      h('p', { class: 'nota' }, 'Reliquias: ' + RELIQUIAS.map((r, i) => (i < j.rel ? '● ' : '○ ') + r).join(' · ')),
      h('div', { class: 'registro' }, h('div', { class: 'regfila' }, cas(0), cas(1), cas(2)), h('div', { class: 'regfila' }, h('span', { class: 'menos' }, '−'), cas(3), cas(4), cas(5))),
      h('p', { class: 'nota' }, 'Arriba menos abajo: 0 → reliquia y +1 Vida · 1–9 → reliquia · 10–99 → escarabajo · 100 o más → nada · negativo → −1 Vida (−100 o peor, −2).')];
    if (j.msg) partes.push(aviso(j.msg, j.fase === 'fin' ? 'fin' : ''));
    if (j.fase === 'fin') partes.push(ctx.otra());
    else if (!ctx.lectura) {
      if (j.fase === 'tira') partes.push(boton('Tirar 2 dados', () => ctx.envia({ t: 'tira', d: [dado(), dado()] }), 'primario'));
      else {
        partes.push(h('div', { class: 'tirada' }, ...j.dados.map((x, i) => h('button', { class: 'dadosel' + (ui.k === i ? ' sel' : ''), type: 'button', 'aria-pressed': ui.k === i ? 'true' : 'false', onclick: () => { ui.k = i; ui.aj = 0; ctx.redibuja(); } }, caraDado(x, 40))), h('b', {}, `Escribes un ${val}`)));
        if (j.esc > 0) partes.push(h('div', { class: 'fila' }, ...[-1, 0, 1].filter(a => j.dados[ui.k] + a >= 1 && j.dados[ui.k] + a <= 6).map(a => h('button', { class: 'btn mini' + (ui.aj === a ? ' primario' : ''), type: 'button', onclick: () => { ui.aj = a; ctx.redibuja(); } }, a === 0 ? 'Sin escarabajo' : `Escarabajo: ${a > 0 ? '+1' : '−1'}`))));
        partes.push(aviso('Elige un dado y toca la casilla vacía donde lo escribes.'));
      }
    }
    if (j.hist.length) partes.push(h('p', { class: 'nota' }, 'Noches: ' + j.hist.map((x, i) => `${i + 1}) ${x.arriba}−${x.abajo}=${x.dif}`).join(' · ')));
    root.replaceChildren(...partes);
  }
};
export default paralelo(def);
