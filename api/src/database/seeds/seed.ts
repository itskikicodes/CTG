import 'reflect-metadata';
import { Agency } from '../../agencies/agency.entity.js';
import { AgencyTone } from '../../common/enums.js';
import { DayActivity } from '../../itinerary/day-activity.entity.js';
import { DayNote } from '../../itinerary/day-note.entity.js';
import { ItineraryDay } from '../../itinerary/itinerary-day.entity.js';
import { TourDetail } from '../../tours/tour-detail.entity.js';
import { TourInclusion } from '../../tours/tour-inclusion.entity.js';
import { TourTask } from '../../tours/tour-task.entity.js';
import { Tour } from '../../tours/tour.entity.js';
import { TripFact } from '../../trips/trip-fact.entity.js';
import { Trip } from '../../trips/trip.entity.js';
import dataSource from '../data-source.js';

/**
 * Carga el viaje "Viaje a Cartagena" tal como está en el diseño.
 * Es idempotente: vuelve a crear el viaje "cartagena-2026" desde cero
 * (borra también marcas y observaciones de ese viaje).
 */
const SLUG = 'cartagena-2026';

const AGENCIES = [
  {
    code: 'talaso',
    name: 'Talaso Tours',
    shortName: 'Talaso',
    tone: AgencyTone.ORANGE,
    guidelines: null,
    emergencyPhones: [],
  },
  {
    code: 'discovering',
    name: 'Discovering Colombia',
    shortName: 'Discovering',
    tone: AgencyTone.PINK,
    guidelines: [
      'Pagar los saldos en efectivo y en pesos colombianos: con tarjeta puede haber un recargo de hasta el 10%.',
      'Sus aliados escriben un día antes de cada actividad para indicar el punto de encuentro y hacer el check-in.',
      'Cualquier duda se resuelve por el mismo chat de WhatsApp de Discovering.',
    ].join('\n'),
    emergencyPhones: ['+57 312 218 5331', '+57 310 500 6083'],
  },
];

type TourSeed = {
  name: string;
  agency: 'talaso' | 'discovering';
  details: [string, string][];
  inclusions: string[];
  /** Otros pagos ese día (tasa portuaria…). */
  pay: string;
  /** Saldo con la agencia en COP, todo el grupo. 0 = pagado al 100%. */
  balance?: number;
  contact?: { name: string; phone?: string; note?: string };
  /** Lo que la agencia pidió hacer antes del tour. */
  tasks?: string[];
  /** Indicaciones de la agencia, una por punto. */
  directions?: string[];
};

const TOURS: Record<string, TourSeed> = {
  city: {
    name: 'City Tour',
    agency: 'talaso',
    details: [
      ['Horario', '8:30 am – 12:30 pm · City Tour AM en chiva típica'],
      [
        'Encuentro',
        "Sin recogida en hotel. Puntos en Bocagrande: McDonald's 8:10 · Hotel Madisson 8:15 · Casino Río 8:20 · C.C. Nao 8:25 · Parque Flanagan 8:30 am",
      ],
    ],
    inclusions: [
      'Chiva típica y guía certificado',
      'Bocagrande, El Laguito y bahía de Castillogrande',
      'Castillo San Felipe (entrada incluida) y Zapatos Viejos',
      'Caminata por el centro amurallado, Catedral y Las Bóvedas',
      'Letras de Cartagena',
    ],
    pay: '',
    balance: 390_000,
    contact: {
      name: 'Guía del City Tour',
      phone: '+57 304 385 5130',
      note: 'Solo en caso de novedades',
    },
    directions: [
      'No incluye recogida en hotel: estar con anticipación en el punto de encuentro elegido.',
      'Las horas son estimadas; el guía escribe si hay retraso o novedad en la recogida.',
      'El guía se comunica un día antes o el mismo día. Si no escribe, avisar a Talaso.',
      'Otros puntos: Torre del Reloj 7:50 am · Banco Itaú 8:05 am.',
      'Llevar ropa y calzado cómodos y protector solar.',
    ],
  },
  islas: {
    name: 'Tour 3 Islas Premium',
    agency: 'talaso',
    details: [
      ['Islas', 'Isla Bela, Isla Mulata e Ibbiza'],
      [
        'Recogida',
        '7:30 – 8:00 am en bus climatizado, en el Edificio Murano Elite (Bocagrande)',
      ],
      ['Zarpe', '9:00 am · Muelle de los Pegasos'],
      ['Regreso', 'Llegada a la ciudad ~4:00 pm'],
    ],
    inclusions: [
      'Bote deportivo (máx. 24) con guía bilingüe',
      'Barra libre de bebidas nacionales, solo dentro del bote y hasta agotar existencias',
      'Oceanario (40 min) y snorkel en la avioneta hundida',
      'Bela Beach, almuerzo en Isla Mulata e Ibbiza Beach',
      'Tasa portuaria incluida',
    ],
    pay: '',
    balance: 0,
    contact: {
      name: 'Juan Carlos',
      phone: '+57 304 273 1243',
      note: 'Guía del tour · confirmó la reserva por WhatsApp',
    },
    directions: [
      'Llegar 10 minutos antes: son muy puntuales.',
      'Documento de identidad obligatorio para el zarpe (sirve una foto en el celular).',
      'Un día antes el guía escribe para confirmar hora, punto de encuentro y recomendaciones.',
      'Pagar con tarjeta tiene un recargo del 7%.',
      'Cancelación con reembolso o cambio de fecha hasta 48 h antes; después no hay reembolso.',
      'Si no se presentan (no show) se cobra el 80% del valor neto de la reserva.',
    ],
  },
  totumo: {
    name: 'Volcán del Totumo',
    agency: 'discovering',
    details: [
      [
        'Valor',
        '160.000 COP por persona · abono 60.000 (pagado) · saldo 100.000',
      ],
      [
        'Encuentro',
        'Torre del Reloj o recogida si aplica; el aliado confirma el punto un día antes',
      ],
      ['Horario', 'Inicio 9:00 am en punto · 6 horas · llegada ~3:00 pm'],
    ],
    inclusions: [
      'Transporte climatizado',
      'Baño de lodo (15 min)',
      'Playa Manzanillo y almuerzo típico',
      'Orientador bilingüe y Letras de Cartagena',
    ],
    pay: '',
    balance: 600_000,
    directions: [
      'No esperan: si no están a la hora cuenta como no presentado, sin reembolso ni cambio de fecha.',
      'A esa hora hay mucho tráfico: salir con bastante anticipación.',
      'Llevar ropa cómoda y fresca, bloqueador y gafas de sol.',
      'Celular o cámara bien cargados para las fotos.',
      'Efectivo o tarjeta por si quieren comprar algún extra.',
    ],
  },
  palma: {
    name: 'Isla Palma',
    agency: 'talaso',
    details: [
      ['Reserva', 'A nombre de Kevin Jefferson Escobar · 6 pasajeros'],
      [
        'Recogida',
        '4:30 – 4:50 am en el lobby del Edificio Murano Elite (Bocagrande), atentos al llamado del guía',
      ],
      [
        'Ida',
        'Bus a Tolú (1 h 40 – 2 h), refrigerio de 10 min y lancha a la isla (35 min)',
      ],
      ['Zarpe', '8:30 – 9:00 am desde Tolú'],
      [
        'Regreso',
        'Salida de la isla 3:30 pm · Tolú 4:00 pm · al hotel entre 6:30 y 7:00 pm',
      ],
    ],
    inclusions: [
      'Transporte Cartagena – Tolú y lancha a la isla',
      'Refrigerio en Tolú',
      'Seguro de viaje (Colasistencia) y guía acompañante',
      'Panorámico por Rosario y San Bernardo',
      'Cóctel, almuerzo gourmet, DJ y piscina',
      'Snorkel (llevar equipo) · BioParque opcional 20.000',
    ],
    pay: '38.000 COP (tasa portuaria)',
    balance: 0,
    contact: {
      name: 'Alfredo Mendoza',
      phone: '+57 324 562 1735',
      note: 'Guía del tour',
    },
    tasks: [
      'Enviar a Talaso los nombres completos y números de identificación de los 6 pasajeros (para Colasistencia y la embarcación)',
    ],
    directions: [
      'Estar en el lobby 10 minutos antes; desde las 4:30 am empiezan a recoger a todos.',
      'Se sube a la lancha por el mar: llegar con el vestido de baño puesto y zapatos de playa.',
      'Llevar toalla y protector solar.',
      'Prohibido entrar bebidas alcohólicas y equipos de audio a la isla.',
      'Para el regreso conviene volver con el vestido de baño puesto.',
      'El itinerario puede cambiar según el clima.',
    ],
  },
  yate: {
    name: 'Yate Sibarita Express',
    agency: 'talaso',
    details: [
      ['Embarque', '4:00 pm · Muelle La Bodeguita, puerta 3'],
      ['Recorrido', 'Salida 5:00 pm · regreso 7:00 pm por la bahía'],
    ],
    inclusions: ['Bebida de bienvenida y pasabocas', 'Música, sin barra libre'],
    pay: 'Tasa portuaria: 18.000 COP por persona, solo en efectivo (108.000 el grupo)',
    balance: 285_000,
    contact: {
      name: 'Yosmi Turizo',
      note: 'Preguntar por ella al llegar al muelle; orienta el abordaje',
    },
    tasks: [
      'Comprar la tasa portuaria en muellelabodeguita.com (operador: Sibarita) o llevar 108.000 COP en efectivo',
    ],
    directions: [
      'Los lugares en el yate se asignan por orden de llegada.',
      'Llegar con anticipación para el proceso de ingreso y embarque.',
      'Para entrar al muelle se paga la tasa portuaria (18.000 COP por persona, solo efectivo), o se presenta la comprada en línea en https://muellelabodeguita.com/?lang=es',
    ],
  },
  baq: {
    name: 'Barranquilla VIP Prime',
    agency: 'discovering',
    details: [
      [
        'Valor',
        '210.000 COP por persona · abono 60.000 (pagado) · saldo 150.000',
      ],
      [
        'Recogida',
        '6:30 – 7:30 am en el Airbnb (zona turística); si no es posible, asignan un punto de encuentro',
      ],
      ['Horario', 'Inicio 7:00 am · regreso ~7:00 pm'],
      [
        'Paradas',
        'Sombrero Vueltiao, Castillo de Salgar, Letras de Barranquilla, Ventana al Mundo, Caimán del Río, monumentos de Shakira y Sofía Vergara, Aleta del Tiburón, atardecer en el Muelle 1888, restaurante palenquero y centro comercial',
      ],
    ],
    inclusions: [
      'Transporte, guía y seguro de asistencia',
      'Desayuno, hidratación y almuerzo a la carta',
    ],
    pay: '',
    balance: 900_000,
    directions: [
      'Estar listos en el punto de recogida a la hora indicada: la puntualidad es fundamental.',
      'Llevar ropa cómoda y fresca, bloqueador y gafas de sol.',
      'Celular bien cargado para las fotos.',
      'Efectivo o tarjeta para compras adicionales.',
    ],
  },
  capri: {
    name: 'Capri Beach Club',
    agency: 'discovering',
    details: [
      [
        'Encuentro',
        'Muelle La Bodeguita, puerta 3 · recepción en el segundo piso (terraza)',
      ],
      [
        'Horario',
        'Llegada 7:30 am · salida 8:15 am · regreso 3:30 pm (según el clima)',
      ],
      ['Open bar', '11:00 am – 1:00 pm (no aplica en el panorámico)'],
    ],
    inclusions: [
      'Bote deportivo ida y vuelta y host bilingüe',
      'Cóctel de bienvenida sin alcohol',
      'Panorámico por el archipiélago (45 min, en español e inglés)',
      'Áreas comunes (comedores, baños, playa y zona bar), camas y asoleadoras, toallas y agua dulce',
      'Almuerzo a elegir: bandeja típica caribeña (pesca del día) con arroz y patacones, pasta Capri con vegetales salteados, arroz de mariscos, pechuga grill con arroz y patacones o nuggets de pollo con papas a la francesa',
      'Bebida sin alcohol con el almuerzo: agua, gaseosa o limonada natural',
      'Paddle board y máscara de snorkel',
      'De 1:00 a 3:30 pm: margarita, cerveza nacional y cóctel de la casa',
      'DJ en vivo los fines de semana (sábados y domingos: el 19 es sábado)',
    ],
    pay: 'Impuesto portuario: 35.000 COP por persona (210.000 el grupo)',
    balance: 0,
    directions: [
      'Solo garantizan la reserva hasta las 8:00 am: llegar a las 7:30.',
      'No se aceptan mujeres embarazadas.',
      'Normas de seguridad náutica: https://t.ly/-8HJw',
      'Políticas de cancelación y reembolso: https://t.ly/N-8EB',
    ],
  },
};

type DaySeed = {
  date: string;
  title: string;
  rest?: boolean;
  items: [time: string, text: string, tour?: string][];
  notes: string[];
};

const DAYS: DaySeed[] = [
  {
    date: '2026-12-12',
    title: 'Llegada',
    items: [
      ['2:05 pm', 'Llegada a Cartagena'],
      ['4:00 pm', 'Check-in en el Airbnb'],
      ['5:40 pm', 'Atardecer en la Playa de Bocagrande'],
      ['Noche', 'Cena cerca'],
    ],
    notes: [
      'Vuelo CM 304 desde Panamá.',
      'Del aeropuerto a Bocagrande son unos 20 minutos en taxi.',
    ],
  },
  {
    date: '2026-12-13',
    title: 'City tour y Getsemaní',
    items: [
      ['8:30 am', 'City Tour', 'city'],
      ['Mediodía', 'Almuerzo y descanso'],
      ['4:30 pm', 'Getsemaní: murales y sombrillas'],
      ['5:40 pm', 'Atardecer en la Terraza Municipal'],
      ['Noche', 'Plaza de la Trinidad'],
    ],
    notes: [
      'La Terraza Municipal está en la Calle del Arsenal, junto al Centro de Convenciones.',
    ],
  },
  {
    date: '2026-12-14',
    title: 'Islas del Rosario',
    items: [
      ['7:30 am', 'Tour 3 Islas + Oceanario', 'islas'],
      ['5:00 pm', 'Gran Malecón del Mar'],
      ['5:40 pm', 'Atardecer en el malecón'],
      ['Noche', 'Cena en La Boquilla'],
    ],
    notes: [
      'Del Airbnb al malecón son ~20 min en taxi.',
      'Si llegan muy cansados, el malecón puede pasar al domingo 20.',
    ],
  },
  {
    date: '2026-12-15',
    title: 'Totumo y compras',
    items: [
      ['9:00 am', 'Volcán del Totumo', 'totumo'],
      ['4:30 pm', 'Mall Plaza: H&M y compras'],
      ['Noche', 'Cena en el Mall Plaza'],
    ],
    notes: [
      'H&M está en Mall Plaza, al lado del Castillo San Felipe.',
      'A dormir temprano: mañana recogen a las 4:30 am.',
    ],
  },
  {
    date: '2026-12-16',
    title: 'Isla Palma',
    items: [
      ['4:30 am', 'Isla Palma', 'palma'],
      ['7:00 pm', 'Regreso al Airbnb'],
      ['Noche', 'Tranquila, cena cerca'],
    ],
    notes: [
      'En diciembre el mar está picado: siéntense atrás en la lancha y lleven Dramamine.',
    ],
  },
  {
    date: '2026-12-17',
    title: 'Chocolate, centro y yate',
    rest: true,
    items: [
      ['Mañana', 'Levantarse tarde y piscina'],
      ['12:00 pm', 'Almuerzo en el centro'],
      ['1:30 pm', 'Museo del Chocolate'],
      [
        '2:45 pm',
        'Centro a pie: Puerta del Amor, Plaza Santo Domingo y calles',
      ],
      ['4:00 pm', 'Yate al atardecer', 'yate'],
      ['7:30 pm', 'Cena en restaurante'],
    ],
    notes: [
      'Museo del Chocolate: Carrera 7 #36-145, Parque Fernández de Madrid. Abre de 10 am a 10 pm.',
      'Puerta del Amor: una puerta de la Catedral, en la Plaza de Bolívar.',
    ],
  },
  {
    date: '2026-12-18',
    title: 'Barranquilla',
    items: [
      ['6:30 am', 'Barranquilla VIP Prime', 'baq'],
      ['Noche', 'Tranquila'],
    ],
    notes: [
      'Mañana hay que estar a las 7:30 am en el Muelle La Bodeguita, puerta 3, para Capri.',
    ],
  },
  {
    date: '2026-12-19',
    title: 'Capri y centro de noche',
    items: [
      ['7:30 am', 'Capri Beach Club', 'capri'],
      [
        'Noche',
        'Centro iluminado: Torre del Reloj, Plaza de la Aduana, San Pedro Claver, San Diego y Las Bóvedas',
      ],
      ['Noche', 'Cena en el centro'],
    ],
    notes: [
      'Las Bóvedas cierran temprano: si quieren comprar artesanías, vayan ahí primero.',
    ],
  },
  {
    date: '2026-12-20',
    title: 'La Popa y las murallas',
    rest: true,
    items: [
      ['9:30 am', 'Convento de La Popa'],
      ['10:30 am', 'Caribe Plaza: compras y almuerzo'],
      ['1:30 pm', 'Piscina'],
      ['4:30 pm', 'Última caminata por el centro'],
      ['5:40 pm', 'Atardecer en las murallas'],
      ['Noche', 'Cena temprana y maletas'],
    ],
    notes: [
      'La Popa: ir con luz y en taxi ida y vuelta. Pidan al taxista que los espere arriba.',
      'Atardecer en el Baluarte de Santo Domingo, donde está Café del Mar.',
    ],
  },
  {
    date: '2026-12-21',
    title: 'Regreso',
    items: [
      ['3:30 am', 'Salida al aeropuerto'],
      ['6:25 am', 'Vuelo CM 203 a Panamá'],
      ['7:22 pm', 'Vuelo CM 881 a San Salvador'],
      ['8:37 pm', 'Llegada a San Salvador'],
    ],
    notes: [
      'Escala de 11 h 40 min en Panamá.',
      'Llenar el Check-MIG de salida antes del vuelo.',
    ],
  },
];

async function seed() {
  await dataSource.initialize();
  try {
    await dataSource.transaction(async (em) => {
      await em.upsert(Agency, AGENCIES, ['code']);
      const agencies = new Map(
        (await em.find(Agency)).map((a) => [a.code, a.id]),
      );

      await em.delete(Trip, { slug: SLUG });
      const trip = await em.save(
        em.create(Trip, {
          slug: SLUG,
          title: 'Cartagena de Indias',
          startDate: '2026-12-12',
          endDate: '2026-12-21',
          travelersCount: 6,
          timezone: 'America/Bogota',
          paymentNote: 'Pagos en el viaje: en efectivo y en pesos colombianos.',
        }),
      );

      await em.save(
        [
          ['Vuelos', 'Copa vía Panamá'],
          ['Hospedaje', 'Airbnb, Bocagrande'],
          ['Atardecer', '~5:40 pm'],
        ].map(([label, value], position) =>
          em.create(TripFact, { tripId: trip.id, position, label, value }),
        ),
      );

      const tourIds = new Map<string, string>();
      for (const [key, t] of Object.entries(TOURS)) {
        const tour = await em.save(
          em.create(Tour, {
            tripId: trip.id,
            agencyId: agencies.get(t.agency) ?? null,
            name: t.name,
            paymentDue: t.pay || null,
            balanceDue: t.balance ?? null,
            directions: t.directions?.join('\n') ?? null,
            contactName: t.contact?.name ?? null,
            contactPhone: t.contact?.phone ?? null,
            contactNote: t.contact?.note ?? null,
          }),
        );
        tourIds.set(key, tour.id);
        await em.save(
          t.details.map(([label, value], position) =>
            em.create(TourDetail, { tourId: tour.id, position, label, value }),
          ),
        );
        await em.save(
          t.inclusions.map((description, position) =>
            em.create(TourInclusion, {
              tourId: tour.id,
              position,
              description,
            }),
          ),
        );
        await em.save(
          (t.tasks ?? []).map((text, position) =>
            em.create(TourTask, { tourId: tour.id, position, text }),
          ),
        );
      }

      for (const d of DAYS) {
        const day = await em.save(
          em.create(ItineraryDay, {
            tripId: trip.id,
            dayDate: d.date,
            title: d.title,
            isRestDay: d.rest ?? false,
          }),
        );
        await em.save(
          d.items.map(([timeLabel, description, tourKey], position) =>
            em.create(DayActivity, {
              dayId: day.id,
              position,
              timeLabel,
              description,
              tourId: tourKey ? (tourIds.get(tourKey) ?? null) : null,
            }),
          ),
        );
        await em.save(
          d.notes.map((text, position) =>
            em.create(DayNote, { dayId: day.id, position, text }),
          ),
        );
      }
    });
    console.log(`Seed listo: viaje "${SLUG}"`);
  } finally {
    await dataSource.destroy();
  }
}

await seed();
