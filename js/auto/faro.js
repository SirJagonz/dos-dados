// 30 · El Faro — una aventura de una noche; el Destino se consulta a ciegas.
import { azar, h, lamina } from '../util.js';
import { letra } from '../mano.js';
import { boton, fila, lienzo, pantalla, tira, voz } from './comun.js';
import { paralelo } from './marcos.js';

const SALA = { puerta: ['1', 'La puerta', 'Atrancada por dentro. Embiste con el hombro.'], cisterna: ['2', 'La cisterna', 'Bajo la trampilla, un bidón flota en agua negra.'], almacen: ['3', 'El almacén', 'Estantes volcados y cristales.'], escalera: ['4', 'La escalera', 'Peldaños podridos sobre el hueco.'],
  cuarto: ['5', 'El cuarto del farero', 'Sigue sentado de espaldas, empapado. La llave cuelga de su cinto.'], cruce: ['6', 'Por fuera o por dentro', 'La galería exterior, con el viento, o la puerta con candado.'], galeria: ['6A', 'La galería', 'El viento te arranca de la barandilla.'], candado: ['6B', 'El candado', 'Hierro viejo.'], linterna: ['7', 'La linterna', 'La gran lámpara, apagada.'] };
const PRUEBA = { puerta: 3, cisterna: 5, almacen: 6, escalera: 4, cuarto: 6, galeria: 6, candado: 8, linterna: 7 };
function entra(j, sala) {
  j.sala = sala; j.prueba = false;
  if (sala === 'puerta' || sala === 'escalera' || sala === 'galeria') j.prueba = true;
  else if (sala === 'candado') { if (j.ll) { j.msg += ' La llave gira: pasas.'; entra(j, 'linterna'); } else j.prueba = true; }
  else if (sala === 'linterna') { j.faltan = (j.ac ? 0 : 1) + (j.ce ? 0 : 1); if (!j.faltan) { j.fase = 'fin'; j.gana = true; j.msg += ' Aceite, cerilla… ¡y el faro se enciende! El vapor vira a tiempo.'; } else j.prueba = true; }
}
function hiere(j, n) { j.vidas -= n; if (j.vidas <= 0) { j.vidas = 0; j.fase = 'fin'; j.gana = false; j.msg += ' La marea se te lleva.'; return true; } return false; }

const def = {
  n: 30,
  init: () => ({ sala: 'puerta', prueba: true, vidas: 5, ac: false, ce: false, ll: false, faltan: 0, ult: null, fase: 'juega', msg: 'Amarras el bote. El faro lleva tres noches apagado.', gana: null }),
  resumen: j => (j.fase === 'fin' ? (j.gana ? 'Faro encendido' : 'Se lo lleva la marea') : `sala ${SALA[j.sala][0]} · ${j.vidas} vidas`),
  apply(j, a) {
    if (j.fase === 'fin') return false;
    if (a.t === 'elige') {
      if (j.prueba) return false; j.msg = '';
      if (j.sala === 'cisterna') { if (a.op === 'si') j.prueba = true; else if (a.op === 'no') entra(j, 'almacen'); else return false; return true; }
      if (j.sala === 'almacen') { if (a.op === 'si') j.prueba = true; else if (a.op === 'no') entra(j, 'escalera'); else return false; return true; }
      if (j.sala === 'cuarto') { if (a.op === 'si') j.prueba = true; else if (a.op === 'no') entra(j, 'cruce'); else return false; return true; }
      if (j.sala === 'cruce') { if (a.op === 'A') entra(j, 'galeria'); else if (a.op === 'B') entra(j, 'candado'); else return false; return true; }
      return false;
    }
    if (a.t === 'destino') {
      if (!j.prueba || !Number.isInteger(a.v) || a.v < 0 || a.v > 9) return false;
      const s0 = j.sala, ok = a.v >= PRUEBA[s0], extra = a.v === 0 ? 1 : 0; j.ult = a.v; j.prueba = false;
      j.msg = `El Destino marca ${a.v} (hacía falta ${PRUEBA[s0]}+). ` + (a.v === 0 ? 'La Cosa te roza el tobillo. ' : '');
      if (s0 === 'puerta') { if (ok) { j.msg += 'La puerta cede.'; entra(j, 'cisterna'); } else { j.msg += 'No cede: −' + (1 + extra) + ' de vida.'; if (!hiere(j, 1 + extra)) j.prueba = true; } }
      else if (s0 === 'cisterna') { j.ac = true; if (ok) j.msg += 'Sacas el bidón limpio: tienes el ACEITE.'; else { j.msg += `Tragas agua: −${1 + extra} de vida, pero el ACEITE es tuyo.`; if (hiere(j, 1 + extra)) return true; } entra(j, 'almacen'); }
      else if (s0 === 'almacen') { if (ok) { j.ce = true; j.msg += 'Una caja seca: tienes las CERILLAS.'; entra(j, 'escalera'); } else { j.msg += `Cristales: −${1 + extra} de vida. Insiste o déjalo.`; hiere(j, 1 + extra); } }
      else if (s0 === 'escalera') { if (ok) j.msg += 'Subes sin más.'; else { j.msg += `Un peldaño cede: −${1 + extra} de vida.`; if (hiere(j, 1 + extra)) return true; } entra(j, 'cuarto'); }
      else if (s0 === 'cuarto') { if (ok) { j.ll = true; j.msg += 'La LLAVE es tuya. Él no se ha movido.'; entra(j, 'cruce'); } else { j.msg += `Gira la cabeza: −${1 + extra} de vida. Insiste o déjalo.`; hiere(j, 1 + extra); } }
      else if (s0 === 'galeria') { if (ok) j.msg += 'Llegas al cristal roto.'; else { j.msg += `El viento te estampa contra el hierro: −${2 + extra} de vida.`; if (hiere(j, 2 + extra)) return true; } entra(j, 'linterna'); }
      else if (s0 === 'candado') { if (ok) { j.msg += 'El candado revienta.'; entra(j, 'linterna'); } else { j.msg += `Aguanta: −${1 + extra} de vida.`; if (!hiere(j, 1 + extra)) j.prueba = true; } }
      else if (s0 === 'linterna') { if (ok) { j.faltan--; j.msg += 'Te apañas.'; if (!j.faltan) { j.fase = 'fin'; j.gana = true; j.msg += ' ¡El faro se enciende! El vapor vira a tiempo.'; } else j.prueba = true; } else { j.msg += `No prende: −${1 + extra} de vida.`; if (!hiere(j, 1 + extra)) j.prueba = true; } }
      return true;
    }
    return false;
  },
  render(root, j, ctx) {
    const [num, nombre, texto] = SALA[j.sala], svg = lienzo(j.fase === 'fin' && j.gana ? null : '30-' + j.sala, j.fase === 'fin' && j.gana ? 320 : 344, j.fase === 'fin' && j.gana ? 220 : 200, nombre), abajo = [];
    if (j.fase === 'fin' && j.gana) svg.append(lamina('p/30', 0, 0, 320, 220)); else svg.append(letra(14, 190, `${num}. ${nombre}`, 23, { titulo: true, halo: '#fffdf6', ancla: 'start' }));
    const datos = tira([['corazon', `${j.vidas}/5`, 'Vidas', { alerta: j.vidas <= 2 }], ['aceite', j.ac ? 'sí' : '—', 'Aceite', { apagado: !j.ac }], ['cerillas', j.ce ? 'sí' : '—', 'Cerillas', { apagado: !j.ce }], ['llave', j.ll ? 'sí' : '—', 'Llave', { apagado: !j.ll }]]);
    if (ctx.pie) abajo.push(ctx.pie);
    else if (j.fase === 'fin') abajo.push(voz(j.msg, '', 'fin'), ctx.otra());
    else if (j.prueba) abajo.push(voz(j.msg.length > 80 ? j.msg : `${j.msg} ${texto}`, `Necesitas ${PRUEBA[j.sala]} o más` + (j.sala === 'linterna' ? ` (${j.faltan > 1 ? 'faltan 2 cosas' : 'falta 1 cosa'})` : '') + '. Cierra los ojos y toca una carta del Destino.'),
      h('div', { class: 'destino' }, Array.from({ length: 30 }, () => h('button', { class: 'dcas', type: 'button', 'aria-label': 'Carta del Destino', onclick: () => ctx.envia({ t: 'destino', v: azar(10) }) }))));
    else {
      const OP = { cisterna: [['si', 'Bajar a por el aceite', '5 o más'], ['no', 'Seguir sin él', '']], almacen: [['si', 'Buscar cerillas', '6 o más'], ['no', j.ce ? 'Subir' : 'Seguir sin ellas', '']], cuarto: [['si', 'Coger la llave', '6 o más'], ['no', 'Dejarla', '']], cruce: [['A', 'La galería', '6 o más; si no, −2 vidas'], ['B', 'El candado', j.ll ? 'tienes la llave' : '8 o más, sin llave']] }[j.sala];
      abajo.push(voz(`${j.msg} ${texto}`), fila(OP.map(([op, t, sub], i) => boton([h('span', {}, t), sub ? h('small', {}, sub) : null], () => ctx.envia({ t: 'elige', op }), 'col' + (i ? '' : ' primario')))));
    }
    pantalla(root, { datos, tablero: svg, abajo, alto: 186, cartel: j.fase === 'fin' ? (j.gana ? '¡Luz!' : 'La marea se te lleva') : null });
  }
};
export default paralelo(def);
