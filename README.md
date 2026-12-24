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

Sin sala también funciona en un solo móvil: los solitarios tal cual y los juegos por turnos pasándose el teléfono.

### Dos modos en cada juego

- **Jugar (reglas automáticas), los 32 juegos.** Turnos, jugadas válidas, puntuación y final de partida los lleva la página.
  - *Duelos y carreras por turnos* (Pólvora y Sal, Villa Cuervo, Carretera de Ceniza, Circo Máximo, La Sima, Neón, Landnám, El Puente, Ur, Bloqueo, La Dama y el Trono…): una partida para los dos.
  - *Decisiones secretas* (Farol, Ochomil, El Templo de Jade, Operación Sonar): cada móvil se compromete con un hash y enseña después, así que ninguno ve la jugada del otro antes de tiempo. Necesitan dos móviles.
  - *Tira y escribe con tirada común* (Reinos de Tinta, Aquelarre, Raíles del Oeste, Cercado Jurásico, La Gran Gira): una tirada vale para los dos y cada uno la usa en su hoja; se puede mirar la del otro.
  - *Solitarios* (La Cripta, Deriva, El Golpe, Thot, Bola Extra, Amanecer, Parque 9, Hoyo en la Luna, Caravana, Dédalo, El Faro): cada jugador lleva su partida y el marcador las compara.
  - *La Diana*: miras la diana tres segundos, se tapa y tocas la pantalla a ciegas.
- **Hoja (mesa compartida), en el menú de cada juego.** La hoja imprimible en pantalla con zoom. Lápiz, fichas y dados se sincronizan; las reglas las aplicáis vosotros, como en papel. La **tinta privada** solo la ve quien la dibuja.

### La pantalla

En modo reglas nada se desplaza: el tablero ocupa el alto que dejan el marcador y los mandos, en vertical y con el móvil tumbado. Con partida en solitario o de «tira y escribe», tocar el nombre del rival en el marcador enseña su hoja. El botón «?» trae la chuleta de reglas.

## Dibujos

Todas las ilustraciones salen de código propio en `arte/`: `pluma.py` imita tinta de grosor variable, tramas y aguada; `motivos*.py` son las piezas, `tableros.py` los fondos y `portadas.py` las 32 portadas. Para rehacer una: `cd arte && python3 haz.py t 05` (`t` tablero, `s` pieza, `p` portada).

Lo que cambia durante la partida (rutas, vallas, resaltados) lo dibuja `js/mano.js` con el mismo temblor.

Tipografías: Caveat Brush y Patrick Hand, con licencia SIL OFL, incluidas en `fuentes/`.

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
js/auto/*.js        un módulo por juego; comun.js reparte la pantalla, marcos.js adapta solitarios y
                    «tira y escribe», ayuda.js es la chuleta de reglas
js/mano.js          trazos temblorosos dibujados en el momento
img/                dibujos: t tableros, s piezas, p portadas
arte/               código que genera los dibujos
fuentes/            tipografías
hojas/NN.html       las 32 hojas, extraídas de las imprimibles
data/juegos.json    catálogo
vendor/             Trystero 0.27.0 empaquetado (nostr, torrent, ws-relay)
```

Cada juego es un módulo con `init()`, `apply(estado, acción, asiento)` y `render(raíz, estado, api)`, registrado en `js/auto/index.js`. `apply` es determinista: el azar viaja dentro de la acción, para que los dos móviles lleguen al mismo estado.

## Probar en local

```
python3 -m http.server 8000
```

y abrir `http://localhost:8000/?local=1` en dos pestañas del mismo navegador (en una, añade `&yo=b` para que tenga identidad propia). Ese modo no usa red: las pestañas hablan entre sí.
