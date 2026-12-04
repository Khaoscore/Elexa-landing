/* Datos que se repiten en más de una sección. Si un enlace cambia, se cambia
   acá y las vistas lo toman solas.

   Un destino en `null` es un enlace que el diseño dibuja pero que todavía no
   tiene a dónde ir (páginas que no existen aún, como «Trabaja con nosotros»).
   Se pinta igual, como <a> sin href: no lleva a ningún lado, no recibe foco y
   no se ve roto. Cuando exista la página, basta con poner la URL. */

export const SITE_URL = 'https://www.elexa.com.co';
export const SITE_NAME = 'Elexa Real Estate Investments';

/* Los mismos destinos que usan las landings de Florentino y Proyecto e: el
   WhatsApp de Luis (333 430 7840), el de «Hablemos» y el pie. */
export const WHATSAPP_URL = 'https://wa.link/avoqut';

/* La línea de alquiler (324 584 1936), distinta de la de Luis: «Me interesa
   este espacio» en la ficha de cada espacio en alquiler (/espacios). Abre la
   conversación con un mensaje ya escrito. Con indicativo y sin «+».
   /comerciales no lleva contactos (ver src/data/comerciales.ts). */
export const ALQUILER_WHATSAPP = '573245841936';
export const whatsappAlquiler = (mensaje: string) =>
  `https://wa.me/${ALQUILER_WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
export const INSTAGRAM_URL = 'https://www.instagram.com/luis_inversionista/';
/* La radiografía ahora vive dentro del sitio (sección «Libertad»); esta URL
   queda de respaldo para quien no tenga JavaScript. */
export const RADIOGRAFIA_URL = 'https://florentino.elexa.com.co/radiografia';

/* «Hablemos», el botón de la barra: la conversación por WhatsApp. */
export const HABLEMOS_URL = WHATSAPP_URL;

/* El Calendly de Luis para preguntas sobre los proyectos: «Quiero
   participar» de /karanis (la foto de la fachada) y «Quiero agendar mi
   cita» de la sala. Los «Agenda tu cita» ya no lo usan (ver AGENDA_URL). */
export const CITA_LUIS_URL: string | null = 'https://calendly.com/lfpuerto-elexa/q-a-proyectos';

/* Todos los «Agenda tu cita» del sitio: el del menú del teléfono, el de
   «10 minutos con Luis» (/como-participar y /karanis), el de las preguntas
   frecuentes y el del cierre de la radiografía. El que iba debajo de los
   pasos ahora es «Separa tu cupo» (CUPO_URL). El cliente pidió que abran el WhatsApp de Luis (333 430 7840)
   en vez del Calendly; va con el mensaje ya escrito, como «Conoce más» en
   /karanis, para que Luis sepa que le escriben para agendar. */
const MENSAJE_CITA = 'Hola, Luis. Quisiera agendar una cita para conocer los proyectos de Elexa.';
export const AGENDA_URL: string | null = `https://api.whatsapp.com/send?phone=573334307840&text=${encodeURIComponent(MENSAJE_CITA)}`;

/* «Separa tu cupo» (/karanis, debajo de los pasos de /como-participar y
   «Separo mi cupo» de la sala): la pasarela de pago de inversionistas de
   Elexa, la misma de las landings de Florentino y Proyecto e. */
export const CUPO_URL = 'https://micrositios.avalpaycenter.com/elexa-inversionistas-ma';

/* «Log in», el botón de la barra: el portal de inversionistas (Agora). */
export const LOGIN_URL: string | null = 'https://elexa.portal.agorareal.com/#/login?redirectUrl=%2F';

/* El Short de Elexa, «¿Qué hacemos en Elexa?» (youtube.com/shorts/q_zfAW0HH6k),
   servido desde el sitio para que corra en bucle con un botón de sonido
   (src/components/VideoElexa.astro): al lado de «Lo que hacemos» en la
   portada y en las preguntas frecuentes de /karanis. `src` es la ruta sin
   extensión: al lado van .webm, .mp4 y -poster.webp. Cómo generarlos desde
   el Short: ver el README. */
export const VIDEO_ELEXA = {
  src: '/img/video-elexa/que-hacemos-en-elexa',
  titulo: '¿Qué hacemos en Elexa?',
};

/* «Ver más proyectos» (portada) y «Ver espacios disponibles» (/proyectos). */
export const PROYECTOS_URL = '/proyectos';
export const ESPACIOS_URL = '/espacios';

export type Enlace = { label: string; href: string | null };

/* Barra: una página por enlace. */
export const navLinks: { label: string; href: string }[] = [
  { label: 'Inicio', href: '/' },
  { label: 'Nosotros', href: '/nosotros' },
  { label: 'Proyectos', href: '/proyectos' },
  { label: 'Cómo participar', href: '/como-participar' },
];

/* Columnas del pie («Footer», 6:412 y 303:4606). */
export const footerColumns: { titulo: string; enlaces: Enlace[] }[] = [
  {
    titulo: 'Proyectos',
    enlaces: [
      { label: 'Florentino', href: 'https://florentino.elexa.com.co' },
      { label: 'Proyecto e', href: 'https://proyecto-e.elexa.com.co' },
      { label: 'Ver todos', href: PROYECTOS_URL },
      { label: 'En alquiler', href: ESPACIOS_URL },
    ],
  },
  {
    titulo: 'Elexa',
    enlaces: [
      { label: 'Inicio', href: '/' },
      { label: 'Nosotros', href: '/nosotros' },
      { label: 'Proyectos', href: '/proyectos' },
      { label: 'Cómo participar', href: '/como-participar' },
    ],
  },
];

/* «Síguenos» del pie: el ícono es el nombre del archivo en public/img/pie/.
   El número abre la misma conversación de WhatsApp que el resto del sitio. */
export const redes: { icono: 'whatsapp' | 'instagram' | 'youtube'; label: string; href: string }[] = [
  { icono: 'whatsapp', label: '333 4307 840', href: WHATSAPP_URL },
  { icono: 'instagram', label: '@elexa_real_estate', href: 'https://www.instagram.com/elexa_real_estate/' },
  { icono: 'youtube', label: '@luis_inversionista', href: 'https://www.youtube.com/@luis_inversionista' },
];

/* Pixel de Meta: el conjunto de datos «ELEXA-Principal» del Administrador de
   eventos, el mismo que usa la landing de Proyecto e. Vacío, el sitio no
   carga el pixel. Ver src/components/MetaPixel.astro. */
export const META_PIXEL_ID = '1526674725440438';

/* Crédito de la agencia, en el centro de la línea legal del pie. */
export const POWERED_BY = { label: 'Khaos Core', href: 'https://khaoscore.com' };

/* Los enlaces que salen del sitio se abren en otra pestaña. */
export function esExterno(href: string | null): boolean {
  return href !== null && /^https?:\/\//.test(href);
}
