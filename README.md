# Elexa — sitio

Astro 7 + React 19 (islas), CSS propio, desplegado en Vercel. Las páginas
salen del archivo de Figma
[Web Elexa](https://www.figma.com/design/qVq48vnuCBrticCTv3pmdi/Web-Elexa?node-id=1-3),
página «Pantallas». **Los proyectos y los espacios en alquiler se llenan desde
una base de datos (Supabase)**: agregar, editar o quitar una fila ahí cambia el
sitio solo, sin volver a desplegar.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # salida para Vercel en .vercel/output
npm run check    # tipos
```

## Páginas

| Ruta | Frame de Figma | Contenido | Se genera |
|---|---|---|---|
| `/` | Desktop - 1 | portada | en cada pedido (lee `proyectos`) |
| `/nosotros` | Desktop - 2 | historia, fundador, equipo | en el build |
| `/proyectos` | Desktop - 3 | proyectos abiertos + mapa de anteriores | en cada pedido |
| `/espacios` | Desktop - 4 | espacios en alquiler | en cada pedido |
| `/espacios/{slug}` | Desktop - 5 | ficha de un espacio | en cada pedido |
| `/como-participar` | Desktop - 6 | «Cómo hacer parte»: pasos, «10 minutos con Luis», galería | en el build |
| `/karanis` | Desktop - 7 | landing de Karanis: ubicación con mapa, cifras, marcas, pasos, preguntas (ver `src/data/karanis.ts`) | en el build |
| `/sala` | — | sala del evento virtual de Karanis (ver «La sala del evento virtual») | en el build |
| `/panel` | — | panel del equipo para la sala (con clave) | en el build |

Las que leen la base de datos se arman en el servidor y el CDN de Vercel las
guarda 60 s: un cambio en Supabase se ve en **~1 minuto**.

## Estructura

```
src/
├── pages/                         una por ruta (tabla de arriba) + 404
├── layouts/Base.astro             <html>, metadatos, fuentes, barra clara, pie
├── styles/global.css              tokens de Figma, tipografías, botones, .muescas
├── components/
│   ├── Navbar.astro               barra oscura (portada) y clara (internas), siempre a la vista
│   ├── EncabezadoPagina.astro     título + párrafo de las páginas internas
│   ├── BandaLogos.astro           «Respaldo institucional» / «Marcas que…»
│   ├── Hero, LoQueHacemos, Diferencias, Cifras, Modelo, Libertad, Faq…
│   ├── Galeria.astro              tres marcos (/nosotros y /como-participar)
│   ├── ProyectosAbiertos.astro    portada: lee Supabase y monta la isla ↓
│   ├── CarruselProyectos.tsx      isla: variante 1 / 2 / 3+ y flechas
│   ├── TarjetaProyecto.tsx
│   ├── nosotros/                  Fundador, SobreElexa, Equipo
│   ├── participar/                Pasos, DiezMinutos («10 minutos con Luis»)
│   ├── karanis/                   las secciones propias de /karanis (hero, ubicación,
│   │                              cifras, «Sobre», «Por qué», fachada)
│   ├── radiografia/               Radiografia.tsx (isla de «Libertad»: la radiografía
│   │                              financiera completa), CampoDinero.tsx, radiografia.css
│   ├── proyectos/                 TarjetaProyectoGrande, ProyectosAnteriores,
│   │                              MapaProyectos.tsx (isla del mapa), BandaEspacios
│   └── espacios/                  TarjetaEspacio, FotosEspacio (foto, precio y
│                                  flechas de la ficha), EncabezadoEspacios
├── lib/
│   ├── supabase.ts                la consulta a la API y las URLs de imágenes
│   ├── proyectos.ts  anteriores.ts  espacios.ts   una por tabla
│   ├── negritas.ts                los **tramos en negrita** de las descripciones
│   ├── faq.ts                     lee data/faq.md y data/faq-karanis.md y arma las preguntas
│   ├── forma-hero.ts              la forma del hero (portada y /karanis)
│   ├── radiografia.ts             la aritmética de la radiografía, sus textos y el envío
│   ├── radiografia-pdf.ts         el PDF del resultado (jsPDF, se baja al llegar al final)
│   └── formas.ts                  las tarjetas «con muesca» en CSS (ver el archivo)
└── data/
    ├── site.ts                    enlaces de todo el sitio (un solo lugar)
    ├── radiografia.ts             a dónde van los datos de la radiografía
    ├── equipo.ts                  «Nuestro equipo»
    ├── faq.md                     preguntas frecuentes (texto plano, ver el archivo)
    ├── faq-karanis.md             las de /karanis
    ├── karanis.ts                 dirección, coordenadas, cifras y pilares de /karanis
    ├── sala.ts                    configuración de /sala y /panel (fecha, video, endpoint…)
    └── proyectos.ts  anteriores.ts  espacios.ts   respaldo sin Supabase
src/styles/sala.css  panel.css     hojas propias de /sala y /panel (no usan global.css)
public/img/                        assets exportados de Figma
public/sala-assets/                fotos, logos y tipografía de la sala
supabase/esquema.sql               tablas, permisos, bucket y datos iniciales
supabase/sincronizar-hoja.gs       Apps Script de la hoja «Alquiler Elexa» → `propiedades`
apps-script/Code.gs                Apps Script de «Eventos lanzamientos ELEXA» (salas de Karanis y Florentino)
```

## Base de datos

Tres tablas en Supabase. `proyectos` se edita en Table Editor y tiene las
columnas `orden` (de menor a mayor) y `publicado` (en `false` deja de
mostrarse sin borrarlo); las otras dos las llena cada una su hoja de Google:

| Tabla | Dónde se ve | Columnas propias |
|---|---|---|
| `proyectos` | «Proyectos abiertos» de la portada y tarjetas grandes de `/proyectos` | nombre, descripcion, imagen, imagen_grande, enlace |
| `propiedades_elexa` | mapa y tarjetas de `/proyectos`; la llena la hoja «Propiedades Elexa» (no tiene `orden` ni `publicado`: sale todo, por código) | codigo, nombre_del_proyecto, direccion, categoria, **latitud, longitud**, fotos |
| `propiedades` | `/espacios` y `/espacios/{slug}`; la llena la hoja «Alquiler Elexa» (sale todo, en el orden de la hoja) | id, nombre, barrio, valor, area, amenidades, disponibilidad, fotos, **carpeta**, direccion, latitud, longitud, orden |

Detalles de cada columna, con ejemplos, en los comentarios de
`supabase/esquema.sql`.

En la portada, «Proyectos abiertos» cambia de variante según cuántos haya
publicados: 0 → no sale; 1 → una tarjeta ancha; 2 → dos tarjetas; 3 o más →
carrusel con flechas.

### Puesta en marcha (una vez)

1. Crear un proyecto en [Supabase](https://supabase.com) (el plan gratis alcanza).
2. **SQL Editor** → pegar `supabase/esquema.sql` → **Run**. Crea las tablas,
   las deja de sólo lectura para el público (sólo lo publicado), crea el
   bucket `imagenes` para las fotos y carga el contenido del diseño.
3. **Storage → imagenes → Upload**: subir las fotos de ejemplo con las rutas
   que lista el comentario del principio de `supabase/esquema.sql`.
4. **Project Settings → API Keys / Data API**: copiar la URL y la clave
   pública (`sb_publishable_…`, o la `anon` en proyectos viejos; **nunca** la
   secret / service_role) a:
   - `.env` en local (ver `.env.example`);
   - Vercel → Project Settings → Environment Variables: `SUPABASE_URL` y
     `SUPABASE_KEY`, y volver a desplegar.

Sin esas variables el sitio usa los datos de respaldo de `src/data/`, así que
en local funciona recién clonado.

### Día a día

`proyectos`, desde **Table Editor**. Para las fotos, subirlas al bucket `imagenes`
(una carpeta por tabla: `proyectos/`, `anteriores/`, `espacios/`) y escribir
la ruta en la columna `imagen`, o pegar una URL completa. JPG o WebP de
1200–1800 px de ancho; la forma de la tarjeta la recorta sola.

- **Negritas en la descripción de un proyecto**: el texto entre dos pares de
  asteriscos sale en negrita en la tarjeta de la portada:
  `Edificio mixto de **14 pisos en Normandía.** Participa desde **$120.9 millones.**`
- **Coordenadas del mapa**: en Google Maps, clic derecho sobre el lugar → el
  primer renglón del menú son la latitud y la longitud.
- **Espacios en alquiler**: se editan en la hoja «Alquiler Elexa»; cada
  cambio llega a Supabase solo (Apps Script de `supabase/sincronizar-hoja.gs`)
  y al sitio en un minuto. Para quitar uno, se borra su fila. Cómo se lee
  cada columna (detalle en `src/lib/espacios.ts`):
  - **Valor**: `$3.934.000 + IVA` → la cifra va en grande y «+ IVA» en chico.
  - **Area**: el número solo (`67`); el sitio le agrega «m²».
  - **Parqueadero** / **Ascensor**: `Sí` o `No` («No» no se muestra).
  - **Amenidades**: una por renglón (Alt + Enter dentro de la celda) o
    separadas con punto y coma; cada una sale con su ícono en la ficha.
  - **Fotos**: el enlace de la carpeta de Drive, compartida como «Cualquier
    persona con el enlace». La portada es la foto que se llame `Portada…`
    o, si no hay, la primera por nombre de archivo (nombrarlas `01.jpg`,
    `02.jpg`… para elegir el orden). Una foto nueva en
    la carpeta no edita la hoja: aparece en la revisión de cada hora o con
    el menú **Supabase → Sincronizar ahora**.
  - **Carpeta**: el enlace de la carpeta de Drive del botón **«Fotos y
    documentos»** de la ficha (todo lo que tenga adentro: fotos, PDF, planos),
    compartida como «Cualquier persona con el enlace». Si la celda está
    vacía o no trae un enlace de carpeta de Drive, se usa la carpeta de
    Fotos; si tampoco hay, la ficha no lleva el botón.
    «Compartir», al lado, abre el menú de compartir del teléfono o, en el
    computador, una ventana con WhatsApp, Facebook, X, Telegram y «Copiar
    enlace».
  - La URL de la ficha es el nombre más el principio del ID; si el nombre
    cambia, la dirección vieja redirige a la nueva.
- **Si Supabase no responde**, la página sale igual pero sin esa sección (no
  muestra datos viejos que podrían anunciar algo ya cerrado); el error queda
  en los logs de la función en Vercel.

## Radiografía financiera

La sección «¿Qué tan lejos estás de tu libertad financiera?» (portada y
`/como-participar`) es la radiografía de
[florentino.elexa.com.co/radiografia](https://florentino.elexa.com.co/radiografia)
dentro del sitio: al tocar «Empezar», la sección se convierte en la
radiografía sin salir de la página. Misma aritmética (mismo NPER, mismos
umbrales: da la misma cifra que la de Florentino), pero cada pantalla pregunta
«¿qué tienes?» con fichas y solo abre la casilla de lo que se marca.

- **Leads**: van al mismo Apps Script que la de Florentino y caen en la misma
  hoja «Radiografías», con dos columnas nuevas que el script crea solo:
  `sitio` y `pagina` (para saber que se hizo acá y desde qué página). Igual
  que allá, la fila se crea al pasar el primer paso (etapa «inicio») y se
  completa al ver el resultado (etapa «completo»).
- **También se envía desde `npm run dev`**: esas filas llegan con
  `localhost` en la columna `sitio`, para distinguirlas y borrarlas. Para que
  en local no salga nada, `enviarEnDesarrollo: false` en
  `src/data/radiografia.ts`.
- Sin JavaScript, el botón lleva a la radiografía de Florentino.

## La sala del evento virtual

`/sala` es la sala del lanzamiento virtual de Karanis y `/panel` su panel de
control. Vienen de la sala de Florentino (misma lógica: espera con cuenta
regresiva, acceso con nombre, celular y correo, video, ejercicios, botones de
cierre, tarjeta de enlace, muro de preguntas y moderación); cambian los
textos, los colores (azul de la fachada y amarillo del letrero de los renders)
y las fotos. Son páginas sueltas: no usan `Base.astro` ni `global.css`, llevan
`noindex` y no van en el sitemap.

- **Todo se configura en `src/data/sala.ts`**: fecha y hora, video de
  YouTube, endpoint, destinos de los botones, el enlace que se muestra durante
  el directo y la pregunta del ejercicio.
- **Antes del evento**, completar lo marcado «POR CONFIRMAR» en ese archivo:
  fecha, video (no listado y con «Permitir insertar») y Calendly de Karanis.
- **Una sola hoja para todas las salas de Elexa**: «Eventos lanzamientos
  ELEXA», con un solo Apps Script (`apps-script/Code.gs`) y la misma URL
  `/exec` que la sala de Florentino. Cada proyecto escribe en sus pestañas,
  que llevan el evento al final del nombre («Asistentes - kar lanzamiento»,
  «Preguntas - Flo lista 0 abierta»…). `PROYECTO: 'kar'` en `sala.ts` es lo
  que manda los datos de esta sala a las de Karanis; lo que llega sin
  proyecto (la sala de Florentino no lo manda) va a las de Florentino. El
  panel, el muro, los expulsados y las claves también van por proyecto: el
  panel de Karanis no toca la sala de Florentino.
- **Evento nuevo**: se cambia `evento` del proyecto en `PROYECTOS`
  (`apps-script/Code.gs`), se publica una versión nueva del script y se corre
  `setup` (menú Salas ELEXA). Crea las pestañas vacías con el color del
  proyecto. Los pasos para pegar y publicar el script están al principio del
  archivo.
- **`ENDPOINT` vacío = modo local**: la sala y el panel se hablan sólo dentro
  del mismo navegador (abrir `/sala` y `/panel` en dos pestañas; en el panel
  sirve cualquier clave) y nada se envía a Google.
- **Claves del panel** (propiedades del script): `PANEL_KEY_KAR` ve todo
  (por defecto `karanis2026`) y `MOD_KEY_KAR` sólo modera el chat (por
  defecto `modkaranis2026`). `PANEL_KEY` y `MOD_KEY`, sin sufijo, son las de
  Florentino. Cambiar las de Karanis antes del evento.
- La letra Henderson Sans viene del kit de Typekit de Elexa (`nnu5pnp`): si
  `www.elexa.com.co` no está autorizado en ese kit, sale la fuente del sistema.
  Duna Slab (títulos y cifras) va en `public/sala-assets/fonts/`.

## El mapa de proyectos anteriores

En Figma es una captura de Google Maps; acá es un mapa real (Leaflet con
OpenStreetMap) para que se pueda recorrer y cada proyecto se ubique por sus
coordenadas. Los pines, el panel y las tarjetas son los del diseño. Las
teselas de OpenStreetMap son libres con atribución y pensadas para tráfico
moderado; para un estilo más parecido al del diseño se puede cambiar el
proveedor (MapTiler, Stadia… con su clave) en `TESELAS`, al principio de
`src/components/proyectos/MapaProyectos.tsx`. En el teléfono el mapa no se
arrastra con un dedo (movería la página): se usa con los botones de zoom y
tocando los pines.

## Pendientes del diseño

El archivo de Figma todavía trae marcadores de posición; el sitio los
reproduce tal cual:

- **Proyectos anteriores**: la hoja no trae los datos del panel del diseño
  (área, espacio, ventaja) ni el precio de las tarjetas. De las fotos se usa
  la portada; sin foto, o si no es pública en Drive, sale el símbolo de
  Elexa. El script de la hoja está en `supabase/sincronizar-propiedades-elexa.gs`.
- **Espacios**: el diseño muestra una sola foto por ficha; como la hoja trae
  varias, se pasan con dos flechas en una muesca abajo a la derecha (como la
  de las tarjetas). Los espacios sin fotos salen con el símbolo de Elexa.
- **«Cómo hacer parte»**: sigue marcado en Figma como pendiente el
  «Formulario precalificación, datos y CTA. Testimonios y desarrollados».
- **«Construimos valor, juntos.»**: el diseño la sacó de la portada (quedó
  fuera del lienzo, a la izquierda de «Desktop - 1»). El componente
  `ConstruimosValor.astro` y sus imágenes (`public/img/valor/`) siguen en el
  repo por si vuelve; hoy no se usa en ninguna página.
- **Portada en móvil**: el frame del teléfono («iPhone 13 & 14 - 1») sigue
  con la portada anterior (otro orden, la foto de Luis Felipe en «Lo que
  hacemos» y el video en las preguntas). El sitio sigue al escritorio en
  todos los anchos: el mismo orden, «Lo que hacemos» con el video debajo
  del texto y las preguntas sin video. Las fotos de Luis Felipe
  (`public/img/nosotros/luis-felipe*.webp`, sin `-historia`) quedaron sin
  uso, por si vuelven.
- **Preguntas frecuentes**: en la portada el video pasó a «Lo que hacemos»;
  en /karanis el frame sigue con el video al lado del acordeón (`video` en
  `Faq.astro`). Los dos usan el mismo Short (`VIDEO_ELEXA_ID` en
  `src/data/site.ts`).
- **Textos de «Cómo nos diferenciamos» y de las cifras**: el archivo sigue
  con los anteriores («10 + arrendatarios», «+30», «+7»…); el sitio deja los
  que se actualizaron después.
- **Tono de los textos**: el sitio le habla al visitante de tú y le dice
  «socio» (el botón del mapa es «Quiero ser socio»). Donde el archivo
  todavía trae «usted» (/nosotros, «lo mismo que le ofrecemos a usted», y los
  frames del teléfono), el sitio ya va de tú. En «El modelo» y «Lo que
  hacemos» se corrigieron dos tildes del diseño: «Tu inversión es pasiva» y
  «tú no tienes que hacerlo». Los documentos legales siguen de usted.
- **Cifras en móvil**: los frames del teléfono dicen «+8» años (y en la
  portada ponen esa cifra primero); los de escritorio siguen con «+7» al
  final, y el sitio sigue al escritorio hasta que se unifiquen.
- **Preguntas frecuentes en móvil**: el frame no trae «Agenda tu cita»; el
  sitio lo deja, como en escritorio.
- **Ficha de un espacio en móvil**: el frame no muestra el precio; el sitio
  lo pone en la muesca de la foto, como en escritorio.
- **Enlaces**: los destinos que todavía no existen están en `null` en
  `src/data/site.ts` (Log in, legales…) y se ven pero no navegan. Todos los
  «Agenda tu cita» abren el WhatsApp de Luis con un mensaje ya escrito
  (`AGENDA_URL`); el Calendly (`CITA_LUIS_URL`) queda para «Quiero
  participar» de /karanis y la sala. En
  «Síguenos» del pie, Instagram y YouTube apuntan a los perfiles que nombra
  el diseño (@elexa_real_estate, @luis_inversionista).

## Video del hero

El fondo del hero de la portada es un video en bucle y sin sonido, con un
velo oscuro encima para que el texto blanco se lea en los momentos claros.
Edición entrega dos montajes (H.264, 29,2 s), que quedan como originales en
`public/img/hero/`:

- `Elexa_Hero_Desktop-v3.mp4` (1920 × 1080) →
  `Elexa_Hero_Desktop-v3.webm`, sin sonido, para pantallas de 768 en adelante
  (4 MB, contra 12,7 del original).
- `Elexa_Hero_Mobile-v3.mp4` (1080 × 1920) → `Elexa_Hero_Mobile-v3.webm`,
  bajado a 608 × 1080, para teléfonos (1,8 MB, contra 11,4 del original). Es
  un montaje vertical propio, no un recorte del horizontal: los rótulos
  («01 proyectos inmobiliarios»…) ya vienen ubicados para el formato.
- `Elexa_Hero_Desktop-v3-poster.jpg` y `Elexa_Hero_Mobile-v3-poster.jpg`: el
  primer cuadro de cada uno como imagen fija. Es lo que se ve mientras carga
  y lo único que ven quienes tienen activado «reducir movimiento» en su
  sistema o un iPhone/iPad con iOS anterior a 17.4 (no leen WebM; no hay
  versión MP4 a propósito). Va en un `<picture>` debajo del video, porque el
  atributo `poster` no deja elegir imagen por tamaño de pantalla.

`-v3` es la versión que entregó edición el 17 dic 2026 y reemplaza a la `-v2`
(4 dic), cuyos archivos y originales se borraron. Como aquella, arranca en el
fondo oscuro donde aparece «01 proyectos inmobiliarios», sin fundido, y
cierra con un fundido a negro de unos 13 cuadros, así que se generó con
`N=0`: el video arranca en su cuadro 0, que es el del póster. La primera
versión abría con 15 cuadros de fundido desde negro, que se pasaban al final
(`N=15`) para que el video arrancara en un cuadro con imagen igual al póster
y el paso del póster al video no se notara.

Para cambiar el video, generar los cuatro archivos con
[ffmpeg](https://ffmpeg.org) desde los originales y ajustar `N` a los
cuadros de fundido desde negro con que abran (si no abren con fundido,
`N=0`: no se rota nada). Conviene usar nombres nuevos (`-v4`…) y cambiar las
rutas en `src/components/Hero.astro`:
`/img/*` se guarda un día en el navegador (ver `astro.config.mjs`), así que
con el mismo nombre algunos seguirían viendo el anterior. VBR de dos pasadas
con un promedio fijo y no CRF: las tomas aéreas tienen mucho detalle y a
CRF 40 el de escritorio pesaba 9 MB.

```bash
VD=Elexa_Hero_Desktop-v3.mp4; VM=Elexa_Hero_Mobile-v3.mp4; N=0; V=v3
# Con N=0 el filtro pasa el video tal cual (trim=end_frame=0 daría un tramo vacío).
ROT="[0:v]null"
[ $N -gt 0 ] && ROT="[0:v]split[a][b];[a]trim=start_frame=$N,setpts=PTS-STARTPTS[x];[b]trim=end_frame=$N,setpts=PTS-STARTPTS[y];[x][y]concat=n=2:v=1:a=0"
VP9="-an -c:v libvpx-vp9 -pix_fmt yuv420p -row-mt 1 -deadline good -cpu-used 2 -g 150"
D="$VP9 -b:v 1100k -maxrate 2200k -bufsize 4400k -tile-columns 2 -passlogfile d"   # escritorio
M="$VP9 -b:v 500k -maxrate 1000k -bufsize 2000k -tile-columns 0 -passlogfile m"    # teléfonos
ESCALA="scale=608:1080:flags=lanczos"

# -an (en $VP9) y -map "[v]" dejan afuera el sonido, si el original lo trae.
ffmpeg -y -i $VD -filter_complex "$ROT[v]" -map "[v]" $D -pass 1 -f null -
ffmpeg -y -i $VD -filter_complex "$ROT[v]" -map "[v]" $D -pass 2 Elexa_Hero_Desktop-$V.webm
ffmpeg -y -i $VM -filter_complex "$ROT,$ESCALA[v]" -map "[v]" $M -pass 1 -f null -
ffmpeg -y -i $VM -filter_complex "$ROT,$ESCALA[v]" -map "[v]" $M -pass 2 Elexa_Hero_Mobile-$V.webm

# Pósters: el cuadro N de cada original. Con mozjpeg (sharp, que ya está en
# el proyecto) pesan la mitad que con el JPEG de ffmpeg a la misma calidad.
ffmpeg -y -i $VD -vf "select=eq(n\,$N)" -frames:v 1 pd.png
ffmpeg -y -i $VM -vf "select=eq(n\,$N),$ESCALA" -frames:v 1 pm.png
node -e "const s=require('sharp'),o={quality:60,mozjpeg:true};
s('pd.png').jpeg(o).toFile('Elexa_Hero_Desktop-$V-poster.jpg');
s('pm.png').jpeg(o).toFile('Elexa_Hero_Mobile-$V-poster.jpg')"
```

## Video de «Lo que hacemos»

El Short «¿Qué hacemos en Elexa?» (al lado de «Lo que hacemos» en la portada
y en las preguntas frecuentes de /karanis) no se incrusta desde YouTube: se
sirve desde `public/img/video-elexa/` para que corra en bucle sin la barra
del título ni el botón de reproducir encima, con un botón propio de sonido
(`src/components/VideoElexa.astro`; la ruta y el título, en `VIDEO_ELEXA` de
`src/data/site.ts`). Son tres archivos, a 720 × 1280 (el recuadro mide como
mucho 413 × 734):

- `que-hacemos-en-elexa.webm`: VP9 + Opus, el que usan casi todos.
- `que-hacemos-en-elexa.mp4`: H.264 + AAC, sólo para iPhone/iPad con iOS
  anterior a 17.4, que no leen WebM. A diferencia del hero, acá el video es el
  contenido y no alcanza con el póster.
- `que-hacemos-en-elexa-poster.webp`: el primer cuadro, lo que se ve mientras
  carga. No es la miniatura de YouTube («QUÉ HACEMOS EN ELEXA»), que no
  aparece en el video: así el paso del póster al video no se nota.

Para cambiarlo, bajar el Short con [yt-dlp](https://github.com/yt-dlp/yt-dlp)
(o pedirle el archivo a edición), generar los tres con ffmpeg y, si cambia
el nombre, actualizar `VIDEO_ELEXA` (`/img/*` se guarda un día en el
navegador, así que conviene un nombre nuevo).

```bash
yt-dlp -f "bv*+ba/b" --merge-output-format mp4 -o short.mp4 "https://www.youtube.com/shorts/q_zfAW0HH6k"
# Intermedio a 720 × 1280, para decodificar el original (AV1 en 4K) una sola vez.
ffmpeg -y -i short.mp4 -vf "scale=720:1280:flags=lanczos" -c:v libx264 -preset veryfast -crf 6 -pix_fmt yuv420p -c:a copy mid.mkv

VP9="-c:v libvpx-vp9 -pix_fmt yuv420p -row-mt 1 -deadline good -cpu-used 2 -g 150 -b:v 600k -maxrate 1200k -bufsize 2400k -tile-columns 1 -passlogfile s"
ffmpeg -y -i mid.mkv $VP9 -an -pass 1 -f null -
ffmpeg -y -i mid.mkv $VP9 -pass 2 -c:a libopus -b:a 96k que-hacemos-en-elexa.webm
ffmpeg -y -i mid.mkv -c:v libx264 -preset slow -crf 25 -profile:v high -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart que-hacemos-en-elexa.mp4

ffmpeg -y -i mid.mkv -vf "select=eq(n\,0)" -frames:v 1 poster.png
node -e "require('sharp')('poster.png').webp({quality:70}).toFile('que-hacemos-en-elexa-poster.webp')"
```

## Equipo

`src/data/equipo.ts`. Cada foto es la tarjeta exportada de Figma (con la forma
y el degradado ya aplicados) en WebP en `public/img/equipo/`.

## Responsive

Desde 1240 px el sitio sigue los frames de escritorio (1440). Bajo 768 sigue
la página «Mobile» del archivo (303:4413): un frame de 390 por página
(«iPhone 13 & 14 - 1» a «- 6») y la barra móvil («Navbar mobile», 303:6266),
con los estilos de texto Elexa/Mobile/…. Los frames traen arriba la barra de
estado del teléfono (63 de alto): en el sitio todo queda 52 px más arriba que
en Figma, con la barra de Elexa a 12 del borde. Cuando el diseño muestra
menos elementos que los datos (tres personas del equipo, dos espacios…) es
una muestra: el sitio muestra todos.

Entre 768 y 1240 (tablet) no hay frame: se usan las piezas móviles un poco
más holgadas (la barra con menú, el hero móvil, carruseles que se deslizan).

Las tarjetas «con muesca» que cambian de proporción en el teléfono llevan dos
formas en variables propias (`--mascara-escritorio` / `--mascara-movil` o
similares) y el CSS elige cuál según el ancho; ver `src/lib/formas.ts`.
