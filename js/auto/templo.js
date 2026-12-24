// 19 · El Templo de Jade — tienta a la suerte, basado en Diamant / Incan Gold.
import { clave, dado, h, ico, pieza, sha256 } from '../util.js';
import { letra, mancha, marco, tinta } from '../mano.js';
import { boton, fila, habla, lienzo, marcador, necesitaRival, otra, pantalla, tirar, voz } from './comun.js';

export const PELIGROS = { 1: 'Serpientes', 2: 'Arañas', 3: 'Dardos', 4: 'Fuego', 5: 'Derrumbe', 6: 'Momia' };
const nueva = () => ({ tienda: [0, 0], inc: 1, dentro: [true, true], mano: [0, 0], suelo: 0, idolos: 0, vistos: [], fase: 'paso', c: [null, null], r: [null, null], ult: null, dec: null, k: 1, gana: null });
export const quienTira = st => st.dentro.indexOf(true);

function finIncursion(st) {
  if (st.inc >= 5) { st.fase = 'fin'; st.gana = st.tienda[0] > st.tienda[1] ? 0 : st.tienda[1] > st.tienda[0] ? 1 : -1; return; }
  st.inc++; st.dentro = [true, true]; st.mano = [0, 0]; st.suelo = 0; st.idolos = 0; st.vistos = []; st.fase = 'paso';
}
function resuelveSalida(st) {
  const sale = [0, 1].filter(i => st.dentro[i] && st.r[i] === 'salgo');
  st.dec = { r: [...st.r], gan: [0, 0], idolos: 0 };
  if (sale.length) {
    const parte = Math.floor(st.suelo / sale.length); st.suelo -= parte * sale.length;
    for (const i of sale) {
      let g = st.mano[i] + parte;
      if (sale.length === 1) { g += 5 * st.idolos; st.dec.idolos = st.idolos; }
      st.tienda[i] += g; st.dec.gan[i] = g; st.mano[i] = 0; st.dentro[i] = false;
    }
    if (sale.length === 1) st.idolos = 0;
  }
  st.c = [null, null]; st.r = [null, null]; st.k++;
  if (!st.dentro.includes(true)) finIncursion(st); else st.fase = 'paso';
}

export default {
  n: 19,
  init: nueva,
  apply(st, a, seat) {
    if (seat !== 0 && seat !== 1) return false;
    if (a.t === 'otra') { if (st.fase !== 'fin') return false; Object.assign(st, nueva()); return true; }
    if (a.t === 'tira') {
      if (st.fase !== 'paso' || seat !== quienTira(st) || !Array.isArray(a.d) || a.d.length !== 2 || a.d.some(x => !Number.isInteger(x) || x < 1 || x > 6)) return false;
      const [x, y] = a.d; st.dec = null; st.k++;
      if (x === 1 || y === 1) {
        const tipo = x === 1 ? y : x;
        if (st.vistos.includes(tipo)) {
          st.ult = { d: a.d, k: 'cierre', tipo, pierden: [0, 1].filter(i => st.dentro[i]), mano: [...st.mano], inc: st.inc };
          for (const i of [0, 1]) if (st.dentro[i]) st.mano[i] = 0;
          finIncursion(st); return true;
        }
        st.vistos.push(tipo); st.ult = { d: a.d, k: 'peligro', tipo };
      } else if (x === y) { st.idolos++; st.ult = { d: a.d, k: 'idolo' }; }
      else {
        const n = st.dentro.filter(Boolean).length, cada = Math.floor((x + y) / n);
        for (const i of [0, 1]) if (st.dentro[i]) st.mano[i] += cada;
        st.suelo += (x + y) % n; st.ult = { d: a.d, k: 'tesoro', cada, resto: (x + y) % n };
      }
      st.fase = 'elige'; return true;
    }
    if (a.t === 'c') { if (st.fase !== 'elige' || !st.dentro[seat] || st.c[seat] || typeof a.h !== 'string') return false; st.c[seat] = a.h; return true; }
    if (a.t === 'r') {
      if (st.fase !== 'elige' || !st.dentro[seat] || st.r[seat] || ![0, 1].every(i => !st.dentro[i] || st.c[i])) return false;
      if ((a.v !== 'sigo' && a.v !== 'salgo') || sha256(a.k + a.v) !== st.c[seat]) return false;
      st.r[seat] = a.v; if ([0, 1].every(i => !st.dentro[i] || st.r[i])) resuelveSalida(st); return true;
    }
    return false;
  },

  render(root, st, api) {
    const yo = api.asiento, mio = api.priv.get(), n = i => api.nombre(i) + (yo === i ? ' (tú)' : ''), todos = [0, 1].every(i => !st.dentro[i] || st.c[i]), abajo = [], u = st.ult;
    if (st.fase === 'elige' && yo != null && st.dentro[yo] && todos && !st.r[yo] && mio.k0 === st.k && mio.v && api.ui.env !== st.k) { api.ui.env = st.k; setTimeout(() => api.envia({ t: 'r', v: mio.v, k: mio.k }, yo), 0); }
    const svg = lienzo('19', 344, 236, 'El templo, las dos tiendas y los seis peligros'), IC = { 1: 'serpiente', 2: 'arana', 3: 'dardos', 4: 'llama', 5: 'derrumbe', 6: 'momia' };
    for (const [q, v] of Object.entries(PELIGROS)) { const x = 6 + (q - 1) * 56, visto = st.vistos.includes(+q); if (visto) svg.append(mancha(x + 1, 161, 50, 66, '#cb3f31', .3)); svg.append(pieza(IC[q], x + 26, 189, 40, visto ? {} : { opacity: .22 }), letra(x + 26, 223, v, 11, { color: visto ? '#8d1f14' : '#8a7c64' })); if (visto) svg.append(tinta(marco(x + 1, 161, 50, 66), 2.8, '#cb3f31')); }
    const bolsa = (x, y, v) => svg.append(pieza('gema4', x, y, 19), letra(x + 11, y + 6, v, 18, { titulo: true, halo: '#fffdf6', ancla: 'start' }));
    [0, 1].forEach(i => { const den = st.dentro[i], x = den ? (i ? 222 : 122) : (i ? 302 : 44); svg.append(pieza('explora' + i, x, den ? 122 : 122, 46)); if (den) bolsa(x - 10, 88, st.mano[i]); });
    if (st.suelo) bolsa(160, 146, st.suelo); for (let i = 0; i < st.idolos; i++) svg.append(pieza('idolo', 172 + (i - (st.idolos - 1) / 2) * 24, 118, 30));
    const T = u ? { peligro: `¡${PELIGROS[u.tipo]}! Si vuelve a salir, el templo se cierra.`, idolo: 'Dobles: un ídolo. Vale 5 para quien salga solo.', tesoro: `Tesoro: ${u.cada} para cada uno` + (u.resto ? ` y ${u.resto} al suelo.` : '.'), cierre: `${PELIGROS[u.tipo]} otra vez: el templo se cierra` + (u.pierden && u.pierden.length ? ` y ${u.pierden.map(n).join(' y ')} ${u.pierden.length > 1 ? 'pierden' : 'pierde'} lo que llevaba.` : '.') }[u.k] : '';
    const D = st.dec ? [0, 1].filter(i => st.dec.r[i]).map(i => `${n(i)} ${st.dec.r[i] === 'salgo' ? `sale con ${st.dec.gan[i]}` : 'sigue dentro'}`).join(' · ') + '.' : '', falta = necesitaRival(api), dd = u ? u.d : null, tx = st.dec ? D : T;
    if (st.fase === 'fin') abajo.push(voz(tx, st.gana < 0 ? 'Empate: las dos tiendas pesan lo mismo.' : `${n(st.gana)} vuelve con la tienda más llena.`, 'fin'), otra(api, 'Otra expedición'));
    else if (falta) abajo.push(falta);
    else if (yo == null) abajo.push(habla(dd, tx, 'Estás mirando.'));
    else if (st.fase === 'paso') { const q = quienTira(st); abajo.push(habla(dd, tx, q === yo ? '' : `${n(q)} da el siguiente paso…`), q === yo ? tirar(2, () => api.envia({ t: 'tira', d: [dado(), dado()] }, yo), st.vistos.length || st.mano[yo] || st.suelo || st.idolos ? 'Dar otro paso' : 'Entrar al templo') : null); }
    else if (!st.dentro[yo]) abajo.push(habla(dd, tx, 'Estás fuera, a salvo. Espera a que termine la incursión.'));
    else if (st.c[yo]) abajo.push(habla(dd, tx, todos ? 'Abriendo las manos…' : 'Decidido. Esperando a tu rival…'));
    else { const elige = v => { const kk = clave(); api.priv.set({ k0: st.k, v, k: kk }); api.envia({ t: 'c', h: sha256(kk + v) }, yo); }; abajo.push(habla(dd, tx, 'En secreto: ¿sigues o sales?'), fila(boton([ico('antorcha', 28), 'Sigo dentro'], () => elige('sigo'), 'primario'), boton([ico('tienda', 28), `Salgo con ${st.mano[yo]}`], () => elige('salgo')))); }
    pantalla(root, { cab: marcador(api, st.tienda.map(v => [ico('tienda', 21), v]), { centro: `${Math.min(st.inc, 5)}/5` }), tablero: svg, abajo, alto: 98, cartel: st.fase === 'fin' ? (st.gana < 0 ? 'Empate' : `Gana ${api.nombre(st.gana)}`) : null });
  }
};
