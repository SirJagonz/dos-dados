// 07 · El Golpe — Shut the Box con tres cámaras y tres herramientas.
import { h, dado, caraDado } from '../util.js';
import { aviso, boton } from './comun.js';
import { paralelo } from './marcos.js';

const d6 = x => Number.isInteger(x) && x >= 1 && x <= 6;
export function hayCombinacion(cerr, total) { // cerr: números cerrados
  const f = (i, r) => r === 0 || (i < cerr.length && r > 0 && (f(i + 1, r - cerr[i]) || f(i + 1, r)));
  return total > 0 && f(0, total);
}
const cerrados = j => [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => !j.ab[n]);
const total = j => j.pts.reduce((a, b) => a + (b ?? 0), 0);
const rango = p => (p <= 15 ? 'Leyenda del hampa' : p <= 25 ? 'Profesional' : p <= 35 ? 'Ratero' : 'Aficionado');
function cierra(j, pts, txt) {
  j.pts[j.cam] = pts; j.msg = txt; j.cam++; j.ab = {}; j.d = null; j.tot = null;
  if (j.cam >= 3) { j.fase = 'fin'; j.msg += ` Total: ${total(j)}. ${rango(total(j))}.`; } else j.fase = 'tira';
}
const trasAbrir = j => { if (!cerrados(j).length) cierra(j, -5, 'Cámara abierta entera: −5.'); else { j.fase = 'tira'; j.d = null; j.tot = null; } };

const def = {
  n: 7,
  init: () => ({ cam: 0, ab: {}, pts: [null, null, null], d: null, tot: null, herr: { ganzua: true, soplon: true, taladro: true }, fase: 'tira', msg: 'Primera cámara.' }),
  resumen: j => (j.fase === 'fin' ? `Total ${total(j)}` : `Cámara ${j.cam + 1}/3 · lleva ${total(j)}`),
  apply(j, a) {
    if (j.fase === 'fin') return false;
    const unDado = j.ab[7] && j.ab[8] && j.ab[9];
    const tirada = d => Array.isArray(d) && d.every(d6) && (d.length === 2 || (d.length === 1 && unDado));
    if (a.t === 'tira') { if (j.fase !== 'tira' || !tirada(a.d)) return false; j.d = a.d; j.tot = a.d.reduce((x, y) => x + y, 0); j.fase = 'elige'; j.msg = ''; return true; }
    if (j.fase !== 'elige') return false;
    if (a.t === 'usa') {
      if (!Array.isArray(a.c) || !a.c.length || new Set(a.c).size !== a.c.length || !a.c.every(n => Number.isInteger(n) && n >= 1 && n <= 9 && !j.ab[n]) || a.c.reduce((x, y) => x + y, 0) !== j.tot) return false;
      for (const n of a.c) j.ab[n] = true; j.msg = `Abres ${a.c.join(' + ')}.`; trasAbrir(j); return true;
    }
    if (a.t === 'alarma') { if (hayCombinacion(cerrados(j), j.tot)) return false; const s = cerrados(j).reduce((x, y) => x + y, 0); cierra(j, s, `Salta la alarma: quedan ${s} puntos sin abrir.`); return true; }
    if (a.t === 'ganzua') { if (!j.herr.ganzua || !tirada(a.d) || a.d.length !== j.d.length) return false; j.herr.ganzua = false; j.d = a.d; j.tot = a.d.reduce((x, y) => x + y, 0); j.msg = 'Ganzúa: repites la tirada.'; return true; }
    if (a.t === 'soplon') { if (!j.herr.soplon || (a.s !== 1 && a.s !== -1) || j.tot + a.s < 1) return false; j.herr.soplon = false; j.tot += a.s; j.msg = `Soplón: el total pasa a ${j.tot}.`; return true; }
    if (a.t === 'taladro') { if (!j.herr.taladro || !Number.isInteger(a.c) || a.c < 1 || a.c > 9 || j.ab[a.c]) return false; j.herr.taladro = false; j.ab[a.c] = true; j.msg = `Taladro: abres el ${a.c} sin usar la tirada.`; trasAbrir(j); return true; }
    return false;
  },
  render(root, j, ctx) {
    const ui = ctx.ui; if (ui.clave !== j.cam + ':' + j.tot + ':' + cerrados(j).length) { ui.clave = j.cam + ':' + j.tot + ':' + cerrados(j).length; ui.sel = []; ui.tal = false; }
    const elige = j.fase === 'elige' && !ctx.lectura, suma = ui.sel.reduce((a, b) => a + b, 0);
    const partes = [h('div', { class: 'panel' }, ...[0, 1, 2].map(i => h('div', { class: 'dato' }, h('small', {}, `${i + 1}.ª cámara`), h('b', {}, j.pts[i] == null ? (i === j.cam ? '…' : '—') : String(j.pts[i])))),
      h('div', { class: 'dato' }, h('small', {}, 'Total'), h('b', {}, String(total(j)))), h('div', { class: 'dato' }, h('small', {}, 'Útiles'), h('b', {}, (j.herr.ganzua ? 'G' : '') + (j.herr.soplon ? 'S' : '') + (j.herr.taladro ? 'T' : '') || '—')))];
    if (j.fase !== 'fin') partes.push(h('div', { class: 'cerrojos' }, [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => h('button', { class: 'cerrojo' + (j.ab[n] ? ' abierto' : '') + (ui.sel.includes(n) ? ' sel' : ''), type: 'button', disabled: j.ab[n] || !elige,
      onclick: () => { if (ui.tal) { ctx.envia({ t: 'taladro', c: n }); return; } const i = ui.sel.indexOf(n); if (i >= 0) ui.sel.splice(i, 1); else ui.sel.push(n); ctx.redibuja(); } }, String(n)))));
    if (j.d) partes.push(h('div', { class: 'tirada' }, ...j.d.map(x => caraDado(x, 40)), h('b', {}, `Total: ${j.tot}`), elige ? h('small', {}, ui.tal ? 'Taladro: toca el cerrojo que quieres abrir.' : `Elegido: ${suma}`) : null));
    if (j.msg) partes.push(aviso(j.msg, j.fase === 'fin' ? 'fin' : ''));
    if (j.fase === 'fin') partes.push(ctx.otra());
    else if (!ctx.lectura) {
      if (j.fase === 'tira') {
        const uno = j.ab[7] && j.ab[8] && j.ab[9];
        partes.push(h('div', { class: 'fila' }, boton('Tirar 2 dados', () => ctx.envia({ t: 'tira', d: [dado(), dado()] }), 'primario'), uno ? boton('Tirar 1 dado', () => ctx.envia({ t: 'tira', d: [dado()] })) : null));
      } else {
        const sirve = hayCombinacion(cerrados(j), j.tot);
        partes.push(h('div', { class: 'fila' }, suma === j.tot && !ui.tal ? boton('Abrir', () => { const c = ui.sel; ui.sel = []; ctx.envia({ t: 'usa', c }); }, 'primario') : null,
          !sirve ? boton('Salta la alarma', () => ctx.envia({ t: 'alarma' }), 'primario') : null,
          j.herr.ganzua ? boton('Ganzúa: repetir', () => ctx.envia({ t: 'ganzua', d: j.d.map(dado) })) : null,
          j.herr.soplon ? boton('Soplón +1', () => ctx.envia({ t: 'soplon', s: 1 })) : null, j.herr.soplon && j.tot > 1 ? boton('Soplón −1', () => ctx.envia({ t: 'soplon', s: -1 })) : null,
          j.herr.taladro ? boton(ui.tal ? 'Cancelar taladro' : 'Taladro', () => { ui.tal = !ui.tal; ui.sel = []; ctx.redibuja(); }) : null));
        if (!sirve) partes.push(aviso('Esta tirada no te sirve: usa una herramienta o acepta la alarma.'));
      }
    }
    root.replaceChildren(...partes);
  }
};
export default paralelo(def);
