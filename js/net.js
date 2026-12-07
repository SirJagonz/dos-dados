// Capa de red. Dos transportes con la misma forma:
//  - Trystero (WebRTC entre navegadores; la presentación va por relés Nostr o trackers BitTorrent,
//    o un relé WebSocket propio con ?rele=wss://…)
//  - "local": BroadcastChannel entre pestañas del mismo navegador, para probar sin red (?local=1)

const APP_ID = 'dos-dados.juegos-de-una-hoja.v1';

export async function conecta({ codigo, estrategia = 'nostr', turn = null, local = false, rele = null, alEntrar, alSalir, alMensaje, alError }) {
  if (local) return canalLocal(codigo, { alEntrar, alSalir, alMensaje });
  if (rele) estrategia = 'ws'; // relé propio (ws-relay de Trystero), indicado con ?rele=wss://…
  const mod = await import(`../vendor/trystero-${['torrent', 'ws'].includes(estrategia) ? estrategia : 'nostr'}.js`);
  const cfg = { appId: APP_ID };
  if (rele) cfg.relayConfig = { urls: [rele] };
  if (turn && turn.urls) cfg.turnConfig = [{ urls: turn.urls, username: turn.username || undefined, credential: turn.credential || undefined }];
  const sala = mod.joinRoom(cfg, 'sala-' + codigo);
  const canal = sala.makeAction('dd');
  canal.onMessage((dato, ctx) => alMensaje(dato, ctx.peerId));
  sala.onPeerJoin(ctx => alEntrar(ctx.peerId));
  sala.onPeerLeave(ctx => alSalir(ctx.peerId));
  sala.onError(e => alError && alError(e));
  return {
    tipo: 'trystero:' + estrategia,
    envia: (dato, destino) => canal.send(dato, destino ? { target: destino } : undefined).catch(e => alError && alError(e)),
    pares: () => Object.keys(sala.getPeers()),
    cierra: () => sala.leave().catch(() => {}),
    listo: sala.ready
  };
}

function canalLocal(codigo, { alEntrar, alSalir, alMensaje }) {
  const yo = 'p' + Math.random().toString(36).slice(2, 9);
  const bc = new BroadcastChannel('dd-sala-' + codigo);
  const pares = new Set();
  bc.onmessage = ev => {
    const m = ev.data;
    if (!m || m.de === yo || (m.para && m.para !== yo)) return;
    if (m.hola) {
      const nuevo = !pares.has(m.de); pares.add(m.de);
      if (m.hola === 1) bc.postMessage({ de: yo, para: m.de, hola: 2 });
      if (nuevo) alEntrar(m.de);
    } else if (m.adios) { if (pares.delete(m.de)) alSalir(m.de); }
    else if (pares.has(m.de)) alMensaje(m.dato, m.de);
  };
  bc.postMessage({ de: yo, hola: 1 });
  addEventListener('pagehide', () => bc.postMessage({ de: yo, adios: 1 }));
  return {
    tipo: 'local',
    envia: (dato, destino) => { bc.postMessage({ de: yo, para: destino || null, dato: JSON.parse(JSON.stringify(dato)) }); return Promise.resolve(); },
    pares: () => [...pares],
    cierra: () => { bc.postMessage({ de: yo, adios: 1 }); bc.close(); },
    listo: Promise.resolve()
  };
}
