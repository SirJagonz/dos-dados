// Dos Dados — hub web: portada, salas P2P y vistas de juego.
import { h, COL, clave, codigoSala, guarda, lee, prefijo } from './util.js';
import { conecta } from './net.js';
import { Sala } from './sala.js';
import { AUTO } from './auto/index.js';
import { montaMesa } from './mesa.js';

const PARAMS = new URLSearchParams(location.search), LOCAL = PARAMS.has('local');
if (PARAMS.get('yo')) prefijo('prueba-' + PARAMS.get('yo') + ':');
const cfg = Object.assign({ nombre: '', estrategia: 'nostr', turn: { urls: '', username: '', credential: '' } }, lee('dd:cfg', {}));
const cid = lee('dd:cid') || (() => { const c = clave(8); guarda('dd:cid', c); return c; })();
const $vista = document.getElementById('vista'), $pill = document.getElementById('pill');
let JUEGOS = [], sala = null, montada = null, filtro = 'todos', quitaOyente = null;

const juego = n => JUEGOS.find(j => j.n === n);
function aviso(texto, ms = 3500) {
  const t = h('div', { class: 'tostada', role: 'status' }, texto); document.body.append(t);
  setTimeout(() => t.remove(), ms);
}

// ---------- salas
function usaSala(nueva) {
  if (quitaOyente) quitaOyente();
  if (sala) sala.cierra();
  sala = nueva; desmonta();
  quitaOyente = sala.alCambiar(alCambio);
  alCambio({ k: 'snap' });
}
async function abreSala(codigo, crea = false) {
  codigo = String(codigo || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  if (codigo.length < 4) { aviso('El código de sala tiene al menos 4 letras o cifras.'); return; }
  usaSala(new Sala({ codigo, cid, nombre: cfg.nombre, crea }));
  history.replaceState(null, '', location.pathname + location.search + '#' + codigo);
  try {
    const s0 = sala;
    const red = await conecta({ codigo, estrategia: cfg.estrategia, turn: cfg.turn, local: LOCAL, rele: PARAMS.get('rele'),
      alEntrar: p => s0.alEntrar(p), alSalir: p => s0.alSalir(p), alMensaje: (m, p) => s0.alMensaje(m, p), alError: e => s0.alError(e) });
    if (sala !== s0) { red.cierra(); return; }
    s0.conecta(red);
  } catch (e) {
    sala.estado = 'error'; sala.error = e; alCambio({ k: 'red' });
    aviso('No se pudo iniciar la conexión: ' + (e && e.message ? e.message : e), 6000);
  }
}
function saleDeSala() {
  history.replaceState(null, '', location.pathname + location.search);
  usaSala(new Sala({ codigo: null, cid, nombre: cfg.nombre }));
}
const enlaceSala = () => location.origin + location.pathname + location.search + '#' + sala.codigo;

// ---------- reacción a cambios
function alCambio(o) {
  pintaPill();
  if (o && o.k === 'error' && o.e) {
    const c = o.e.code || '';
    aviso(c === 'peer-connect-failed' ? 'No se pudo abrir la conexión directa con el otro móvil. Si estáis en redes móviles distintas puede hacer falta un servidor TURN (Ajustes).'
      : c === 'relay-failed' ? 'No se pudo contactar con los relés de presentación. Prueba la otra vía en Ajustes.' : 'Aviso de red: ' + (o.e.message || c), 7000);
    return;
  }
  const nav = sala.doc.nav, quiere = nav.juego == null || !juego(nav.juego) ? 'portada' : nav.juego + ':' + nav.modo;
  if (!montada || montada.clave !== quiere) monta(quiere);
  else if (montada.pinta) montada.pinta(o);
}
function desmonta() { if (montada && montada.destruye) montada.destruye(); montada = null; }
function monta(clave_) {
  desmonta(); window.scrollTo(0, 0);
  montada = { clave: clave_ }; // marca: evita montar dos veces si llega un cambio mientras se construye la vista
  const nav = sala.doc.nav;
  if (nav.juego == null || !juego(nav.juego)) { montada = { clave: 'portada', pinta: () => pintaPortada() }; pintaPortada(); return; }
  const v = vistaJuego(juego(nav.juego), nav.modo); v.clave = clave_; montada = v;
  if (v.pinta) v.pinta();
}
function pintaPill() {
  const e = sala.estado;
  $pill.className = 'pill ' + e;
  $pill.textContent = sala.solo ? 'Sin sala' : `Sala ${sala.codigo} · ${e === 'conectado' ? 'conectados' : e === 'error' ? 'sin conexión' : 'esperando'}`;
}

// ---------- portada
const FILTROS = [['todos', 'Todos'], ['dos', 'Para dos'], ['solo', 'En solitario'], ['hoja', 'Sin dados']];
const pasa = j => filtro === 'todos' || (filtro === 'auto' && j.auto) || (filtro === 'hoja' && j.solohoja)
  || (filtro === 'solo' && /^1/.test(j.chips[0] || '')) || (filtro === 'dos' && /2|más/.test(j.chips[0] || ''));

function panelSala() {
  if (sala.solo) {
    const nombre = h('input', { class: 'campo', type: 'text', maxlength: 20, placeholder: 'Tu nombre (opcional)', value: cfg.nombre, 'aria-label': 'Tu nombre',
      onchange: e => { cfg.nombre = e.target.value.trim(); guarda('dd:cfg', cfg); sala.nombre = cfg.nombre; sala.op({ k: 'name', cid, nombre: cfg.nombre }); } });
    const cod = h('input', { class: 'campo cod', type: 'text', maxlength: 8, placeholder: 'CÓDIGO', autocapitalize: 'characters', autocomplete: 'off', 'aria-label': 'Código de sala' });
    return h('section', { class: 'sala' },
      h('h2', {}, 'Jugar con otra persona'),
      h('p', {}, 'Crea una sala y pásale el código o el enlace. Los dos móviles se conectan directamente entre sí.'),
      nombre,
      h('div', { class: 'fila' },
        h('button', { class: 'btn primario', type: 'button', onclick: () => abreSala(codigoSala(), true) }, 'Crear sala'),
        h('form', { class: 'unir', onsubmit: e => { e.preventDefault(); abreSala(cod.value); } }, cod, h('button', { class: 'btn', type: 'submit' }, 'Unirme'))),
      h('p', { class: 'nota' }, 'Sin sala también se juega en este móvil: los solitarios tal cual y los de turnos, pasándolo. Los que se deciden en secreto (Farol, Ochomil, El Templo de Jade, Operación Sonar) necesitan dos móviles.'));
  }
  const est = { conectando: 'Abriendo la sala…', esperando: 'Esperando a la otra persona…', conectado: 'Conectados.', error: 'Sin conexión.' }[sala.estado] || '';
  const enlace = h('input', { class: 'campo', type: 'text', readonly: true, value: enlaceSala(), 'aria-label': 'Enlace de la sala', onfocus: e => e.target.select() });
  return h('section', { class: 'sala abierta' },
    h('div', { class: 'codigo' }, h('small', {}, 'Sala'), h('b', {}, sala.codigo)),
    h('p', { class: 'estado ' + sala.estado }, est),
    h('div', { class: 'asientos' }, [0, 1].map(i => h('span', { class: 'asiento', style: { borderColor: COL[i] } }, h('span', { class: 'punto', style: { background: COL[i] } }),
      sala.doc.asientos[i] ? sala.nombreDe(i) + (sala.asiento === i ? ' (tú)' : '') : 'libre'))),
    enlace,
    h('div', { class: 'fila' },
      h('button', { class: 'btn primario', type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(enlaceSala()); aviso('Enlace copiado.'); } catch (e) { enlace.focus(); enlace.select(); aviso('Mantén pulsado el enlace para copiarlo.'); } } }, 'Copiar enlace'),
      h('button', { class: 'btn', type: 'button', onclick: saleDeSala }, 'Salir de la sala')));
}

function pintaPortada() {
  const lista = JUEGOS.filter(pasa);
  $vista.replaceChildren(h('div', { class: 'portada' },
    h('header', { class: 'cabecera' }, h('h1', {}, 'Dos Dados'), h('p', {}, '32 juegos de mesa de una hoja, para jugar a dos móviles. Todos llevan las reglas dentro.')),
    panelSala(),
    h('nav', { class: 'filtros', 'aria-label': 'Filtrar juegos' }, FILTROS.map(([k, t]) => h('button', { class: 'filtro', type: 'button', 'aria-pressed': filtro === k ? 'true' : 'false', onclick: () => { filtro = k; pintaPortada(); } }, t))),
    h('div', { class: 'rejilla' }, lista.map(j => h('button', { class: 'carta', type: 'button', onclick: () => sala.op({ k: 'nav', juego: j.n, modo: j.auto ? 'auto' : 'mesa' }) },
      h('span', { class: 'num' }, String(j.n).padStart(2, '0')),
      h('span', { class: 'gen' }, j.genero),
      h('b', { class: 'tit' }, j.titulo),
      h('span', { class: 'lema' }, j.lema),
      h('span', { class: 'chips' }, j.chips.map(c => h('i', {}, c)))))),
    h('footer', { class: 'pie' },
      h('button', { class: 'enlace', type: 'button', onclick: ajustes }, 'Ajustes de conexión'),
      h('span', {}, 'En cada juego, «Jugar» lleva las reglas y «Hoja» muestra la hoja imprimible con lápiz, fichas y dados compartidos.'), h('span', {}, 'Conexión directa entre navegadores con Trystero. Sin servidor de juego ni cuentas.'))));
}

function ajustes() {
  const est = h('select', { class: 'campo', 'aria-label': 'Vía de presentación' }, h('option', { value: 'nostr', selected: cfg.estrategia === 'nostr' }, 'Relés Nostr (por defecto)'), h('option', { value: 'torrent', selected: cfg.estrategia === 'torrent' }, 'Trackers BitTorrent'));
  const u = h('input', { class: 'campo', type: 'text', placeholder: 'turn:servidor:3478', value: cfg.turn.urls, 'aria-label': 'URL del servidor TURN' });
  const us = h('input', { class: 'campo', type: 'text', placeholder: 'usuario', value: cfg.turn.username, 'aria-label': 'Usuario TURN' });
  const pw = h('input', { class: 'campo', type: 'text', placeholder: 'contraseña', value: cfg.turn.credential, 'aria-label': 'Contraseña TURN' });
  const dlg = h('dialog', { class: 'dlg' },
    h('h3', {}, 'Ajustes de conexión'),
    h('p', {}, 'Los dos móviles se buscan a través de una red pública y luego hablan directamente. Los dos deben usar la misma vía.'), est,
    h('p', {}, 'Servidor TURN (opcional). Hace de puente cuando las redes de los dos móviles no permiten la conexión directa, algo habitual con datos móviles.'), u, us, pw,
    h('div', { class: 'fila' },
      h('button', { class: 'btn primario', type: 'button', onclick: () => {
        cfg.estrategia = est.value; cfg.turn = { urls: u.value.trim(), username: us.value.trim(), credential: pw.value.trim() }; guarda('dd:cfg', cfg); dlg.close();
        if (!sala.solo) abreSala(sala.codigo);
      } }, 'Guardar'),
      h('button', { class: 'btn', type: 'button', onclick: () => dlg.close() }, 'Cancelar')));
  dlg.addEventListener('close', () => dlg.remove()); document.body.append(dlg); dlg.showModal();
}

// ---------- vista de un juego
function vistaJuego(j, modo) {
  const cuerpo = h('div', { class: 'cuerpo m-' + modo });
  const tabs = j.auto ? h('div', { class: 'tabs', role: 'tablist' },
    ...[['auto', 'Jugar'], ['mesa', 'Hoja']].map(([k, t]) => h('button', { class: 'tab', type: 'button', role: 'tab', 'aria-selected': modo === k ? 'true' : 'false', onclick: () => sala.op({ k: 'nav', juego: j.n, modo: k }) }, t))) : null;
  $vista.replaceChildren(h('div', { class: 'juego' },
    h('div', { class: 'barra' },
      h('button', { class: 'atras', type: 'button', 'aria-label': 'Volver a la portada', onclick: () => sala.op({ k: 'nav', juego: null }) }, '←'),
      h('div', { class: 'titulo' }, h('small', {}, `N.º ${String(j.n).padStart(2, '0')} · ${j.genero}`), h('b', {}, j.titulo)), tabs),
    cuerpo));
  if (modo === 'auto' && AUTO[j.n]) {
    const mod = AUTO[j.n], ui = {}, zona = h('div', { class: 'auto' });
    const reinicia = h('button', { class: 'enlace', type: 'button', onclick: () => sala.op({ k: 'ar', g: j.n }) }, 'Reiniciar partida');
    cuerpo.append(zona, h('div', { class: 'pieauto' }, reinicia, h('span', {}, j.base ? 'Basado en ' + j.base : '')));
    if (!sala.doc.auto[j.n]) sala.op({ k: 'a0', g: j.n });
    const api = {
      get asiento() { return sala.asiento; }, get solo() { return sala.solo; }, get hayRival() { return sala.hayRival; },
      puedo: seat => (sala.solo ? seat === 0 || seat === 1 : seat === sala.asiento),
      nombre: seat => sala.nombreDe(seat),
      envia: (act, by) => sala.op({ k: 'a', g: j.n, by: by ?? sala.asiento ?? 0, act }),
      priv: sala.priv('auto' + j.n), ui, redibuja: () => pinta()
    };
    const pinta = () => { const st = sala.doc.auto[j.n]; if (st) mod.render(zona, st, api); };
    pinta();
    return { pinta: o => { if (!o || o.k !== 'm') pinta(); } };
  }
  const m = montaMesa(cuerpo, { sala, juego: j });
  return { destruye: m.destruye };
}

// ---------- arranque
(async () => {
  JUEGOS = await (await fetch('data/juegos.json')).json();
  usaSala(new Sala({ codigo: null, cid, nombre: cfg.nombre }));
  const hash = location.hash.replace('#', '').trim();
  if (/^[A-Za-z0-9]{4,8}$/.test(hash)) abreSala(hash);
  $pill.addEventListener('click', () => {
    if (sala.doc.nav.juego == null) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const dlg = h('dialog', { class: 'dlg' }, panelSala(), h('div', { class: 'fila' }, h('button', { class: 'btn', type: 'button', onclick: () => dlg.close() }, 'Cerrar')));
    dlg.addEventListener('close', () => dlg.remove()); dlg.addEventListener('click', e => { if (e.target.closest('.btn')) setTimeout(() => dlg.open && dlg.close(), 50); });
    document.body.append(dlg); dlg.showModal();
  });
})();
