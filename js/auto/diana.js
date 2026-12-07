// 31 · La Diana — dardos de dedo: miras, la diana se tapa y tiras a ciegas.
import { h, s, COL } from '../util.js';
import { marcador, aviso, boton } from './comun.js';

const ORD = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5], RN = 292, RD2 = 246, RD1 = 216, RT2 = 152, RT1 = 122, RB2 = 44, RB1 = 19;
export function tiro(x, y) { // coordenadas con el centro en 0,0 -> { p, txt, n }
  const r = Math.hypot(x, y);
  if (r <= RB1) return { p: 50, txt: 'centro: 50', n: 0, doble: true };
  if (r <= RB2) return { p: 25, txt: 'corona: 25', n: 0 };
  if (r > RD2) return { p: 0, txt: 'fuera: 0', n: 0 };
  const a = (Math.atan2(x, -y) * 180 / Math.PI + 369) % 360, n = ORD[Math.floor(a / 18)];
  if (r > RD1) return { p: 2 * n, txt: `doble ${n}: ${2 * n}`, n, doble: true };
  if (r > RT1 && r <= RT2) return { p: 3 * n, txt: `triple ${n}: ${3 * n}`, n };
  return { p: n, txt: String(n), n };
}
const nueva = () => ({ modo: null, rest: [101, 101], turno: 0, ini: 101, dardos: [], fin: false, gana: null, piloto: 0, obj: 1, tiros: 0, msg: '' });
const pt = (r, a) => { const t = (a - 90) * Math.PI / 180; return `${(r * Math.cos(t)).toFixed(1)} ${(r * Math.sin(t)).toFixed(1)}`; };
const cuna = (r1, r2, a1, a2, fill) => s('path', { d: `M${pt(r1, a1)}A${r1} ${r1} 0 0 1 ${pt(r1, a2)}L${pt(r2, a2)}A${r2} ${r2} 0 0 0 ${pt(r2, a1)}z`, fill, stroke: '#111', 'stroke-width': 1 });

export default {
  n: 31,
  init: nueva,
  apply(st, a, seat) {
    if (seat !== 0 && seat !== 1) return false;
    if (a.t === 'otra') { if (!st.fin) return false; Object.assign(st, nueva()); return true; }
    if (a.t === 'modo') { if (st.modo || (a.m !== '101' && a.m !== 'reloj')) return false; st.modo = a.m; st.piloto = seat; if (a.m === 'reloj') st.turno = seat; return true; }
    if (!st.modo || st.fin || seat !== st.turno || a.t !== 'tiro' || typeof a.x !== 'number' || typeof a.y !== 'number' || !isFinite(a.x) || !isFinite(a.y)) return false;
    const x = Math.max(-320, Math.min(320, a.x)), y = Math.max(-320, Math.min(320, a.y)), r = tiro(x, y);
    if (st.modo === 'reloj') {
      st.tiros++; st.dardos = [{ x, y }];
      if (r.n === st.obj) { st.obj++; st.msg = `¡${r.n}! ` + (st.obj > 10 ? `Vuelta completa en ${st.tiros} tiros.` : `Ahora el ${st.obj}.`); if (st.obj > 10) { st.fin = true; st.gana = seat; } } else st.msg = `Sale ${r.txt}. Buscabas el ${st.obj}.`;
      return true;
    }
    if (!st.dardos.length || st.dardos.length >= 3 || st.cerrado) { st.dardos = []; st.ini = st.rest[seat]; st.cerrado = false; }
    st.dardos.push({ x, y, s: seat }); const queda = st.rest[seat] - r.p;
    if (queda === 0) { st.rest[seat] = 0; st.fin = true; st.gana = seat; st.msg = `${r.txt}. ¡Justo a cero!`; return true; }
    if (queda < 0) { st.rest[seat] = st.ini; st.msg = `${r.txt}. Te pasas: el turno no cuenta.`; st.cerrado = true; st.turno = 1 - seat; return true; }
    st.rest[seat] = queda; st.msg = `${r.txt}. Quedan ${queda}.`;
    if (st.dardos.length >= 3) { st.cerrado = true; st.turno = 1 - seat; }
    return true;
  },
  render(root, st, api) {
    const ui = api.ui, yo = api.asiento ?? 0;
    if (!st.modo) { root.replaceChildren(aviso('¿A qué jugáis?'), h('div', { class: 'fila' }, boton('101 por turnos', () => api.envia({ t: 'modo', m: '101' }, yo), 'primario'), boton('La vuelta al reloj, a solas', () => api.envia({ t: 'modo', m: 'reloj' }, yo)))); return; }
    const t = st.turno, puedo = !st.fin && api.puedo(t), ciego = puedo && ui.ciego;
    const svg = s('svg', { viewBox: '-295 -295 590 590', class: 'tablero cuadrado', role: 'img', 'aria-label': ciego ? 'Diana tapada' : 'Diana de veinte sectores' });
    if (ciego) svg.append(s('circle', { cx: 0, cy: 0, r: RN, fill: '#2a2a2a' }), s('text', { x: 0, y: 12, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 700, fill: '#fff' }, 'TOCA A CIEGAS'));
    else {
      svg.append(s('circle', { cx: 0, cy: 0, r: RN, fill: '#111' }));
      ORD.forEach((n, i) => { const a1 = i * 18 - 9, a2 = i * 18 + 9, osc = i % 2 === 0, [nx, ny] = pt(269, i * 18).split(' ').map(Number);
        svg.append(cuna(RB2, RT1, a1, a2, osc ? '#111' : '#fff'), cuna(RT1, RT2, a1, a2, osc ? '#fff' : '#bbb'), cuna(RT2, RD1, a1, a2, osc ? '#111' : '#fff'), cuna(RD1, RD2, a1, a2, osc ? '#fff' : '#bbb'),
          s('text', { x: nx, y: ny + 9, 'text-anchor': 'middle', 'font-size': 25, 'font-weight': 700, fill: '#fff' }, String(n))); });
      svg.append(s('circle', { cx: 0, cy: 0, r: RB2, fill: '#bbb', stroke: '#111', 'stroke-width': 1.5 }), s('circle', { cx: 0, cy: 0, r: RB1, fill: '#111', stroke: '#fff', 'stroke-width': 2.5 }));
      for (const d of st.dardos) svg.append(s('circle', { cx: d.x, cy: d.y, r: 11, fill: COL[d.s ?? st.piloto], stroke: '#fff', 'stroke-width': 3 }));
    }
    if (ciego) svg.addEventListener('pointerdown', e => {
      const r = svg.getBoundingClientRect(); ui.ciego = false;
      api.envia({ t: 'tiro', x: Math.round((e.clientX - r.left) / r.width * 590 - 295), y: Math.round((e.clientY - r.top) / r.height * 590 - 295) }, t);
    }, { once: true });
    const n = i => api.nombre(i) + (api.asiento === i ? ' (tú)' : '');
    const partes = [st.modo === '101' ? marcador(api, st.rest.map(v => `quedan ${v}`)) : h('div', { class: 'panel' }, h('div', { class: 'dato', style: { gridColumn: 'span 2' } }, h('small', {}, 'Busca el'), h('b', {}, st.obj > 10 ? '✓' : String(st.obj))), h('div', { class: 'dato', style: { gridColumn: 'span 3' } }, h('small', {}, 'Tiros gastados'), h('b', {}, String(st.tiros)))), svg];
    if (st.msg) partes.push(aviso(st.msg));
    if (st.fin) partes.push(aviso(st.modo === '101' ? `${n(st.gana)} cierra a cero.` : `Vuelta al reloj en ${st.tiros} tiros.`, 'fin'), boton('Otra partida', () => api.envia({ t: 'otra' }, yo), 'primario'));
    else if (!puedo) partes.push(aviso(`Tira ${n(t)}.`));
    else if (ui.mira) partes.push(aviso('Mira bien adónde apuntas… la diana se tapa enseguida.', 'alerta'));
    else if (ciego) partes.push(aviso('Tócate la nariz con el índice y bájalo a la pantalla de un solo gesto.'));
    else partes.push(boton(st.modo === '101' ? `Apuntar (tiro ${(st.cerrado || st.dardos.length >= 3 ? 0 : st.dardos.length) + 1} de 3): ver la diana 3 segundos` : 'Apuntar: ver la diana 3 segundos', () => { ui.mira = true; api.redibuja(); setTimeout(() => { ui.mira = false; ui.ciego = true; api.redibuja(); }, 3000); }, 'primario'),
      h('p', { class: 'nota' }, 'Anillo exterior: doble · anillo interior: triple · corona: 25 · centro: 50. En el 101 hay que llegar justo a cero; si te pasas, el turno no cuenta.'));
    root.replaceChildren(...partes.filter(Boolean));
  }
};
