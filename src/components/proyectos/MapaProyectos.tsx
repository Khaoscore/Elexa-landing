/* «Proyectos anteriores»: el mapa, el panel del proyecto elegido y las
   tarjetas de debajo (/proyectos, frame "Desktop - 3").

   En Figma el mapa es una captura de Google Maps (Rectangle 16, 1352 × 978)
   con pines de Elexa encima y la instrucción «Desplazate en el mapa y haz
   click en el proyecto que quieres conocer». Para que eso funcione con los
   35 proyectos repartidos por la ciudad, acá es un mapa de verdad (Mapbox en
   3D con los colores de Elexa y de la bandera de Cali, o Leaflet de
   respaldo; ver src/lib/mapa.ts) y cada proyecto se ubica por latitud y
   longitud desde la hoja «Propiedades Elexa» (tabla `propiedades_elexa`).
   Los pines, el panel y las tarjetas son los del diseño:

   · pin elegido — «Group 12» (85 × 110, con sombra) con el símbolo encima, un
     punto morado donde está el proyecto y su nombre debajo;
   · los demás  — «Group 13» (64 × 83), más chico;
   · panel — «Frame 87» (59:2690, 613 × 876, blanco) a 22 del borde del mapa:
     buscador; la portada con la etiqueta «Proyecto abierto» y flechas a los
     costados que pasan al proyecto anterior o siguiente (todos, en el orden
     de las tarjetas); nombre y dirección; las características («Esquinero»,
     «Con ascensor») y los tres datos (Área, Espacio, Ventaja). Lo que la
     hoja no trae no sale: sin características va la categoría en su lugar;
   · tarjetas — «Cards» (118:702): 264 × 353 en gris, a 11 entre sí. La del
     proyecto elegido va en el morado oscuro de la web (brand/500; el diseño
     la trae en ink/400) y un 12 % más grande (296.5 × 397), con el
     botón de borde blanco; las normales se montan 28 sobre el borde de abajo
     del mapa y la elegida, 50. «Ver proyecto» elige ese proyecto en el mapa.
     La fila no muestra barra de desplazamiento: se corre con dos flechas a
     los costados, arrastrando con el dedo o arrastrando con el mouse.

   Si un proyecto no tiene foto, o no carga, en su lugar va el símbolo de
   Elexa sobre un fondo de marca.

   Los proyectos con marca propia (Proyecto e, Florentino; ver
   src/data/marcas.ts) cambian el pin de Elexa por el suyo, llevan su sello
   sobre la foto (en la tarjeta y en el panel) y sus colores en el nombre,
   el botón y la etiqueta; su tarjeta elegida va en su tono oscuro.

   En el teléfono («iPhone 13 & 14 - 3», 303:4780) no hay buscador: el panel es
   la ficha flotante «Frame 87» (342 × 336) encima de la parte de abajo del
   mapa, con una × que la cierra (se vuelve a abrir al elegir otro proyecto),
   y las tarjetas («Cards», 303:4904) son las mismas al 84 %, en una fila que
   se desliza debajo del panel gris.

   El mapa se arma recién en el navegador (dentro del efecto): las
   bibliotecas tocan `window`. Antes de eso es un fondo gris y el panel y las
   tarjetas ya están en el HTML. */
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { ProyectoAnterior } from '../../lib/anteriores';
import type { Marca } from '../../data/marcas';
import { distancia } from '../../lib/coordenadas';
import { crearMapa, type Mapa } from '../../lib/mapa';
import { nombreParaPixel } from '../../lib/pixel';
import './mapa.css';

type Props = { proyectos: ProyectoAnterior[] };

/* El zoom al elegir un proyecto, en la escala de Mapbox (ver mapa.ts): se
   ven la manzana y los edificios en 3D alrededor. */
const ZOOM = 15.8;
/* Inclinado, para que se vean los edificios en 3D. */
const INCLINACION = 50;

/* El panel tapa la parte izquierda del mapa en escritorio: el punto elegido
   se centra en lo que queda a la derecha. En el teléfono la ficha tapa la
   parte de abajo: se centra en lo que queda arriba. */
const PANEL_ENCIMA = '(min-width: 1024px)';
/* Lo que tapa la barra fija arriba de la pantalla (21 + 80 en escritorio). */
const BARRA = 101;
const FICHA_ABAJO = '(max-width: 767px)';
/* La ficha del teléfono se sale 17 por debajo del mapa (ver mapa.css). */
const FICHA_AFUERA = 17;

/* La vista inicial encuadra los proyectos a menos de esto (en metros) del
   centro, la mediana de todos: Cali. Los de otras ciudades (Cota, Sabaneta…)
   alejarían el mapa hasta encimar todos los pines de la ciudad; se llega a
   ellos alejando, buscándolos o con «Ver proyecto». */
const RADIO_INICIAL = 15000;

/* El recorrido automático pasa al proyecto siguiente cada tanto (el vuelo
   del mapa dura un segundo o dos de este tiempo). */
const PASO = 6000;

/* Los filtros: «Todos», una por categoría de la hoja y «Abiertos». */
const TODOS = '';
const ABIERTOS = 'abiertos';
const categoria = (c: string) => `categoria:${c}`;
const pasaFiltro = (p: ProyectoAnterior, filtro: string) =>
  filtro === TODOS || (filtro === ABIERTOS ? p.abierto : categoria(p.categoria) === filtro);

const mediana = (valores: number[]) => [...valores].sort((a, b) => a - b)[Math.floor(valores.length / 2)];

const normalizar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

/* Con marca propia, su pin entero (un solo SVG con la forma del de Elexa)
   en el lugar del de Elexa: mismo tamaño y misma punta, así el ancla no
   cambia. */
function htmlPin(proyecto: ProyectoAnterior, elegido: boolean): string {
  const marca = proyecto.marca;
  /* Para encontrar el pin desde su tarjeta (ver `resaltarPin`). */
  const id = `data-pin="${escapar(proyecto.id)}"`;
  if (marca && elegido) {
    return `
      <span class="pin pin--elegido pin--marca" ${id}>
        <img class="pin__marca" src="${escapar(marca.pin)}" alt="" width="85" height="111">
        <img class="pin__punto" src="/img/mapa/punto.svg" alt="" width="40" height="40">
        <span class="pin__etiqueta">${escapar(proyecto.nombre)}</span>
      </span>`;
  }
  if (marca) {
    return `
      <span class="pin pin--chico pin--marca" ${id}>
        <img class="pin__marca" src="${escapar(marca.pin)}" alt="" width="64" height="83">
      </span>`;
  }
  if (elegido) {
    return `
      <span class="pin pin--elegido" ${id}>
        <img class="pin__cuerpo" src="/img/mapa/pin-grande.svg" alt="" width="117" height="143">
        <img class="pin__logo" src="/img/mapa/pin-grande-simbolo.svg" alt="" width="44" height="33">
        <img class="pin__punto" src="/img/mapa/punto.svg" alt="" width="40" height="40">
        <span class="pin__etiqueta">${escapar(proyecto.nombre)}</span>
      </span>`;
  }
  return `
    <span class="pin pin--chico" ${id}>
      <img class="pin__circulo" src="/img/mapa/pin-circulo.svg" alt="" width="64" height="64">
      <img class="pin__punta" src="/img/mapa/pin-punta.svg" alt="" width="40" height="26">
      <img class="pin__relleno" src="/img/mapa/pin-relleno.svg" alt="" width="58" height="58">
      <img class="pin__simbolo" src="/img/mapa/pin-simbolo.svg" alt="" width="33" height="25">
    </span>`;
}

function escapar(texto: string) {
  return texto.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/* Los colores de la marca como variables, para mapa.css (`--marca`…). */
const estiloMarca = (marca: Marca | null) =>
  marca
    ? ({
        '--marca': marca.principal,
        '--marca-hover': marca.hover,
        '--marca-oscuro': marca.oscuro,
        '--marca-sobre': marca.sobre,
      } as CSSProperties)
    : undefined;

/* Los tres datos del diseño que trae la hoja, con su título. */
const datosDe = (p: ProyectoAnterior) =>
  (
    [
      ['Área', p.area],
      ['Espacio', p.espacio],
      ['Ventaja', p.ventaja],
    ] as const
  ).filter(([, valor]) => valor);

/* Una foto del proyecto o, si la hoja no trae o no carga (una foto de Drive
   que no está compartida con «Cualquier persona con el enlace»), el símbolo
   sobre fondo de marca. */
function Foto({
  className,
  foto,
  sizes,
}: {
  className: string;
  foto: ProyectoAnterior['foto'];
  sizes: string;
}) {
  const [fallo, setFallo] = useState(false);
  const img = useRef<HTMLImageElement>(null);

  /* Si falló antes de que React tomara la página, el onError ya pasó. */
  useEffect(() => {
    if (img.current?.complete && !img.current.naturalWidth) setFallo(true);
  }, []);

  if (foto && !fallo) {
    return (
      <img
        ref={img}
        className={className}
        src={foto.src}
        srcSet={foto.srcset}
        sizes={foto.srcset && sizes}
        alt=""
        loading="lazy"
        /* Drive (lh3.googleusercontent.com) limita las fotos que se piden
           desde otras páginas: con muchas seguidas contesta 429 en vez de la
           foto, y en las pruebas lo hacía con Referer http://localhost y no
           sin Referer. */
        referrerPolicy="no-referrer"
        onError={() => setFallo(true)}
      />
    );
  }
  return (
    <div className={`${className} sin-foto`}>
      <img src="/img/marca/simbolo-morado.svg" alt="" width="22" height="24" />
    </div>
  );
}

/* La portada del panel, con la etiqueta «Proyecto abierto» y los botones
   redondos de 74 de «Proyectos abiertos» adentro, en los bordes, a media
   altura. Pasan al proyecto anterior o al siguiente entre todos los de la
   fila de tarjetas (los que deja la búsqueda), en su orden, igual que tocar
   su pin. En el primero la de atrás se pinta gris (neutral/300) y queda
   deshabilitada; en el último, la de adelante.

   No se vuelve a montar al cambiar de proyecto (sólo la foto): así la
   flecha conserva el foco y con el teclado se sigue avanzando. */
function Portada({
  proyecto,
  anterior,
  siguiente,
  alElegir,
}: {
  proyecto: ProyectoAnterior;
  anterior: ProyectoAnterior | null;
  siguiente: ProyectoAnterior | null;
  alElegir: (p: ProyectoAnterior) => void;
}) {
  return (
    <div className="mapa__galeria">
      <Foto
        key={proyecto.id}
        className="mapa__foto"
        foto={proyecto.foto}
        sizes="(min-width: 1240px) 562px, (min-width: 1024px) 352px, 100vw"
      />
      {proyecto.marca && <img className="mapa__sello" src={proyecto.marca.sello} alt="" width="56" height="56" />}
      {proyecto.abierto && <span className="mapa__abierto display">Proyecto abierto</span>}
      {/* Si está abierto, lleva a su página (la de su «Ver proyecto» en
          «Proyectos abiertos»), con el mismo evento del píxel. */}
      {proyecto.enlace && (
        <a
          className="btn mapa__invertir"
          href={proyecto.enlace}
          {...(/^https?:\/\//.test(proyecto.enlace) ? { target: '_blank', rel: 'noopener' } : {})}
          data-pixel="ViewContent"
          data-pixel-nombre={nombreParaPixel(proyecto.nombre)}
          data-pixel-categoria="proyectos"
        >
          Quiero invertir aquí
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </a>
      )}
      {(anterior || siguiente) && (
        <>
          <FlechaProyecto sentido="atras" destino={anterior} alElegir={alElegir} />
          <FlechaProyecto sentido="adelante" destino={siguiente} alElegir={alElegir} />
        </>
      )}
    </div>
  );
}

function FlechaProyecto({
  sentido,
  destino,
  alElegir,
}: {
  sentido: 'atras' | 'adelante';
  destino: ProyectoAnterior | null;
  alElegir: (p: ProyectoAnterior) => void;
}) {
  const texto = sentido === 'atras' ? 'Proyecto anterior' : 'Proyecto siguiente';
  return (
    <button
      type="button"
      className={`mapa__foto-flecha mapa__foto-flecha--${sentido}`}
      aria-label={destino ? `${texto}: ${destino.nombre}` : texto}
      disabled={!destino}
      onClick={() => destino && alElegir(destino)}
    >
      <img
        src={destino ? '/img/iconos/flecha-activa.svg' : '/img/iconos/flecha-inactiva.svg'}
        alt=""
        width="40"
        height="40"
      />
    </button>
  );
}

/* ============================== FILA DE TARJETAS ============================== */

/* Margen para no quedar a un píxel del final por redondeo del scroll. */
const TOLERANCIA = 2;
/* Lo que hay que correr el mouse con el botón apretado para que cuente como
   arrastre y no como clic en «Ver proyecto». */
const UMBRAL_ARRASTRE = 6;
/* Al soltar rápido, la fila sigue de largo lo que recorrería en este tiempo
   (ms) a esa velocidad, y encaja en la tarjeta siguiente. */
const INERCIA = 250;
const VELOCIDAD_MINIMA = 0.15; // px/ms

const sinAnimacion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const entre = (valor: number, min: number, max: number) => Math.min(Math.max(valor, min), max);

/* El scroll que pone cada tarjeta en su lugar de encaje (scroll-snap-align:
   start, contando el scroll-padding). Las últimas pueden quedar más allá del
   final de la pista: quien las use las recorta. */
function encajes(pista: HTMLElement): number[] {
  const relleno = parseFloat(getComputedStyle(pista).scrollPaddingLeft) || 0;
  const borde = pista.getBoundingClientRect().left;
  return [...pista.children].map((tarjeta) => pista.scrollLeft + tarjeta.getBoundingClientRect().left - borde - relleno);
}

/* La pista de tarjetas: sin barra, con flechas y arrastrable. Con el dedo el
   arrastre es el scroll nativo; con el mouse lo hace este hook. */
function usePista(cantidad: number) {
  const pista = useRef<HTMLUListElement>(null);
  /* Antes de medir (en el HTML del servidor) se asume el principio de la
     fila: se puede avanzar y no retroceder. */
  const [puede, setPuede] = useState({ atras: false, adelante: cantidad > 1 });

  useEffect(() => {
    const el = pista.current;
    if (!el) return;
    const medir = () => {
      const fin = el.scrollWidth - el.clientWidth;
      setPuede({ atras: el.scrollLeft > TOLERANCIA, adelante: el.scrollLeft < fin - TOLERANCIA });
    };
    medir();
    el.addEventListener('scroll', medir, { passive: true });
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => {
      el.removeEventListener('scroll', medir);
      observador.disconnect();
    };
  }, [cantidad]);

  /* Arrastre con el mouse. Mientras dura, el scroll-snap se apaga para que la
     fila siga al puntero; al soltar, la fila termina de correrse hasta una
     tarjeta (la siguiente en el sentido en que iba, o la más cercana si se
     soltó quieta) y recién ahí se vuelve a encender. */
  useEffect(() => {
    const el = pista.current;
    if (!el) return;

    let inicio: { x: number; scroll: number; puntero: number } | null = null;
    let arrastra = false;
    let velocidad = 0;
    let ultimo = { x: 0, t: 0 };
    let espera = 0;
    let tragarClic = false;

    const encender = () => {
      window.clearTimeout(espera);
      el.removeEventListener('scrollend', encender);
      el.style.scrollSnapType = '';
    };

    const bajar = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      inicio = { x: e.clientX, scroll: el.scrollLeft, puntero: e.pointerId };
    };

    const mover = (e: PointerEvent) => {
      if (!inicio || e.pointerId !== inicio.puntero) return;
      /* Se soltó el botón afuera de la ventana sin llegar a arrastrar. */
      if (!(e.buttons & 1)) {
        inicio = null;
        return;
      }
      if (!arrastra) {
        if (Math.abs(e.clientX - inicio.x) < UMBRAL_ARRASTRE) return;
        arrastra = true;
        encender();
        el.style.scrollSnapType = 'none';
        el.setPointerCapture(e.pointerId);
        el.classList.add('mapa__tarjetas--arrastrando');
        window.getSelection()?.removeAllRanges();
        /* Arranca desde acá: si la fila todavía se estaba corriendo, no salta. */
        inicio = { ...inicio, x: e.clientX, scroll: el.scrollLeft };
        velocidad = 0;
        ultimo = { x: e.clientX, t: e.timeStamp };
      }
      const dt = e.timeStamp - ultimo.t;
      if (dt > 0) velocidad = 0.8 * velocidad + 0.2 * ((ultimo.x - e.clientX) / dt);
      ultimo = { x: e.clientX, t: e.timeStamp };
      el.scrollLeft = inicio.scroll - (e.clientX - inicio.x);
    };

    const soltar = (e: PointerEvent) => {
      if (!inicio || e.pointerId !== inicio.puntero) return;
      inicio = null;
      if (!arrastra) return;
      arrastra = false;
      el.classList.remove('mapa__tarjetas--arrastrando');
      /* El clic que sigue al soltar no es un «Ver proyecto». */
      tragarClic = true;
      window.setTimeout(() => (tragarClic = false));

      /* Quieto un rato antes de soltar: sin inercia. */
      if (e.timeStamp - ultimo.t > 100) velocidad = 0;
      const fin = el.scrollWidth - el.clientWidth;
      const puntos = encajes(el).map((p) => entre(p, 0, fin));
      const actual = el.scrollLeft;
      /* Un tirón muy fuerte no recorre más de lo que se ve de la fila. */
      const lanzado = actual + entre(velocidad * INERCIA, -el.clientWidth, el.clientWidth);
      let destino: number;
      if (velocidad > VELOCIDAD_MINIMA) {
        destino = puntos.find((p) => p >= lanzado && p > actual + 1) ?? fin;
      } else if (velocidad < -VELOCIDAD_MINIMA) {
        destino = [...puntos].reverse().find((p) => p <= lanzado && p < actual - 1) ?? 0;
      } else {
        destino = puntos.reduce((a, b) => (Math.abs(b - actual) < Math.abs(a - actual) ? b : a), puntos[0] ?? actual);
      }

      if (Math.abs(destino - actual) < 1) {
        encender();
        return;
      }
      /* Por si el navegador no avisa cuándo terminó (scrollend). */
      el.addEventListener('scrollend', encender);
      espera = window.setTimeout(encender, 1500);
      el.scrollTo({ left: destino, behavior: sinAnimacion() ? 'auto' : 'smooth' });
    };

    const clic = (e: MouseEvent) => {
      if (!tragarClic) return;
      e.stopPropagation();
      e.preventDefault();
    };
    /* Sin esto, arrastrar desde una foto la arrastra a ella. */
    const noArrastrarImagen = (e: DragEvent) => e.preventDefault();

    el.addEventListener('pointerdown', bajar);
    el.addEventListener('pointermove', mover);
    el.addEventListener('pointerup', soltar);
    el.addEventListener('pointercancel', soltar);
    el.addEventListener('click', clic, true);
    el.addEventListener('dragstart', noArrastrarImagen);
    return () => {
      encender();
      el.removeEventListener('pointerdown', bajar);
      el.removeEventListener('pointermove', mover);
      el.removeEventListener('pointerup', soltar);
      el.removeEventListener('pointercancel', soltar);
      el.removeEventListener('click', clic, true);
      el.removeEventListener('dragstart', noArrastrarImagen);
    };
  }, []);

  /* Cada flecha corre la fila las tarjetas que se ven enteras (al menos una):
     de a cinco en una pantalla ancha. */
  const correr = (sentido: 1 | -1) => {
    const el = pista.current;
    const tarjeta = el?.firstElementChild;
    if (!el || !tarjeta) return;
    const estilo = getComputedStyle(el);
    const espacio = parseFloat(estilo.columnGap) || 0;
    const relleno = (parseFloat(estilo.scrollPaddingLeft) || 0) + (parseFloat(estilo.scrollPaddingRight) || 0);
    const paso = tarjeta.getBoundingClientRect().width + espacio;
    const porVista = Math.max(1, Math.floor((el.clientWidth - relleno + espacio + 1) / paso));

    const puntos = encajes(el);
    const actual = el.scrollLeft;
    const indice = puntos.reduce((a, p, i) => (Math.abs(p - actual) < Math.abs(puntos[a] - actual) ? i : a), 0);
    const destino = puntos[entre(indice + sentido * porVista, 0, puntos.length - 1)];
    el.scrollTo({
      left: entre(destino, 0, el.scrollWidth - el.clientWidth),
      behavior: sinAnimacion() ? 'auto' : 'smooth',
    });
  };

  return { pista, puede, correr };
}

type FlechaProps = {
  sentido: 'atras' | 'adelante';
  activa: boolean;
  controla: string;
  onClick: () => void;
};

/* Los botones redondos del carrusel de «Proyectos abiertos». La de atrás es
   la misma flecha girada; la que no tiene a dónde ir se esconde. */
function Flecha({ sentido, activa, controla, onClick }: FlechaProps) {
  return (
    <button
      type="button"
      className={`mapa__flecha mapa__flecha--${sentido}`}
      aria-label={sentido === 'atras' ? 'Proyectos anteriores' : 'Más proyectos'}
      aria-controls={controla}
      disabled={!activa}
      onClick={onClick}
    >
      <img src="/img/iconos/flecha-activa.svg" alt="" width="40" height="40" />
    </button>
  );
}

export default function MapaProyectos({ proyectos }: Props) {
  /* Arranca en un proyecto abierto, como el diseño; si no hay, en el primero. */
  const [elegidoId, setElegidoId] = useState((proyectos.find((p) => p.abierto) ?? proyectos[0])?.id ?? '');
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState(TODOS);
  const [listo, setListo] = useState(false);
  /* Sólo cuenta en el teléfono: la × cierra la ficha flotante. */
  const [fichaAbierta, setFichaAbierta] = useState(true);

  /* El recorrido automático: encendido de entrada (salvo con «reducir
     movimiento»), corre sólo con el mapa a la vista y se queda quieto
     mientras el mouse está sobre la ficha, los filtros o las tarjetas. */
  const [recorrido, setRecorrido] = useState(true);
  const [aLaVista, setALaVista] = useState(false);
  const [retenido, setRetenido] = useState(false);

  const zona = useRef<HTMLDivElement>(null);
  const seccion = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const mapa = useRef<Mapa | null>(null);
  /* Los ids de los pines que están puestos en el mapa. */
  const puestos = useRef(new Set<string>());
  /* El alto de la ficha la última vez que se vio: cerrada mide 0, y al
     reabrirla hay que centrar contando lo que va a tapar. */
  const altoFicha = useRef(0);

  /* Las categorías van sólo si hay más de una (con una sola, «Todos» y la
     categoría serían lo mismo); «Abiertos», si hay alguno. */
  const filtros = useMemo(() => {
    const cuenta = new Map<string, number>();
    for (const p of proyectos) if (p.categoria) cuenta.set(p.categoria, (cuenta.get(p.categoria) ?? 0) + 1);
    const lista = [{ id: TODOS, texto: 'Todos', cantidad: proyectos.length }];
    if (cuenta.size > 1) {
      for (const [c, n] of [...cuenta].sort((a, b) => b[1] - a[1])) lista.push({ id: categoria(c), texto: c, cantidad: n });
    }
    const abiertos = proyectos.filter((p) => p.abierto).length;
    if (abiertos) lista.push({ id: ABIERTOS, texto: 'Abiertos', cantidad: abiertos });
    return lista;
  }, [proyectos]);

  const visibles = useMemo(() => {
    const q = normalizar(busqueda.trim());
    return proyectos.filter(
      (p) => pasaFiltro(p, filtro) && (!q || normalizar(`${p.nombre} ${p.direccion} ${p.categoria}`).includes(q)),
    );
  }, [busqueda, filtro, proyectos]);

  /* El centro de la vista inicial: la mediana de todos (Cali). */
  const centro = useMemo(
    () => ({ latitud: mediana(proyectos.map((p) => p.latitud)), longitud: mediana(proyectos.map((p) => p.longitud)) }),
    [proyectos],
  );

  const elegido = visibles.find((p) => p.id === elegidoId) ?? visibles[0] ?? null;

  const pistaId = useId();
  const { pista, puede, correr } = usePista(visibles.length);

  /* La tarjeta del elegido se trae a la vista dentro de la fila (sólo la
     fila, no la página): al cargar, de una; después, deslizándose, por
     ejemplo al tocar un pin del mapa. */
  const primeraVez = useRef(true);
  useEffect(() => {
    const el = pista.current;
    const tarjeta = el?.querySelector<HTMLElement>('.anterior--elegido');
    if (!el || !tarjeta) return;
    const destino = tarjeta.offsetLeft - (el.clientWidth - tarjeta.offsetWidth) / 2;
    el.scrollTo({
      left: entre(destino, 0, el.scrollWidth - el.clientWidth),
      behavior: primeraVez.current || sinAnimacion() ? 'auto' : 'smooth',
    });
    primeraVez.current = false;
  }, [elegido?.id]);

  /* Lo que tapa el panel: a la izquierda en escritorio, abajo en el teléfono
     (si la ficha está abierta). */
  const tapado = (abierta = fichaAbierta) => {
    const ancho = panel.current && window.matchMedia(PANEL_ENCIMA).matches ? panel.current.offsetWidth + 22 : 0;
    if (panel.current?.offsetHeight) altoFicha.current = panel.current.offsetHeight;
    const alto =
      abierta && window.matchMedia(FICHA_ABAJO).matches ? Math.max(altoFicha.current - FICHA_AFUERA, 0) : 0;
    return { ancho, alto };
  };

  /* Centra un punto en la parte visible del mapa (a la derecha del panel o
     encima de la ficha). */
  const centrar = (p: ProyectoAnterior, animar = true, abierta = fichaAbierta) => {
    const m = mapa.current;
    if (!m) return;
    const { ancho, alto } = tapado(abierta);
    m.centrar(p, Math.max(m.zoom(), ZOOM), { izquierda: ancho, abajo: alto, arriba: 0, derecha: 0 }, animar);
  };

  /* Encuadra los de la lista que quedan en Cali (a menos de RADIO_INICIAL
     del centro); con uno solo o ninguno, centra el primero. Al arrancar con
     todos y al cambiar de filtro con los que pasan. */
  const encuadrar = (lista: ProyectoAnterior[]) => {
    const m = mapa.current;
    if (!m || !lista.length) return;
    const cerca = lista.filter((p) => distancia(centro, p) <= RADIO_INICIAL);
    if (cerca.length > 1) {
      const { ancho, alto } = tapado();
      m.encuadrar(cerca, { izquierda: ancho ? ancho + 38 : 40, arriba: 140, derecha: 60, abajo: alto + 120 }, ZOOM);
    } else {
      centrar(cerca[0] ?? lista[0], false);
    }
  };

  /* Crea el mapa una sola vez. */
  useEffect(() => {
    let cancelado = false;
    const contenedor = lienzo.current;
    if (!contenedor || !proyectos.length) return;

    crearMapa(contenedor, {
      centro,
      zoom: 12,
      inclinacion: INCLINACION,
      /* En el teléfono la ficha tapa la esquina de abajo, donde van los
         créditos: ahí suben a la de arriba a la izquierda. */
      creditosArriba: window.matchMedia(FICHA_ABAJO).matches,
    }).then((m) => {
      if (cancelado) return m.destruir();
      mapa.current = m;

      /* De lejos los pines chicos se encogen (ver mapa.css): en el norte de
         Cali hay varios a pocas cuadras y a tamaño completo se tapan. */
      m.alCambiarZoom((zoom) => contenedor.classList.toggle('mapa__lienzo--lejos', zoom < ZOOM - 1));

      encuadrar(proyectos);
      contenedor.classList.toggle('mapa__lienzo--lejos', m.zoom() < ZOOM - 1);
      setListo(true);
    });
    return () => {
      cancelado = true;
      mapa.current?.destruir();
      mapa.current = null;
      puestos.current.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Pinta los pines: el elegido grande, el resto chicos; los que no pasan el
     filtro de búsqueda se sacan. */
  useEffect(() => {
    const m = mapa.current;
    if (!listo || !m) return;

    for (const id of puestos.current) {
      if (!visibles.some((p) => p.id === id)) {
        m.quitarPin(id);
        puestos.current.delete(id);
      }
    }

    for (const p of visibles) {
      const esElegido = p.id === elegido?.id;
      m.ponerPin(p.id, {
        punto: p,
        html: htmlPin(p, esElegido),
        tamano: esElegido ? [86, 148] : [64, 84],
        ancla: esElegido ? [43, 117] : [32, 83],
        titulo: p.nombre,
        clase: 'pin-mapa',
        encima: esElegido,
        /* Elige el proyecto y el mapa vuela hasta él, acercándose. */
        alClic: () => elegir(p, false),
      });
      puestos.current.add(p.id);
    }
  }, [listo, visibles, elegido?.id]);

  /* `desplazar` (al elegir desde una tarjeta) sube la página hasta el mapa,
     pero sólo si se ve menos de la mitad (descontando la barra fija): en una
     pantalla alta, con el mapa a la vista, el proyecto cambia sin saltar y se
     puede seguir recorriendo las tarjetas. */
  const elegir = (p: ProyectoAnterior, desplazar: boolean) => {
    setElegidoId(p.id);
    setFichaAbierta(true);
    centrar(p, true, true);
    const el = seccion.current;
    if (!desplazar || !el) return;
    const caja = el.getBoundingClientRect();
    const visible = Math.min(caja.bottom, window.innerHeight) - Math.max(caja.top, BARRA);
    if (visible < caja.height / 2) {
      el.scrollIntoView({ behavior: sinAnimacion() ? 'auto' : 'smooth', block: 'start' });
    }
  };

  /* Al pasar el mouse por una tarjeta (o con el foco en su botón), su pin
     crece y da un salto en el mapa (mapa.css). */
  const resaltarPin = (id: string, si: boolean) => {
    lienzo.current
      ?.querySelector(`[data-pin="${CSS.escape(id)}"]`)
      ?.closest('.pin-mapa')
      ?.classList.toggle('pin-mapa--resaltado', si);
  };

  /* Al cambiar de filtro el mapa encuadra los que pasan. Al arrancar no: eso
     lo hace el efecto que crea el mapa. */
  const primerFiltro = useRef(true);
  useEffect(() => {
    if (primerFiltro.current) {
      primerFiltro.current = false;
      return;
    }
    encuadrar(visibles);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtro]);

  /* ---------- Recorrido automático ----------
     Pasa por los proyectos que se ven (filtro y búsqueda incluidos), en el
     orden de las tarjetas, sin mover la página. Cualquier cosa que haga la
     persona en la sección lo apaga (un clic, una tecla, arrastrar el mapa o
     la fila, acercar con Ctrl + rueda o con dos dedos); el botón lo vuelve a
     encender. Con «reducir movimiento» arranca apagado. */
  const corriendo = recorrido && listo && aLaVista && !retenido && visibles.length > 1;

  const avanzar = () => {
    if (visibles.length < 2) return;
    const i = elegido ? visibles.indexOf(elegido) : -1;
    elegir(visibles[(i + 1) % visibles.length], false);
  };

  useEffect(() => {
    if (sinAnimacion()) setRecorrido(false);
  }, []);

  useEffect(() => {
    const el = seccion.current;
    if (!el) return;
    const observador = new IntersectionObserver(([e]) => setALaVista(e.isIntersecting), { threshold: 0.35 });
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  useEffect(() => {
    if (!corriendo) return;
    const espera = window.setTimeout(avanzar, PASO);
    return () => window.clearTimeout(espera);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [corriendo, elegido?.id, visibles]);

  useEffect(() => {
    const el = zona.current;
    if (!el || !recorrido) return;
    const parar = (e: Event) => {
      if (e.target instanceof Element && e.target.closest('.mapa__recorrido')) return;
      setRecorrido(false);
    };
    const conMouse = (e: PointerEvent) => e.pointerType === 'mouse' && parar(e);
    const conZoom = (e: WheelEvent) => e.ctrlKey && parar(e);
    /* Con un dedo el mapa no se mueve (desplaza la página); sí la fila. */
    const conDedos = (e: TouchEvent) => {
      if (e.touches.length > 1 || (e.target instanceof Element && e.target.closest('.mapa__tarjetas'))) parar(e);
    };
    const pasivo = { capture: true, passive: true };
    el.addEventListener('click', parar, true);
    el.addEventListener('keydown', parar, true);
    el.addEventListener('pointerdown', conMouse, true);
    el.addEventListener('wheel', conZoom, pasivo);
    el.addEventListener('touchstart', conDedos, pasivo);
    return () => {
      el.removeEventListener('click', parar, true);
      el.removeEventListener('keydown', parar, true);
      el.removeEventListener('pointerdown', conMouse, true);
      el.removeEventListener('wheel', conZoom, pasivo);
      el.removeEventListener('touchstart', conDedos, pasivo);
    };
  }, [recorrido]);

  /* Quieto mientras el mouse está sobre la ficha o las tarjetas, para leer
     sin que cambie. */
  const retener = (e: { pointerType: string }) => e.pointerType === 'mouse' && setRetenido(true);
  const soltar = () => setRetenido(false);

  return (
    <div className="mapa-zona" ref={zona}>
      {/* «Ver proyecto» sube hasta acá: al mapa, que en el teléfono queda 31
          más abajo que .mapa-zona (el título va en otra fila de la grilla). */}
      <div className="mapa" ref={seccion}>
        {/* Filtros y recorrido: sobre el mapa, a la derecha del panel; en el
            teléfono, en una fila encima del mapa. */}
        <div className="mapa__controles">
          {filtros.length > 1 && (
            <div className="mapa__filtros" role="group" aria-label="Filtrar proyectos">
              {filtros.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className="mapa__filtro"
                  aria-pressed={filtro === f.id}
                  onClick={() => setFiltro(f.id)}
                >
                  {f.texto}
                  <span className="mapa__filtro-cantidad">{f.cantidad}</span>
                </button>
              ))}
            </div>
          )}
          {proyectos.length > 1 && (
            <button
              type="button"
              className="mapa__recorrido"
              onClick={() => {
                if (recorrido) return setRecorrido(false);
                setRecorrido(true);
                avanzar();
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {recorrido ? <path d="M7 5h3v14H7zM14 5h3v14h-3z" /> : <path d="M8 5v14l11-7z" />}
              </svg>
              {recorrido ? 'Pausar recorrido' : 'Ver recorrido'}
              {/* Cuánto falta para el siguiente: vuelve a empezar con cada uno. */}
              {corriendo && (
                <span className="mapa__recorrido-barra" key={elegido?.id} style={{ animationDuration: `${PASO}ms` }} />
              )}
            </button>
          )}
        </div>

        <div className="mapa__lienzo" ref={lienzo} role="region" aria-label="Mapa de proyectos anteriores en Cali" />

        {/* Mientras corre el recorrido no se anuncia cada cambio de ficha. */}
        <aside
          className={fichaAbierta ? 'mapa__panel' : 'mapa__panel mapa__panel--cerrado'}
          ref={panel}
          aria-live={corriendo ? 'off' : 'polite'}
          onPointerEnter={retener}
          onPointerLeave={soltar}
        >
          <form
            className="mapa__buscador"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              if (visibles[0]) elegir(visibles[0], false);
            }}
          >
            <img src="/img/iconos/search.svg" alt="" width="26" height="26" />
            <label className="sr-only" htmlFor="buscar-proyectos">
              Buscar un proyecto
            </label>
            <input
              id="buscar-proyectos"
              type="search"
              placeholder="Proyectos Elexa"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </form>

          {elegido ? (
            <div
              className={elegido.marca ? 'mapa__ficha mapa__ficha--marca' : 'mapa__ficha'}
              style={estiloMarca(elegido.marca)}
            >
              <Portada
                proyecto={elegido}
                anterior={visibles[visibles.indexOf(elegido) - 1] ?? null}
                siguiente={visibles[visibles.indexOf(elegido) + 1] ?? null}
                alElegir={(p) => elegir(p, false)}
              />
              <div className="mapa__nombre">
                <h3 className="display">{elegido.nombre}</h3>
                {elegido.direccion && <p>{elegido.direccion}</p>}
              </div>
              <button type="button" className="mapa__cerrar" onClick={() => setFichaAbierta(false)}>
                <img src="/img/iconos/cancel.svg" alt="" width="38" height="38" />
                <span className="sr-only">Cerrar la ficha de {elegido.nombre}</span>
              </button>
              {(elegido.caracteristicas.length > 0 || elegido.categoria) && (
                <ul className="mapa__caracteristicas" role="list">
                  {(elegido.caracteristicas.length ? elegido.caracteristicas : [elegido.categoria]).map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              )}
              {datosDe(elegido).length > 0 && (
                <dl className="mapa__datos">
                  {datosDe(elegido).map(([titulo, valor]) => (
                    <div key={titulo}>
                      <dt className="display">{titulo}</dt>
                      <dd>{valor}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          ) : (
            <p className="mapa__vacio">Ningún proyecto coincide con «{busqueda}».</p>
          )}
        </aside>
      </div>

      <div className="mapa__carrusel" onPointerEnter={retener} onPointerLeave={soltar}>
        <ul
          ref={pista}
          id={pistaId}
          className={puede.atras || puede.adelante ? 'mapa__tarjetas mapa__tarjetas--desliza' : 'mapa__tarjetas'}
          data-cursor={puede.atras || puede.adelante ? 'arrastrar' : undefined}
          role="list"
        >
          {visibles.map((p) => {
            /* «160 m² · Piso 5 y 6 · Vista 360»; sin esos datos, la categoría. */
            const resumen = datosDe(p)
              .map(([, valor]) => valor)
              .join(' · ') || p.categoria;
            return (
              /* Toda la tarjeta elige el proyecto, no sólo «Ver proyecto»: el
                 clic del botón (también con Enter o espacio) sube hasta acá.
                 Después de arrastrar la fila no hay clic (ver usePista). */
              <li
                key={p.id}
                className={['anterior', p.id === elegido?.id && 'anterior--elegido', p.marca && 'anterior--marca']
                  .filter(Boolean)
                  .join(' ')}
                style={estiloMarca(p.marca)}
                data-cursor="ver"
                onClick={() => elegir(p, true)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && resaltarPin(p.id, true)}
                onPointerLeave={() => resaltarPin(p.id, false)}
                onFocus={() => resaltarPin(p.id, true)}
                onBlur={() => resaltarPin(p.id, false)}
              >
                <div className="anterior__marco">
                  <Foto className="anterior__foto" foto={p.foto} sizes="266px" />
                  {p.marca && <img className="anterior__sello" src={p.marca.sello} alt="" width="40" height="40" />}
                  {p.abierto && <span className="anterior__abierto">Proyecto abierto</span>}
                </div>
                <div className="anterior__texto">
                  <p className="anterior__nombre">{p.nombre}</p>
                  {p.direccion && <p className="anterior__direccion">{p.direccion}</p>}
                  {resumen && <p className="anterior__datos">{resumen}</p>}
                </div>
                <button type="button" className="btn btn--primario anterior__boton" aria-pressed={p.id === elegido?.id}>
                  Ver proyecto<span className="sr-only"> {p.nombre} en el mapa</span>
                </button>
              </li>
            );
          })}
        </ul>

        <Flecha sentido="atras" activa={puede.atras} controla={pistaId} onClick={() => correr(-1)} />
        <Flecha sentido="adelante" activa={puede.adelante} controla={pistaId} onClick={() => correr(1)} />
      </div>
    </div>
  );
}
