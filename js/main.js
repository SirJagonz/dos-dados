// Dos Dados — hub web: portada, salas P2P y vistas de juego.
import { h, COL, clave, codigoSala, guarda, lee, prefijo, ico, ruta, nuevoPintado } from './util.js';
import { conecta } from './net.js';
import { Sala } from './sala.js';
import { AUTO } from './auto/index.js';
import { AYUDA } from './auto/ayuda.js';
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
function desmonta() { if (montada && montada.destruye) montada.destruye(); montada = null; document.querySelectorAll('dialog[open]').forEach(d => d.close()); }
function monta(clave_) {
  desmonta(); for (const e of [document.documentElement, document.body]) e.classList.toggle('enjuego', clave_ !== 'portada'); window.scrollTo(0, 0);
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
  const b = document.querySelector('.botonsala'); if (b) { b.className = 'botonsala ' + e; b.setAttribute('aria-label', $pill.textContent); }
}

// ---------- portada
const FILTROS = [['todos', 'Todos'], ['maq', 'Contra la máquina'], ['dos', 'Para dos'], ['solo', 'En solitario'], ['hoja', 'Sin dados']];
const pasa = j => filtro === 'todos' || (filtro === 'auto' && j.auto) || (filtro === 'hoja' && (j.solohoja || j.mesa)) || (filtro === 'maq' && j.mesa)
  || (filtro === 'solo' && /^1/.test(j.chips[0] || '')) || (filtro === 'dos' && /2|más/.test(j.chips[0] || ''));

function panelSala() {
  if (sala.solo) {
    const nombre = h('input', { class: 'campo', type: 'text', maxlength: 20, placeholder: 'Tu nombre (opcional)', value: cfg.nombre, 'aria-label': 'Tu nombre',
      onchange: e => { cfg.nombre = e.target.value.trim(); guarda('dd:cfg', cfg); sala.nombre = cfg.nombre; sala.op({ k: 'name', cid, nombre: cfg.nombre }); } });
    const cod = h('input', { class: 'campo cod', type: 'text', maxlength: 8, placeholder: 'CÓDIGO', autocapitalize: 'characters', autocomplete: 'off', 'aria-label': 'Código de sala' });
    return h('section', { class: 'sala' },
      h('h2', {}, 'Jugar con otra persona'),
      h('p', {}, 'Crea una sala y pásale el código o el enlace.'),
      nombre,
      h('div', { class: 'fila' },
        h('button', { class: 'btn primario', type: 'button', onclick: () => abreSala(codigoSala(), true) }, 'Crear sala'),
        h('form', { class: 'unir', onsubmit: e => { e.preventDefault(); abreSala(cod.value); } }, cod, h('button', { class: 'btn', type: 'submit' }, 'Unirme'))),
      h('p', { class: 'nota' }, 'Sin sala se juega en este móvil, y los de cartas, losetas y mazos también contra la máquina. Farol, Ochomil, El Templo de Jade y Operación Sonar necesitan dos móviles.'));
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
  const lista = JUEGOS.filter(pasa), nuevos = lista.filter(j => j.mesa), hoja = lista.filter(j => !j.mesa), grupos = [['Cartas, losetas y mazos', nuevos], ['De una hoja', hoja]].filter(g => g[1].length); if (grupos.length === 1) grupos[0][0] = '';
  const tarjeta = j => h('button', { class: 'carta', type: 'button', onclick: () => sala.op({ k: 'nav', juego: j.n, modo: j.auto ? 'auto' : 'mesa' }) },
    h('span', { class: 'estampa' }, h('img', { src: ruta('p/' + String(j.n).padStart(2, '0')), width: 320, height: 220, alt: '', loading: 'lazy', decoding: 'async' }), h('span', { class: 'num' }, String(j.n).padStart(2, '0'))),
    h('span', { class: 'gen' }, j.genero), h('b', { class: 'tit' }, j.titulo), h('span', { class: 'lema' }, j.lema), h('span', { class: 'chips' }, j.chips.map(c => h('i', {}, c))));
  $vista.replaceChildren(h('div', { class: 'portada' },
    h('header', { class: 'cabecera' }, h('img', { class: 'ico', src: ruta('s/dados'), width: 92, height: 92, alt: '' }), h('div', {}, h('h1', {}, 'Dos Dados'), h('p', {}, '44 juegos de mesa dibujados a mano, para jugar a dos móviles.'))),
    panelSala(),
    h('nav', { class: 'filtros', 'aria-label': 'Filtrar juegos' }, FILTROS.map(([k, t]) => h('button', { class: 'filtro', type: 'button', 'aria-pressed': filtro === k ? 'true' : 'false', onclick: () => { filtro = k; pintaPortada(); } }, t))),
    grupos.map(([t, l]) => [t ? h('h2', { class: 'seccion' }, t) : null, h('div', { class: 'rejilla' }, l.map(tarjeta))]),
    h('footer', { class: 'pie' },
      h('button', { class: 'enlace', type: 'button', onclick: ajustes }, 'Ajustes de conexión'),
      h('span', {}, 'En los juegos de una hoja, el menú enseña también la hoja imprimible, con lápiz, fichas y dados compartidos.'), h('span', {}, 'Conexión directa entre navegadores con Trystero. Sin servidor de juego ni cuentas.'))));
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
function dialogo(clase, ...kids) {
  const dlg = h('dialog', { class: 'dlg ' + clase }, ...kids);
  dlg.addEventListener('close', () => dlg.remove()); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  document.body.append(dlg); dlg.showModal(); return dlg;
}
function dialogoSala() {
  const dlg = dialogo('', panelSala(), h('div', { class: 'fila' }, h('button', { class: 'btn', type: 'button', onclick: () => dlg.close() }, 'Cerrar')));
  dlg.addEventListener('click', e => { if (e.target.closest('.btn')) setTimeout(() => dlg.open && dlg.close(), 50); });
}
// Navegadores sin unidades dvh: la altura real de la ventana, medida a mano.
if (!CSS.supports('height', '100dvh')) { const mide = () => document.documentElement.style.setProperty('--alto-app', innerHeight + 'px'); mide(); addEventListener('resize', mide); }
function vistaJuego(j, modo) {
  const cuerpo = h('div', { class: 'cuerpo m-' + modo }), nn = String(j.n).padStart(2, '0'), cierra = f => e => { e.target.closest('dialog').close(); f(); };
  const irA = m => sala.op({ k: 'nav', juego: j.n, modo: m });
  const reglas = () => dialogo('reglas', h('img', { class: 'estampa', src: ruta('p/' + nn), width: 320, height: 220, alt: '' }), h('h3', {}, j.titulo), h('p', { class: 'lema' }, j.lema),
    h('ul', {}, (AYUDA[j.n] || []).map(t => h('li', {}, t))), j.base ? h('p', { class: 'nota' }, 'Basado en ' + j.base + '.') : null,
    h('div', { class: 'fila' }, h('button', { class: 'btn primario', type: 'button', onclick: cierra(() => {}) }, 'A jugar'), modo === 'auto' && !j.mesa ? h('button', { class: 'btn', type: 'button', onclick: cierra(() => irA('mesa')) }, 'Ver la hoja completa') : null));
  const menu = () => dialogo('menu', h('h3', {}, j.titulo),
    h('button', { class: 'btn', type: 'button', onclick: cierra(reglas) }, ico('ayuda', 28), 'Cómo se juega'),
    j.auto && !j.mesa ? h('button', { class: 'btn', type: 'button', onclick: cierra(() => irA(modo === 'auto' ? 'mesa' : 'auto')) }, ico(modo === 'auto' ? 'lupa' : 'dados', 28), modo === 'auto' ? 'Hoja imprimible y mesa libre' : 'Volver a jugar con reglas') : null,
    modo === 'auto' ? h('button', { class: 'btn', type: 'button', onclick: cierra(() => sala.op({ k: 'ar', g: j.n })) }, ico('visto', 28), 'Reiniciar partida') : null,
    h('button', { class: 'btn', type: 'button', onclick: cierra(dialogoSala) }, ico('sonar_', 28), sala.solo ? 'Jugar con otra persona' : 'Sala ' + sala.codigo),
    h('button', { class: 'btn', type: 'button', onclick: cierra(() => {}) }, 'Cerrar'));
  $vista.replaceChildren(h('div', { class: 'juego' },
    h('div', { class: 'barra' },
      h('button', { class: 'atras', type: 'button', 'aria-label': 'Volver a la portada', onclick: () => sala.op({ k: 'nav', juego: null }) }, h('img', { src: ruta('s/flecha'), width: 32, height: 32, alt: '' })),
      h('b', { class: 'titulo' + (j.titulo.length > 18 ? ' largo' : '') }, j.titulo),
      modo === 'mesa' && j.auto ? h('button', { class: 'btn mini primario', type: 'button', onclick: () => irA('auto') }, 'Jugar') : null,
      h('button', { class: 'botonsala', type: 'button', onclick: dialogoSala }, h('span')),
      h('button', { class: 'botonico', type: 'button', 'aria-label': 'Cómo se juega', onclick: reglas }, h('img', { src: ruta('s/ayuda'), width: 32, height: 32, alt: '' })),
      h('button', { class: 'botonico', type: 'button', 'aria-label': 'Menú', onclick: menu }, h('img', { src: ruta('s/menu'), width: 32, height: 32, alt: '' }))),
    cuerpo)); pintaPill();
  if (modo === 'auto' && AUTO[j.n]) {
    const mod = AUTO[j.n], ui = {}, zona = h('div', { class: 'auto g' + nn });
    cuerpo.append(zona);
    if (!sala.doc.auto[j.n]) sala.op({ k: 'a0', g: j.n });
    const api = {
      get asiento() { return sala.asiento; }, get solo() { return sala.solo; }, get hayRival() { return sala.hayRival; },
      puedo: seat => (sala.solo ? seat === 0 || seat === 1 : seat === sala.asiento),
      nombre: seat => sala.nombreDe(seat),
      envia: (act, by) => sala.op({ k: 'a', g: j.n, by: by ?? sala.asiento ?? 0, act }),
      priv: sala.priv('auto' + j.n), ui, redibuja: () => pinta()
    };
    // Último recurso para pantallas muy bajas: si algo no cabe, se reduce la letra de los mandos hasta que quepa.
    const encaja = () => { for (const k of [1, .92, .84, .76, .68]) { zona.style.setProperty('--k', k); if (zona.scrollHeight <= zona.clientHeight + 1) break; } };
    const pinta = () => { const st = sala.doc.auto[j.n]; if (!st || !zona.isConnected) return; nuevoPintado(); mod.render(zona, st, api); encaja(); };
    pinta(); let tam = zona.clientWidth + 'x' + zona.clientHeight; const ro = new ResizeObserver(() => { const t = zona.clientWidth + 'x' + zona.clientHeight; if (j.mesa && t !== tam) { tam = t; pinta(); } else encaja(); }); ro.observe(zona); // también cuando el navegador enseña o esconde su barra
    return { pinta: o => { if (!o || o.k !== 'm') pinta(); }, destruye: () => ro.disconnect() };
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
    dialogoSala();
  });
})();
