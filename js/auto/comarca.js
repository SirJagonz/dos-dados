// 36 · La Comarca — un mapa que crece loseta a loseta.
import { COL, h, lamina, pieza, s } from '../util.js';
import { lateCaja, letra, marco, pulsa, tinta } from '../mano.js';
import { boton, fila, ico, lienzo, pantalla, voz } from './comun.js';
import { deMesa } from './demesa.js';
import * as M from '../reglas/comarca.js';

const CLA = { C: 'Villa', R: 'Camino', E: 'Ermita' }, DIR = ['norte', 'este', 'sur', 'oeste'], img = t => 'c/l' + String(t).padStart(2, '0');
function ancla(t, i, g) { // dónde se pone el peón dentro de la loseta girada
  const [k, l] = M.LOS[t].s[i]; let x = 50, y = 50; if (k === 'E') y = 54; else if (k === 'C') { if (l.length === 1) { x = 50 + M.D[l[0]][0] * 34; y = 50 + M.D[l[0]][1] * 34; } else if (l.length === 2 && l.join() === '0,3') { x = 28; y = 30; } else if (l.length === 3) y = 34; } else if (l.length === 1) { x = 50 + M.D[l[0]][0] * 33; y = 50 + M.D[l[0]][1] * 33; } else if ((l[1] - l[0]) % 2) { x = 50 + (M.D[l[0]][0] + M.D[l[1]][0]) * 15; y = 50 + (M.D[l[0]][1] + M.D[l[1]][1]) * 15; }
  const a = g * Math.PI / 2, dx = x - 50, dy = y - 50; return [50 + dx * Math.cos(a) - dy * Math.sin(a), 50 + dx * Math.sin(a) + dy * Math.cos(a)];
}
const mini = (t, g = 0) => { const e = s('svg', { viewBox: '0 0 100 100', width: 58, height: 58 }); e.append(lamina(img(t), 0, 0, 100, 100, g ? { transform: `rotate(${g * 90} 50 50)` } : {})); return e; };

export default deMesa({
  n: 36, motor: M, pausa: () => 1200,
  pinta(root, x) {
    const { p, v, ui, mia } = x, svg = lienzo('36', 344, 372, 'El mapa de la comarca'), sel = mia && ui.sel != null && p.ofe[ui.sel] != null ? ui.sel : null, pr = sel != null ? ui.prov : null, [a, b, c, d] = p.caj;
    const x0 = c - a + 1 >= M.ANCHO ? a : a - 1, x1 = c - a + 1 >= M.ANCHO ? c : c + 1, y0 = d - b + 1 >= M.ALTO ? b : b - 1, y1 = d - b + 1 >= M.ALTO ? d : d + 1, L = Math.min(336 / (x1 - x0 + 1), 366 / (y1 - y0 + 1), 82), ox = 172 - (x0 + x1 + 1) * L / 2, oy = 186 - (y0 + y1 + 1) * L / 2, P = (q, r) => [ox + q * L, oy + r * L];
    const loseta = (t, g, q, r) => { const [X, Y] = P(q, r); svg.append(lamina(img(t), X, Y, L, L, g ? { transform: `rotate(${g * 90} ${X + L / 2} ${Y + L / 2})` } : {})); }, peon = (t, g, q, r, quien, i) => { const [X, Y] = P(q, r), [m, n] = ancla(t, i, g); svg.append(pieza('aldeano' + quien, X + m * L / 100, Y + n * L / 100, L * .42)); };
    for (const k of Object.keys(p.map)) { const [q, r] = k.split(',').map(Number); loseta(p.map[k].t, p.map[k].g, q, r); } for (const k of Object.keys(p.map)) { const o = p.map[k], [q, r] = k.split(',').map(Number); if (o.p) peon(o.t, o.g, q, r, o.p[0], o.p[1]); }
    const u = p.ev; if (u && !pr) { const [X, Y] = P(u.x, u.y); svg.append(tinta(marco(X, Y, L, L), 2.8, COL[u.s])); u.cob.forEach(q => { const [m, n] = q.segs[Math.floor(q.segs.length / 2)], [A, B] = P(m, n); svg.append(letra(A + L / 2, B + L / 2 + 7, '+' + q.pts, 24, { titulo: true, halo: '#fffdf6', color: q.q.length === 1 ? COL[q.q[0]] : '#1e1a18' })); }); }
    let ab;
    if (sel != null) { const t = p.ofe[sel]; for (const [q, r, gs] of M.huecos(p, t)) { if (pr && pr.x === q && pr.y === r) continue; const [X, Y] = P(q, r); svg.append(lateCaja(X + 2, Y + 2, L - 4, L - 4, COL[v]), pulsa(X, Y, L, L, () => { ui.prov = { x: q, y: r, gs, k: 0, p: null }; x.redibuja(); })); } }
    const tor = p.ofe.map((t, i) => { const e = h('button', { class: 'losa' + (sel === i ? ' elegido' : ''), type: 'button', 'aria-label': 'Loseta ' + (i + 1), onclick: () => { if (!mia) return; ui.sel = i; ui.prov = null; x.redibuja(); } }, mini(t, sel === i && pr ? pr.gs[pr.k] : 0)); if (!mia || !M.huecos(p, t).length) e.disabled = true; return e; });
    if (p.gana != null) ab = x.final(`${p.pts[v]} a ${p.pts[1 - v]}. Al recoger lo que quedaba: ${p.fin.join(' y ')}.`);
    else if (!mia) ab = [h('div', { class: 'losas' }, tor, x.espera())];
    else if (!pr) { const r = u && u.cob.length ? u.cob.map(q => `${CLA[q.k]} terminad${q.k === 'R' ? 'o' : 'a'}: ${q.pts}`).join('. ') + '.' : ''; ab = [h('div', { class: 'losas' }, tor, voz(r, sel == null ? 'Elige una de las dos losetas.' : 'Toca dónde va.'))]; }
    else {
      const t = p.ofe[sel], g = pr.gs[pr.k], q = JSON.parse(JSON.stringify(p)); M.pon(q, { i: sel, g, x: pr.x, y: pr.y }); const li = p.pe[v] ? M.libres(q, pr.x, pr.y) : []; if (pr.p != null && !li.includes(pr.p)) pr.p = null; loseta(t, g, pr.x, pr.y); if (pr.p != null) peon(t, g, pr.x, pr.y, v, pr.p); const [X, Y] = P(pr.x, pr.y); svg.append(tinta(marco(X, Y, L, L), 3.2, COL[v])); const gira = () => { pr.k = (pr.k + 1) % pr.gs.length; x.redibuja(); }; if (pr.gs.length > 1) svg.append(pulsa(X, Y, L, L, gira));
      const seg = M.LOS[t].s, rot = i => { const [k, l] = seg[i]; return CLA[k] + (seg.filter(z => z[0] === k).length > 1 ? ' ' + DIR[(l[0] + g) % 4] : ''); };
      ab = [h('div', { class: 'losas' }, tor, voz('', !p.pe[v] ? 'No te quedan peones: coloca la loseta.' : li.length ? (pr.p == null ? '¿Dejas un peón en…?' : 'Peón en: ' + rot(pr.p).toLowerCase() + '.') : 'Aquí no puedes dejar peón.')), li.length ? fila(li.map(i => boton(rot(i), () => { pr.p = pr.p === i ? null : i; x.redibuja(); }, 'mini' + (pr.p === i ? ' elegido' : '')))) : null, fila(pr.gs.length > 1 ? boton('Girar', gira) : null, boton(pr.p != null ? 'Colocar con peón' : 'Colocar', () => x.envia({ t: 'pon', i: sel, g, x: pr.x, y: pr.y, ...(pr.p != null ? { p: pr.p } : {}) }), 'primario'))];
    }
    pantalla(root, { cab: x.cab([0, 1].map(i => [`${p.pts[i]} p`, h('span', { class: 'junto' }, ico('aldeano' + i, 22)), '×' + p.pe[i]]), { centro: String(p.mazo.length + p.ofe.length) }), tablero: svg, cartel: x.cartel, alto: 158, abajo: ab });
  }
});
