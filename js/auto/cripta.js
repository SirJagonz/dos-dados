// 01 · La Cripta del Rey Hueco — incursión en solitario.
import { h, s, dado, caraDado } from '../util.js';
import { aviso, boton } from './comun.js';
import { paralelo } from './marcos.js';

const SALAS = { 0: [1, 0, 'entrada', 'Entrada'], 1: [0, 1, 'cofre', 'Cofre'], 2: [1, 1, 'rata', 'Rata'], 3: [2, 1, 'trampa', 'Trampa'], 4: [3, 1, 'esqueleto', 'Esqueleto'],
  5: [0, 2, 'esqueleto', 'Esqueleto'], 6: [1, 2, 'fuente', 'Fuente'], 7: [2, 2, 'cofre', 'Cofre'], 8: [3, 2, 'cofre', 'Cofre'], 9: [0, 3, 'trampa', 'Trampa'],
  10: [1, 3, 'necrofago', 'Necrófago'], 11: [2, 3, 'mercader', 'Mercader'], 12: [3, 3, 'necrofago', 'Necrófago'], 13: [1, 4, 'cofre', 'Cofre'], 14: [2, 4, 'caballero', 'Caballero'], 15: [1.5, 5, 'rey', 'El Rey Hueco'] };
const PASOS = [[0, 2], [1, 2], [2, 3], [3, 4], [1, 5], [3, 7], [4, 8], [5, 6], [6, 7], [5, 9], [6, 10], [8, 12], [9, 10], [10, 11], [11, 12], [7, 11], [10, 13], [11, 14], [14, 15]];
export const vecinas = a => PASOS.filter(p => p.includes(a)).map(p => (p[0] === a ? p[1] : p[0]));
export const BICHOS = { rata: ['Rata gigante', 3, 3, 1, 1, 1], esqueleto: ['Esqueleto', 4, 3, 2, 1, 1], necrofago: ['Necrófago', 4, 4, 2, 2, 2], caballero: ['Caballero hueco', 5, 5, 3, 2, 3], rey: ['El Rey Hueco', 5, 5, 6, 3, 0] };
const rango = p => (p >= 20 ? 'Leyenda' : p >= 15 ? 'Matarreyes' : p >= 10 ? 'Saqueatumbas' : 'Superviviente');
const d6 = x => Number.isInteger(x) && x >= 1 && x <= 6;
const puntos = j => j.vida + j.ant + j.oro;

function hiere(j, n, por) { j.vida -= n; if (j.vida <= 0) { j.vida = 0; j.fase = 'fin'; j.gana = false; j.msg = por + ' Tus huesos se quedan aquí.'; } }
function resuelve(j, r) {
  const tipo = SALAS[j.sala][2];
  if (BICHOS[tipo]) { j.fase = 'combate'; j.enem = { tipo, her: BICHOS[tipo][3] }; j.msg = `${BICHOS[tipo][0]} te cierra el paso.`; return; }
  j.vis.push(j.sala);
  if (tipo === 'cofre') {
    const tiene = (r === 5 && j.esc) || (r === 6 && j.esp);
    if (tiene) { j.oro += 3; j.msg = `Cofre (${r}): ya tenías eso, cobras 3 monedas.`; }
    else if (r === 1) { j.oro += 1; j.msg = 'Cofre (1): 1 moneda.'; } else if (r === 2) { j.oro += 2; j.msg = 'Cofre (2): 2 monedas.'; }
    else if (r === 3) { j.poc++; j.msg = 'Cofre (3): una poción.'; } else if (r === 4) { j.ant += 3; j.msg = 'Cofre (4): 3 antorchas.'; }
    else if (r === 5) { j.esc = true; j.msg = 'Cofre (5): un escudo, +1 a tu Guardia.'; } else { j.esp = true; j.msg = 'Cofre (6): una espada, +1 a tu Golpe.'; }
  } else if (tipo === 'trampa') {
    if (r <= 2) hiere(j, 2, 'Trampa: pierdes 2 de Vida.'); else if (r <= 4) hiere(j, 1, 'Trampa: pierdes 1 de Vida.');
    if (j.fase !== 'fin') j.msg = r <= 2 ? `Trampa (${r}): pierdes 2 de Vida.` : r <= 4 ? `Trampa (${r}): pierdes 1 de Vida.` : `Trampa (${r}): la esquivas.`;
  } else if (tipo === 'fuente') { j.vida = Math.min(10, j.vida + 4); j.msg = 'Fuente: recuperas 4 de Vida.'; }
  else if (tipo === 'mercader') j.msg = 'El mercader abre su manta: poción 3, espada o escudo 5.';
}
function golpea(j, g, gu, critico) {
  const [nom, arm, atq, , dan, oro] = BICHOS[j.enem.tipo];
  let t = '';
  if (critico) { j.enem.her -= 2; t = '¡Dobles! Golpe crítico: 2 heridas y no recibes daño.'; }
  else {
    const hit = g >= arm; if (hit) j.enem.her--;
    t = hit ? `Golpe ${g} contra armadura ${arm}: le haces 1 herida.` : `Golpe ${g} contra armadura ${arm}: fallas.`;
    if (j.enem.her > 0) { if (gu < atq) { t += ` Guardia ${gu} contra ataque ${atq}: pierdes ${dan}.`; hiere(j, dan, t); if (j.fase === 'fin') return; } else t += ` Guardia ${gu}: paras el golpe.`; }
  }
  if (j.enem.her <= 0) {
    j.oro += oro; j.vis.push(j.sala); t += ` ${nom} cae.` + (oro ? ` Cobras ${oro}.` : '');
    if (j.sala === 12) { j.llave = true; t += ' Tienes la Llave del osario.'; }
    if (j.enem.tipo === 'rey') { j.fase = 'fin'; j.gana = true; t += ` Has destruido al Rey Hueco: ${puntos(j)} puntos, ${rango(puntos(j))}.`; } else j.fase = 'mueve';
    j.enem = null;
  }
  j.msg = t;
}

const def = {
  n: 1,
  init: () => ({ sala: 0, prev: null, vida: 10, ant: 12, oro: 0, poc: 0, esp: false, esc: false, llave: false, vis: [0], fase: 'mueve', enem: null, d: null, msg: 'Bajas el primer peldaño.', gana: null }),
  resumen: j => (j.fase === 'fin' ? (j.gana ? `Victoria · ${puntos(j)}` : 'Caído') : `Vida ${j.vida} · ${j.vis.length}/15 salas`),
  apply(j, a) {
    if (j.fase === 'fin') return false;
    if (a.t === 'pocion') { if (!j.poc || j.vida >= 10) return false; j.poc--; j.vida = Math.min(10, j.vida + 4); j.msg = 'Bebes una poción: +4 de Vida.'; return true; }
    if (j.fase === 'mueve') {
      if (a.t === 'mueve') {
        if (!vecinas(j.sala).includes(a.a) || !d6(a.r) || (a.a === 15 && !j.llave)) return false;
        j.prev = j.sala; j.sala = a.a; j.msg = '';
        if (j.ant > 0) j.ant--; else { hiere(j, 1, 'Sin antorchas, la oscuridad muerde.'); if (j.fase === 'fin') return true; }
        if (!j.vis.includes(j.sala)) resuelve(j, a.r);
        return true;
      }
      if (a.t === 'compra') {
        const precio = { pocion: 3, espada: 5, escudo: 5 }[a.q];
        if (j.sala !== 11 || !precio || j.oro < precio || (a.q === 'espada' && j.esp) || (a.q === 'escudo' && j.esc)) return false;
        j.oro -= precio; if (a.q === 'pocion') j.poc++; else if (a.q === 'espada') j.esp = true; else j.esc = true; j.msg = 'Trato hecho.'; return true;
      }
      return false;
    }
    if (a.t === 'tira') {
      if (j.d || !Array.isArray(a.d) || a.d.length !== 2 || !a.d.every(d6)) return false;
      if (a.d[0] === a.d[1]) golpea(j, 0, 0, true); else j.d = a.d;
      return true;
    }
    if (a.t === 'reparte') { if (!j.d || (a.g !== 0 && a.g !== 1)) return false; const d = j.d; j.d = null; golpea(j, d[a.g] + (j.esp ? 1 : 0), d[1 - a.g] + (j.esc ? 1 : 0), false); return true; }
    if (a.t === 'huye') { if (j.d || j.prev == null) return false; j.sala = j.prev; j.enem = null; j.fase = 'mueve'; hiere(j, 1, 'Huyes malherido.'); if (j.fase !== 'fin') j.msg = 'Huyes a la sala anterior: pierdes 1 de Vida y el enemigo se cura.'; return true; }
    return false;
  },
  render(root, j, ctx) {
    const Q = 78, pos = k => [SALAS[k][0] * Q + 44, SALAS[k][1] * 66 + 34];
    const svg = s('svg', { viewBox: '0 0 322 410', class: 'tablero', role: 'img', 'aria-label': 'Plano de la cripta' });
    for (const [a, b] of PASOS) { const [x1, y1] = pos(a), [x2, y2] = pos(b); svg.append(s('path', { d: `M${x1} ${y1}L${x2} ${y2}`, stroke: '#111', 'stroke-width': a === 14 && b === 15 ? 2 : 5, 'stroke-dasharray': b === 15 && !j.llave ? '3 4' : null })); }
    const puedo = !ctx.lectura && j.fase === 'mueve', vec = vecinas(j.sala);
    for (const k of Object.keys(SALAS).map(Number)) {
      const [x, y] = pos(k), vista = j.vis.includes(k), aqui = j.sala === k, ir = puedo && vec.includes(k) && (k !== 15 || j.llave), w = k === 15 ? 150 : 66;
      svg.append(s('rect', { x: x - w / 2, y: y - 24, width: w, height: 48, rx: 6, fill: aqui ? '#111' : vista ? '#e9e6dd' : '#fff', stroke: '#111', 'stroke-width': ir ? 3.5 : 1.6, 'stroke-dasharray': ir ? '5 3' : null }),
        s('text', { x, y: y + 4, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700, fill: aqui ? '#fff' : '#111' }, SALAS[k][3]));
      if (k === 12 && !j.llave) svg.append(s('text', { x, y: y + 17, 'text-anchor': 'middle', 'font-size': 9, 'font-weight': 700, fill: aqui ? '#fff' : '#111' }, 'guarda la llave'));
      if (vista && !aqui && k) svg.append(s('text', { x, y: y + 17, 'text-anchor': 'middle', 'font-size': 9, fill: '#555' }, 'despejada'));
      if (ir) svg.append(s('rect', { x: x - w / 2, y: y - 24, width: w, height: 48, fill: 'transparent', class: 'toca', onclick: () => ctx.envia({ t: 'mueve', a: k, r: dado() }) }));
    }
    const st = (t, v) => h('div', { class: 'dato' }, h('small', {}, t), h('b', {}, String(v)));
    const partes = [h('div', { class: 'panel' }, st('Vida', j.vida), st('Antorchas', j.ant), st('Monedas', j.oro), st('Pociones', j.poc), st('Equipo', (j.esp ? 'E' : '') + (j.esc ? 'G' : '') + (j.llave ? 'L' : '') || '—')),
      h('p', { class: 'nota' }, 'Equipo: E espada (+1 Golpe), G escudo (+1 Guardia), L llave del osario.'), svg];
    if (j.msg) partes.push(aviso(j.msg, j.fase === 'fin' ? 'fin' : ''));
    if (j.fase === 'fin') partes.push(ctx.otra());
    else if (!ctx.lectura) {
      const fila = [];
      if (j.poc && j.vida < 10) fila.push(boton('Beber poción (+4)', () => ctx.envia({ t: 'pocion' })));
      if (j.fase === 'combate') {
        const [nom, arm, atq, , dan] = BICHOS[j.enem.tipo];
        partes.push(h('div', { class: 'ultima' }, h('p', {}, h('b', {}, nom), ` · Armadura ${arm} · Ataque ${atq} · Daño ${dan} · le quedan ${j.enem.her} ${j.enem.her > 1 ? 'heridas' : 'herida'}`)));
        if (j.d) {
          const g = i => j.d[i] + (j.esp ? 1 : 0), gu = i => j.d[i] + (j.esc ? 1 : 0);
          partes.push(h('div', { class: 'tirada' }, caraDado(j.d[0], 40), caraDado(j.d[1], 40), h('b', {}, 'Reparte: ¿qué dado es tu Golpe?')),
            h('div', { class: 'fila' }, [0, 1].map(i => boton(`Golpe ${g(i)} · Guardia ${gu(1 - i)}`, () => ctx.envia({ t: 'reparte', g: i }), 'primario'))));
        } else { fila.unshift(boton('Tirar 2 dados', () => ctx.envia({ t: 'tira', d: [dado(), dado()] }), 'primario')); fila.push(boton('Huir (−1 Vida)', () => ctx.envia({ t: 'huye' }))); }
      } else {
        if (j.sala === 11) fila.push(...[['pocion', 'Poción · 3', 3, false], ['espada', 'Espada · 5', 5, j.esp], ['escudo', 'Escudo · 5', 5, j.esc]].filter(q => j.oro >= q[2] && !q[3]).map(q => boton('Comprar ' + q[1], () => ctx.envia({ t: 'compra', q: q[0] }))));
        partes.push(aviso(j.ant > 0 ? 'Toca una sala contigua para moverte (gasta 1 antorcha).' : 'Sin antorchas: cada movimiento te cuesta 1 de Vida.'));
      }
      if (fila.length) partes.push(h('div', { class: 'fila' }, fila));
    }
    root.replaceChildren(...partes);
  }
};
export default paralelo(def);
export { def as criptaDef };
