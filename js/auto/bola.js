// 12 · Bola Extra — pinball de tres bolas basado en Super-Skill Pinball.
import { COL, dado, pieza, s } from '../util.js';
import { lateAro, letra, pulsaAro, tinta } from '../mano.js';
import { boton, fila, habla, lienzo, pantalla, tira, tirar, voz } from './comun.js';
import { paralelo } from './marcos.js';

const d6 = x => Number.isInteger(x) && x >= 1 && x <= 6;
const LETRA = ['A', 'B', 'C'];
// Destinos posibles para un número v desde la zona actual -> lista de { z, k, nombre }
export function destinos(j, v) {
  const out = [], bump = Math.floor((v - 1) / 2), ramp = v <= 3 ? 0 : 1;
  const aBumper = () => { if (j.bump[bump].filter(x => x === v).length < 4 && !(j.zona === 'bumper' && (j.bi === bump || j.reb))) out.push({ z: 'bumper', k: bump, nombre: `Bumper ${bump * 2 + 1}–${bump * 2 + 2}` }); };
  const aDianas = () => { for (let k = 0; k < 3; k++) if (!j.dian[k][v - 1]) out.push({ z: 'diana', k, nombre: `Diana ${LETRA[k]}` }); };
  const aFlipper = () => { if (!j.flip[j.bola - 1][v - 1]) out.push({ z: 'flipper', k: j.bola - 1, nombre: 'Flipper' }); };
  if (j.zona === 'arriba' || j.zona === 'rampa') { aBumper(); aDianas(); aFlipper(); }
  else if (j.zona === 'bumper') { aBumper(); aDianas(); aFlipper(); }
  else if (j.zona === 'diana') aFlipper();
  else if (j.zona === 'flipper') { if (!j.ramp[ramp][v - 1 - ramp * 3]) out.push({ z: 'rampa', k: ramp, nombre: `Rampa ${LETRA[ramp]}` }); aBumper(); aDianas(); }
  return out;
}
export function puntos(j) {
  const rc = j.ramp.flat().filter(Boolean).length, rf = j.ramp.filter(r => r.every(Boolean)).length, bc = j.bump.reduce((a, b) => a + b.length, 0), bf = j.bump.filter(b => b.length === 8).length;
  const dc = j.dian.flat().filter(Boolean).length, df = j.dian.filter(r => r.every(Boolean)).length;
  return rc * 5 + rf * 10 + bc * 2 + bf * 5 + dc * 3 + df * 10;
}
const rango = p => (p >= 185 ? '¡Récord del bar!' : p >= 165 ? 'Mago del pinball' : p >= 140 ? 'Habitual' : 'Novato');
function pierde(j) {
  j.bola++; j.zona = 'arriba'; j.bi = null; j.reb = false; j.emp = true; j.d = null;
  if (j.bola > 3) { j.bola = 3; j.fase = 'fin'; j.msg = `Tercera bola por el desagüe. ${puntos(j)} puntos: ${rango(puntos(j))}.`; } else j.msg = `Bola perdida. Sale la ${j.bola}.ª.`;
}

const def = {
  n: 12,
  init: () => ({ bola: 1, zona: 'arriba', bi: null, reb: false, emp: true, ramp: [[false, false, false], [false, false, false]], bump: [[], [], []], dian: [0, 1, 2].map(() => Array(6).fill(false)), flip: [0, 1, 2].map(() => Array(6).fill(false)), d: null, fase: 'juega', msg: 'Primera bola.' }),
  resumen: j => `${puntos(j)} · bola ${j.bola}/3` + (j.fase === 'fin' ? ' · fin' : ''),
  apply(j, a) {
    if (j.fase === 'fin') return false;
    if (a.t === 'tira') { if (j.d || !Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false; j.d = a.d; j.msg = ''; return true; }
    if (!j.d) return false;
    if (a.t === 'pierde') { if (j.d.some(v => destinos(j, v).length)) return false; pierde(j); return true; }
    if (a.t === 'usa') {
      if ((a.i !== 0 && a.i !== 1) || ![0, 1, -1].includes(a.aj)) return false;
      const v = j.d[a.i] + a.aj; if (!d6(v) || (a.aj !== 0 && !j.emp)) return false;
      const dst = destinos(j, v).find(x => x.z === a.z && x.k === a.k); if (!dst) return false;
      if (a.aj !== 0) j.emp = false;
      if (dst.z === 'bumper') { j.reb = j.zona === 'bumper'; j.bump[dst.k].push(v); j.bi = dst.k; }
      else { j.reb = false; j.bi = null; if (dst.z === 'diana') j.dian[dst.k][v - 1] = true; else if (dst.z === 'flipper') j.flip[dst.k][v - 1] = true; else j.ramp[dst.k][v - 1 - dst.k * 3] = true; }
      j.zona = dst.z; j.d = null; j.msg = `${v}: ${dst.nombre}.`; return true;
    }
    return false;
  },
  render(root, j, ctx) {
    const ui = ctx.ui, svg = lienzo('12', 344, 372, 'Mesa de pinball'), BU = [[66, 146], [172, 118], [278, 146]], puedo = !ctx.lectura && j.fase !== 'fin' && j.d;
    if (!puedo || !j.emp) ui.aj = 0; ui.aj = ui.aj || 0;
    const ops = puedo ? [0, 1].flatMap(i => { const v = j.d[i] + ui.aj; return d6(v) && !(i === 1 && j.d[0] === j.d[1]) ? destinos(j, v).map(x => ({ ...x, i, v })) : []; }) : [];
    const lib = [0, 1, 2].map(() => ({})); // huecos de bumper aún libres por valor
    const hueco = (x, y, r, v, on, z, k) => {
      if (on) svg.append(s('circle', { cx: x, cy: y, r: r - .5, fill: '#1e1a18' }), tinta(`M${x - 4} ${y - 4}l8 8M${x + 4} ${y - 4}l-8 8`, 1.8, '#f2c84b'));
      else svg.append(letra(x, y + 5, v, r > 10 ? 15 : 13.5, { titulo: true }));
      const o = !on && ops.find(q => q.z === z && q.k === k && q.v === v && !(z === 'bumper' && lib[k][v])); if (!o) return; if (z === 'bumper') lib[k][v] = 1;
      svg.append(lateAro(x, y, r + 1.5, COL[0], 3.2), pulsaAro(x, y, r + 7, () => { const act = { t: 'usa', i: o.i, aj: ui.aj, z: o.z, k: o.k }; ui.aj = 0; ctx.envia(act); }));
    };
    for (const a of [0, 1]) { svg.append(letra(a ? 318 : 26, 65, LETRA[a], 17, { titulo: true, color: '#3f6f56' })); for (let i = 0; i < 3; i++) hueco((a ? 230 : 54) + i * 30, 60, 11, a * 3 + i + 1, j.ramp[a][i], 'rampa', a); }
    BU.forEach(([x, y], b) => { for (let q = 0; q < 8; q++) { const a = (q * 45 - 67.5) * Math.PI / 180, v = b * 2 + 1 + (q % 2); hueco(x + 30 * Math.cos(a), y + 30 * Math.sin(a), 9.6, v, j.bump[b].filter(w => w === v).length > Math.floor(q / 2), 'bumper', b); } svg.append(letra(x, y + 5, `${b * 2 + 1}·${b * 2 + 2}`, 13, { titulo: true })); });
    for (let f = 0; f < 3; f++) { svg.append(letra(48, 223 + f * 28, LETRA[f], 16, { titulo: true })); for (let v = 1; v <= 6; v++) hueco(72 + (v - 1) * 42, 218 + f * 28, 11, v, j.dian[f][v - 1], 'diana', f); }
    for (let v = 1; v <= 6; v++) hueco(88 + (v - 1) * 33.6, 310, 11, v, j.flip[j.bola - 1][v - 1], 'flipper', j.bola - 1);
    const [bx, by] = { arriba: [172, 26], rampa: [172, 62], bumper: j.bi != null ? BU[j.bi] : [172, 90], diana: [322, 246], flipper: [172, 346] }[j.zona]; svg.append(pieza('bola', bx, by, 26));
    const datos = tira([['bola', `${j.bola}/3`, 'Bola'], ['estrellita', puntos(j), 'Puntos'], ['flipper', j.emp ? 'sí' : 'gastado', 'Empujón', { apagado: !j.emp }]]), abajo = [];
    if (ctx.pie) abajo.push(ctx.pie);
    else if (j.fase === 'fin') abajo.push(voz(j.msg, '', 'fin'), ctx.otra());
    else {
      const donde = { arriba: 'La bola entra por arriba.', rampa: 'Sale de la rampa.', bumper: j.reb ? 'Ya ha rebotado: tiene que bajar.' : 'En un bumper: rebota a otro o baja.', diana: 'De las dianas solo baja al flipper.', flipper: 'En el flipper: puede subir.' }[j.zona];
      if (!j.d) abajo.push(voz(j.msg, donde), tirar(2, () => ctx.envia({ t: 'tira', d: [dado(), dado()] })));
      else {
        const nada = !j.d.some(v => destinos(j, v).length);
        abajo.push(habla(j.d, donde, ops.length ? 'Toca el hueco adonde va la bola.' : ui.aj ? 'Ni con ese empujón hay hueco.' : 'Ningún dado te da hueco.'),
          fila(j.emp ? [-1, 1].map(a => boton(`Empujón ${a > 0 ? '+1' : '−1'}`, () => { ui.aj = ui.aj === a ? 0 : a; ctx.redibuja(); }, 'mini' + (ui.aj === a ? ' elegido' : ''))) : null, nada ? boton('Bola perdida', () => { ui.aj = 0; ctx.envia({ t: 'pierde' }); }, 'primario') : null));
      }
    }
    pantalla(root, { datos, tablero: svg, abajo, alto: 98, cartel: j.fase === 'fin' ? `${puntos(j)} puntos` : null });
  }
};
export default paralelo(def);
