// 11 · La Cámara de Thot — seis cifras, una resta y once noches.
import { COL, caraDado, dado, h, ico, pieza } from '../util.js';
import { lateCaja, letra, pulsa } from '../mano.js';
import { boton, fila, lienzo, pantalla, tira, tirar, voz } from './comun.js';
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
  resumen: j => (j.fase === 'fin' ? (j.gana ? `Victoria · ${puntos(j)}` : 'Sepultado') : `${j.rel}/4 · noche ${j.noche}`),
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
    const ui = ctx.ui, puedo = !ctx.lectura && j.fase === 'escribe', REL = ['ojo', 'anj', 'escarabajo', 'loto'];
    if (ui.k == null || ui.k >= j.dados.length) ui.k = 0; if (!puedo) ui.aj = 0; ui.aj = ui.aj || 0;
    const val = puedo ? j.dados[ui.k] + ui.aj : null, svg = lienzo('11', 344, 330, 'Papiro con la resta de seis cifras');
    REL.forEach((r, i) => svg.append(pieza(r, 140.5 + i * 50, 47, 41, i < j.rel ? {} : { opacity: .16 })));
    const u = j.hist[j.hist.length - 1]; if (u) svg.append(letra(228, 103, `${u.arriba} − ${u.abajo} = ${u.dif}`, 18, { titulo: true, color: '#8d3240' }));
    for (let i = 0; i < 6; i++) { const x = 134 + (i % 3) * 63, y = 126 + Math.floor(i / 3) * 74;
      if (j.reg[i] != null) svg.append(letra(x + 28.5, y + 50, j.reg[i], 54, { titulo: true }));
      else if (puedo) svg.append(lateCaja(x + 2, y + 2, 53, 60, COL[0]), pulsa(x - 3, y - 5, 63, 74, () => { const act = { t: 'escribe', k: ui.k, c: i, aj: ui.aj }; ui.aj = 0; ui.k = 0; ctx.envia(act); })); }
    const datos = tira([['corazon', `${j.vid}/3`, 'Vidas', { alerta: j.vid === 1 }], ['escarabajo', j.esc, 'Escarabajos'], ['luna', `${j.noche}/11`, 'Noche'], ['ojo', `${j.rel}/4`, 'Reliquias']]), abajo = [];
    if (ctx.pie) abajo.push(ctx.pie);
    else if (j.fase === 'fin') abajo.push(voz(j.msg, '', 'fin'), ctx.otra());
    else if (j.fase === 'tira') abajo.push(voz(j.msg || 'Deja la resta entre 0 y 9 para ganar una reliquia.'), tirar(2, () => ctx.envia({ t: 'tira', d: [dado(), dado()] })));
    else {
      const aj = [-1, 1].filter(a => j.esc > 0 && j.dados[ui.k] + a >= 1 && j.dados[ui.k] + a <= 6);
      abajo.push(h('div', { class: 'habla' }, h('span', { class: 'dados' }, j.dados.map((x, i) => h('button', { class: 'dadosel' + (ui.k === i ? ' sel' : ''), type: 'button', 'aria-pressed': ui.k === i ? 'true' : 'false', onclick: () => { ui.k = i; ui.aj = 0; ctx.redibuja(); } }, caraDado(x, 42)))), voz('', `Escribes un ${val}: toca una losa vacía.` + (j.dados.length > 1 ? ' Puedes cambiar de dado.' : ''))),
        aj.length ? fila(aj.map(a => boton([ico('escarabajo', 26), `${a > 0 ? '+1' : '−1'}: un ${j.dados[ui.k] + a}`], () => { ui.aj = ui.aj === a ? 0 : a; ctx.redibuja(); }, 'mini' + (ui.aj === a ? ' elegido' : '')))) : null);
    }
    pantalla(root, { datos, tablero: svg, abajo, alto: 104, cartel: j.fase === 'fin' ? (j.gana ? '¡Cuatro reliquias!' : 'La tumba se cierra') : null });
  }
};
export default paralelo(def);
