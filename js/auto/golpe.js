// 07 · El Golpe — Shut the Box con tres cámaras y tres herramientas.
import { COL, dado, h, ico, pieza, s } from '../util.js';
import { aro, lateAro, letra, pulsaAro, tinta } from '../mano.js';
import { boton, fila, habla, lienzo, pantalla, tira, tirar, voz } from './comun.js';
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
  resumen: j => (j.fase === 'fin' ? `Total ${total(j)}` : `cámara ${j.cam + 1} · ${total(j)}`),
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
    const ui = ctx.ui, cl = j.cam + ':' + j.tot + ':' + cerrados(j).length; if (ui.clave !== cl) { ui.clave = cl; ui.sel = []; ui.tal = false; }
    const elige = j.fase === 'elige' && !ctx.lectura, suma = ui.sel.reduce((a, b) => a + b, 0), svg = lienzo('07', 344, 344, 'Puerta de la caja: nueve cerrojos');
    for (let n = 1; n <= 9; n++) {
      const a = ((n - 1) * 40 - 90) * Math.PI / 180, x = 172 + 108 * Math.cos(a), y = 172 + 108 * Math.sin(a), sel = ui.sel.includes(n);
      if (j.ab[n]) { svg.append(pieza('cerrojo_ab', x, y, 54)); continue; }
      if (sel) svg.append(s('circle', { cx: x, cy: y, r: 21, fill: COL[0], 'fill-opacity': .5 }), tinta(aro(x, y, 24), 3.4, COL[0]));
      svg.append(letra(x, y + 10, n, 30, { titulo: true })); if (elige && ui.tal) svg.append(lateAro(x, y, 24, '#e2803a'));
      if (elige) svg.append(pulsaAro(x, y, 31, () => { if (ui.tal) { ctx.envia({ t: 'taladro', c: n }); return; } const i = ui.sel.indexOf(n); if (i >= 0) ui.sel.splice(i, 1); else ui.sel.push(n); ctx.redibuja(); }));
    }
    if (j.tot != null) svg.append(letra(172, 186, j.tot, 40, { titulo: true, halo: '#fffdf6' }));
    const datos = tira([...[0, 1, 2].map(i => ['candado', j.pts[i] == null ? (i === j.cam ? 'abierta' : '—') : j.pts[i], `${i + 1}.ª cámara`, { apagado: i > j.cam }]), ['moneda', total(j), 'Total']]); datos.querySelectorAll('b').forEach(b => { if (b.textContent === 'abierta') b.textContent = '…'; });
    const abajo = [], util = (k, ic, tx, f, on) => (j.herr[k] ? boton([ico(ic, 26), tx], f, 'mini' + (on ? ' elegido' : '')) : null);
    if (ctx.pie) abajo.push(ctx.pie);
    else if (j.fase === 'fin') abajo.push(voz(j.msg, '', 'fin'), ctx.otra());
    else if (j.fase === 'tira') { const uno = j.ab[7] && j.ab[8] && j.ab[9]; abajo.push(voz(j.msg), fila(tirar(2, () => ctx.envia({ t: 'tira', d: [dado(), dado()] })), uno ? tirar(1, () => ctx.envia({ t: 'tira', d: [dado()] })) : null)); }
    else if (elige) {
      const sirve = hayCombinacion(cerrados(j), j.tot), ok = suma === j.tot && !ui.tal;
      abajo.push(habla(j.d, j.msg, ui.tal ? 'Taladro: toca el cerrojo que revientas.' : sirve ? `Toca cerrojos que sumen ${j.tot}. Llevas ${suma}.` : 'No hay combinación: usa un útil o salta la alarma.'),
        fila(util('ganzua', 'ganzua', 'Repetir', () => ctx.envia({ t: 'ganzua', d: j.d.map(dado) })), util('soplon', 'soplon', '+1', () => ctx.envia({ t: 'soplon', s: 1 })), j.tot > 1 ? util('soplon', 'soplon', '−1', () => ctx.envia({ t: 'soplon', s: -1 })) : null, util('taladro', 'taladro', ui.tal ? 'No' : 'Uno', () => { ui.tal = !ui.tal; ui.sel = []; ctx.redibuja(); }, ui.tal)),
        sirve ? h('button', { class: 'btn primario', type: 'button', disabled: !ok, onclick: () => { const c = ui.sel; ui.sel = []; ctx.envia({ t: 'usa', c }); } }, ok ? `Abrir ${ui.sel.join(' + ')}` : 'Abrir') : boton('Salta la alarma', () => ctx.envia({ t: 'alarma' }), 'primario'));
    }
    pantalla(root, { datos, tablero: svg, abajo, alto: 142, cartel: j.fase === 'fin' ? `Total ${total(j)}` : null });
  }
};
export default paralelo(def);
