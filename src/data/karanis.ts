/* Datos de la página de Karanis (/karanis): lo que se cambia sin tocar el
   diseño. Los textos largos (los párrafos, los títulos con su palabra en
   morado) están en cada sección, en src/components/karanis/.

   Copy: el frame «Desktop - 7» (521:748) del archivo de Figma y, donde el
   diseño trae texto de relleno, el «Brief landing page Karanis» (5 nov 2026,
   sala/Nuevo evento/Info/). Según el brief sólo hay tres cifras confirmadas
   con Luis (ticket, flujo y plazo); el resto (sociedad, dirección,
   vehículo) sale del contrato. */

import type { Coordenadas } from '../lib/coordenadas';

export const KARANIS = {
  nombre: 'Karanis',

  /* La dirección del contrato. El diseño pone «El Refugio / Cra 66 # 2 A -
     33», que es texto de relleno: el lote está en la Calle 14, en Primero de
     Mayo (Comuna 17), como dice el primer punto de «Una ubicación que el
     mercado ya eligió». */
  barrio: 'Primero de Mayo',
  direccion: 'Calle 14 # 53-07',

  /* El pin del mapa y el destino de «¿Cómo llegar?». Es el cruce de la Calle
     14 con la Carrera 53 en OpenStreetMap, a 7 m de la placa: confirmar con
     el punto exacto del lote (de Google Maps, clic derecho → copiar las
     coordenadas) y reemplazarlo acá. */
  ubicacion: { latitud: 3.40556, longitud: -76.53096 } satisfies Coordenadas,
} as const;

/* «Conoce más» del hero: el WhatsApp de Luis (333 430 7840) con el mensaje
   ya escrito. */
const MENSAJE_WHATSAPP = 'Hola, Luis. Quisiera conocer más acerca del proyecto Karanis.';
export const WHATSAPP_KARANIS = `https://api.whatsapp.com/send?phone=573334307840&text=${encodeURIComponent(MENSAJE_WHATSAPP)}`;

/* «Una ubicación que el mercado ya eligió»: los tres puntos al lado del mapa. */
export const puntosUbicacion = [
  { titulo: 'Sector consolidado', texto: 'Entre la calle 14 entre carreras 50 y 56' },
  { titulo: 'Base de clientes en el entorno', texto: 'Alta densidad residencial' },
  { titulo: 'Validación del retail', texto: 'D1, Dollarcity y 24Seven firmaron carta de intención por este lote' },
];

/* La banda de cifras. Las tres primeras son las confirmadas del brief. */
export const cifrasKaranis = [
  { antes: 'Desde', cifra: '$100M', texto: 'Ticket de entrada' },
  { antes: 'Hasta', cifra: '9,4%', texto: 'Flujo estimado primer año' },
  { antes: 'Hasta', cifra: '4 meses', texto: 'Para completar tu aporte' },
  { antes: 'Ya firmadas', cifra: '3 marcas', texto: 'Dollarcity, D1 y Fitness24Seven' },
];

/* «Locales disponibles»: los locales del plano (LocalesKaranis.astro), en
   sus dos niveles. Son locales independientes, cada uno con su área y su
   estado: siete en el primer piso, a la calle, y siete en el mezzanine. Las
   áreas son las de los planos arquitectónicos («Planta primer piso» y
   «Planta arquitectónica mezzanines»), en m².

   Los planos usan los mismos números en los dos niveles, así que el nombre
   siempre va con su nivel («Local 1 del mezzanine»). Los dos locales
   pequeños de la Carrera 53 se llaman en los planos «Local tipo 2»: acá van
   como 6 y 7, en los dos niveles, para no confundirlos con el 2.

   `estado`: 'disponible' o 'arrendado'. Uno arrendado se pinta en blanco,
   como Dollarcity y D1, y su ficha no lleva el botón de WhatsApp.

   La forma de cada local en el dibujo está en el componente (GEOMETRIA), por
   el número: si cambia el plano, se cambia allá. */
export type EstadoLocal = 'disponible' | 'arrendado';
export type NivelLocal = 'primer' | 'mezzanine';

export interface LocalKaranis {
  numero: string;
  area: number;
  estado: EstadoLocal;
  /** Sobre qué calle tiene la vitrina: sólo los del primer piso. */
  frente?: string;
  frenteCorto?: string;
}

const CARRERA = { frente: 'Sobre la Carrera 53', frenteCorto: 'Carrera 53' };
const CALLE = { frente: 'Sobre la Calle 14', frenteCorto: 'Calle 14' };

export const localesKaranis: Record<NivelLocal, LocalKaranis[]> = {
  primer: [
    {
      numero: '1',
      area: 31.94,
      estado: 'disponible',
      frente: 'Esquinero, sobre la Carrera 53 y la Calle 14',
      frenteCorto: 'Esquinero',
    },
    { numero: '6', area: 15.98, estado: 'disponible', ...CARRERA },
    { numero: '7', area: 15.98, estado: 'disponible', ...CARRERA },
    { numero: '2', area: 33.06, estado: 'disponible', ...CALLE },
    { numero: '3', area: 33.0592, estado: 'disponible', ...CALLE },
    { numero: '4', area: 33.0079, estado: 'disponible', ...CALLE },
    { numero: '5', area: 33.0099, estado: 'disponible', ...CALLE },
  ],
  mezzanine: [
    { numero: '1', area: 65.29, estado: 'disponible' },
    { numero: '6', area: 32.98, estado: 'disponible' },
    { numero: '7', area: 32.98, estado: 'disponible' },
    { numero: '2', area: 43.17, estado: 'disponible' },
    { numero: '3', area: 43.2909, estado: 'disponible' },
    { numero: '4', area: 43.2912, estado: 'disponible' },
    { numero: '5', area: 43.4771, estado: 'disponible' },
  ],
};

/* Las anclas del plano, con las áreas de los planos. El gimnasio no tiene
   área en estos dos niveles: en el primer piso y en el mezzanine sólo está
   su acceso («Punto fijo gym»). */
export const anclasKaranis = {
  dollarcity: { nombre: 'Dollarcity', areaPiso: 588.4263, areaMezzanine: 241.22 },
  d1: { nombre: 'D1', areaPiso: 397.0043 },
  gimnasio: { nombre: 'Fitness24Seven' },
};

/* «Por qué Karanis»: los tres pilares. El ícono es el archivo de
   public/img/iconos/ (los dos últimos llevan el mismo en Figma). */
export const pilares = [
  {
    icono: 'attach-money',
    titulo: 'Flujo desde el primer año',
    texto: 'Hasta 9,4% de flujo estimado el primer año, con distribuciones trimestrales.',
  },
  {
    icono: 'corporate-fare',
    titulo: 'Aporte en pocos meses',
    texto: 'Completas tu participación en hasta 4 meses, sin financiar una obra de años.',
  },
  {
    icono: 'corporate-fare',
    titulo: 'Cero administración',
    texto: 'Elexa gestiona el activo y tú sigues todo desde el Portal de Socios.',
  },
];
