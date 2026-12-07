# Dos Dados · hub web

32 juegos de mesa de una hoja para jugar entre dos móviles. Sitio estático: no hay servidor de juego, ni cuentas, ni compilación. Los dos navegadores se conectan directamente por WebRTC usando [Trystero](https://github.com/dmotz/trystero) 0.27.0 (incluido en `vendor/`).

## Publicarlo en GitHub Pages

1. Sube el contenido de esta carpeta a la raíz de un repositorio (o a `/docs`).
2. En el repositorio: **Settings → Pages → Build and deployment → Deploy from a branch**, rama `main`, carpeta `/ (root)` (o `/docs`).
3. En un minuto estará en `https://USUARIO.github.io/REPOSITORIO/`.

El archivo `.nojekyll` ya está incluido. Todas las rutas son relativas, así que funciona en cualquier subcarpeta. Hace falta HTTPS (Pages lo da): WebRTC no funciona en páginas `http://` salvo en `localhost`.

## Cómo se juega

1. Una persona pulsa **Crear sala** y pasa el código de 5 caracteres o el enlace (`…/#CODIGO`).
2. La otra abre el enlace o escribe el código en **Unirme**.
3. Cualquiera de los dos elige juego: los dos móviles van a la misma pantalla.

Sin sala también funciona en un solo móvil: la mesa completa y, pasándose el teléfono, los juegos automáticos por turnos (Ur, Bloqueo, La Dama y el Trono).

### Dos modos

- **Hoja (mesa compartida), los 32 juegos.** La hoja imprimible en pantalla con zoom. Lápiz, fichas y dados se sincronizan; las reglas las aplicáis vosotros, como en papel. La **tinta privada** solo la ve quien la dibuja (para flotas, claves o la hoja propia en los juegos de «cada uno con la suya»).
- **Jugar (reglas automáticas), 6 juegos por ahora:** 13 Farol, 19 El Templo de Jade, 26 Ur, 28 Ochomil, 29 Bloqueo y 32 La Dama y el Trono. Turnos, jugadas válidas, puntuación y final de partida los lleva la página. Las decisiones secretas (señal, tirada bajo el vaso, seguir o salir) se comprometen con un hash y se enseñan después, así que ningún móvil ve la del otro antes de tiempo.

## Conexión

- **Presentación.** Para encontrarse, los dos móviles usan una red pública: relés Nostr (por defecto) o trackers BitTorrent. Se cambia en *Ajustes de conexión*; los dos deben usar la misma. Una vez conectados, los datos van directos de un navegador al otro.
- **TURN.** Entre dos redes móviles o detrás de cortafuegos estrictos la conexión directa puede no abrirse. En ese caso hace falta un servidor TURN; sus datos se escriben en *Ajustes de conexión* y se guardan solo en ese dispositivo.
- **Relé propio (opcional).** Con `?rele=wss://tu-rele` se usa un relé WebSocket propio (`@trystero-p2p/ws-relay`) en lugar de las redes públicas.
- La sala se guarda en cada dispositivo: si uno recarga o pierde la conexión, al volver recupera la partida del otro.

## Estructura

```
index.html          portada y contenedor
css/app.css         estilos
js/main.js          portada, salas y vistas
js/net.js           transporte: Trystero o pestañas locales (?local=1, para pruebas)
js/sala.js          documento compartido: operaciones, copia al entrar, reparación de desajustes
js/mesa.js          mesa compartida (zoom, tinta, fichas, dados)
js/auto/*.js        un módulo por juego con reglas automáticas
hojas/NN.html       las 32 hojas, extraídas de las imprimibles
data/juegos.json    catálogo
vendor/             Trystero 0.27.0 empaquetado (nostr, torrent, ws-relay)
```

Añadir reglas automáticas a otro juego es escribir un módulo con `init()`, `apply(estado, acción, asiento)` y `render(raíz, estado, api)`, registrarlo en `js/auto/index.js` y marcarlo con `"auto": true` en `data/juegos.json`.

## Probar en local

```
python3 -m http.server 8000
```

y abrir `http://localhost:8000/?local=1` en dos pestañas del mismo navegador (en una, añade `&yo=b` para que tenga identidad propia). Ese modo no usa red: las pestañas hablan entre sí.
