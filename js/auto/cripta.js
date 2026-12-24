// 01 · La Cripta del Rey Hueco — incursión en solitario.
import { COL, dado, h, ico, pieza } from '../util.js';
import { lateCaja, letra, mancha, marco, pulsa, tinta } from '../mano.js';
import { boton, fila, habla, lienzo, pantalla, tira, tirar, voz } from './comun.js';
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
  resumen: j => (j.fase === 'fin' ? (j.gana ? `Victoria · ${puntos(j)}` : 'Caído') : `vida ${j.vida} · ${j.vis.length}/15`),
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
    const px = k => [45 + SALAS[k][0] * 84.7, 31 + SALAS[k][1] * 60], eq = (n, si, t) => { const i = ico(n, 25, t + (si ? '' : ' (no la tienes)')); if (!si) i.classList.add('apagado'); return i; };
    const datos = tira([['corazon', j.vida, 'Vida', { alerta: j.vida <= 3 }], ['antorcha', j.ant, 'Luz', { alerta: !j.ant }], ['moneda', j.oro, 'Oro'], ['pocion', j.poc, 'Poción'], h('div', { class: 'dato' }, eq('espada', j.esp, 'Espada'), eq('escudo', j.esc, 'Escudo'), eq('llave', j.llave, 'Llave'))]);
    const abajo = []; let svg;
    if (j.fase === 'combate') {
      const [nom, arm, atq, her, dan] = BICHOS[j.enem.tipo]; svg = lienzo('01-' + j.enem.tipo, 344, 300, nom);
      svg.append(letra(172, 27, nom, 26, { titulo: true, halo: '#fffdf6' })); for (let i = 0; i < her; i++) svg.append(pieza('corazon', 172 + (i - (her - 1) / 2) * 26, 45, 23, i < j.enem.her ? {} : { opacity: .2 }));
      [['Armadura', arm], ['Ataque', atq], ['Daño', dan]].forEach(([t, v], i) => { const x = 62 + i * 110; svg.append(mancha(x - 44, 270, 88, 25, '#fffdf6', .94), tinta(marco(x - 44, 270, 88, 25), 1.5), letra(x, 288, `${t} ${v}`, 16, { titulo: true })); });
    } else {
      svg = lienzo('01', 344, 364, 'Plano de la cripta'); const puedo = !ctx.lectura && j.fase === 'mueve', vec = vecinas(j.sala);
      if (!j.llave) svg.append(pieza('candado', 194, 301, 24));
      for (const k of Object.keys(SALAS).map(Number)) {
        const [x, y] = px(k), w = k === 15 ? 150 : 75, vista = j.vis.includes(k), aqui = j.sala === k, ir = puedo && vec.includes(k) && (k !== 15 || j.llave);
        if (vista && k && !aqui) svg.append(mancha(x - w / 2, y - 25, w, 50, '#fffdf6', .62), pieza('visto', x + w / 2 - 11, y - 14, 20));
        svg.append(letra(x, y + 21.5, SALAS[k][3], 11.5, { halo: '#fffdf6' }));
        if (ir) svg.append(lateCaja(x - w / 2, y - 25.5, w, 51, COL[0]), pulsa(x - w / 2 - 4, y - 29, w + 8, 58, () => ctx.envia({ t: 'mueve', a: k, r: dado() })));
        if (aqui) svg.append(tinta(marco(x - w / 2 - 1, y - 26, w + 2, 52), 3.4, COL[ctx.asiento] || COL[0]), pieza('heroe', x + w / 2 - 12, y - 6, 40));
      }
    }
    if (ctx.pie) abajo.push(ctx.pie);
    else if (j.fase === 'fin') abajo.push(voz(j.msg, '', 'fin'), ctx.otra());
    else {
      const poc = j.poc && j.vida < 10 ? boton([ico('pocion', 28), '+4 Vida'], () => ctx.envia({ t: 'pocion' })) : null;
      if (j.fase === 'combate') {
        if (j.d) { const g = i => j.d[i] + (j.esp ? 1 : 0), gu = i => j.d[i] + (j.esc ? 1 : 0); abajo.push(habla(j.d, '', 'Reparte: un dado es tu Golpe y el otro, tu Guardia.'), fila([0, 1].map(i => boton(`Golpe ${g(i)} · Guardia ${gu(1 - i)}`, () => ctx.envia({ t: 'reparte', g: i }), 'primario')))); }
        else abajo.push(voz(j.msg), fila(tirar(2, () => ctx.envia({ t: 'tira', d: [dado(), dado()] })), boton('Huir (−1 Vida)', () => ctx.envia({ t: 'huye' })), poc));
      } else {
        const tienda = j.sala === 11 ? [['pocion', 3, false], ['espada', 5, j.esp], ['escudo', 5, j.esc]].filter(q => j.oro >= q[1] && !q[2]).map(q => boton([ico(q[0], 28), `por ${q[1]}`], () => ctx.envia({ t: 'compra', q: q[0] }))) : [];
        abajo.push(voz(j.msg, j.ant > 0 ? 'Toca una sala vecina.' : 'Sin antorchas: cada paso cuesta 1 de Vida.'), fila(tienda, poc));
      }
    }
    pantalla(root, { datos, tablero: svg, abajo, alto: 98, cartel: j.fase === 'fin' ? (j.gana ? '¡El Rey ha caído!' : 'Te quedas abajo') : null });
  }
};
export default paralelo(def);
export { def as criptaDef };
