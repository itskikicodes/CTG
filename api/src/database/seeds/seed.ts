import 'reflect-metadata';
import { Agency } from '../../agencies/agency.entity.js';
import { AgencyTone } from '../../common/enums.js';
import { DayActivity } from '../../itinerary/day-activity.entity.js';
import { DayNote } from '../../itinerary/day-note.entity.js';
import { ItineraryDay } from '../../itinerary/itinerary-day.entity.js';
import { TourDetail } from '../../tours/tour-detail.entity.js';
import { TourInclusion } from '../../tours/tour-inclusion.entity.js';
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
  },
  {
    code: 'discovering',
    name: 'Discovering Colombia',
    shortName: 'Discovering',
    tone: AgencyTone.PINK,
  },
];

type TourSeed = {
  name: string;
  agency: 'talaso' | 'discovering';
  details: [string, string][];
  inclusions: string[];
  pay: string;
};

const TOURS: Record<string, TourSeed> = {
  city: {
    name: 'City Tour',
    agency: 'talaso',
    details: [
      ['Horario', '8:30 am – 12:30 pm'],
      [
        'Encuentro',
        "Punto asignado en Bocagrande (McDonald's, Hotel Madisson o Parque Flanagan)",
      ],
    ],
    inclusions: [
      'Chiva típica y guía certificado',
      'Bocagrande, El Laguito y bahía de Castillogrande',
      'Castillo San Felipe (entrada incluida) y Zapatos Viejos',
      'Caminata por el centro amurallado, Catedral y Las Bóvedas',
      'Letras de Cartagena',
    ],
    pay: '65.000 COP (saldo)',
  },
  islas: {
    name: 'Tour 3 Islas Premium',
    agency: 'talaso',
    details: [
      ['Recogida', '7:30 – 8:00 am en Bocagrande'],
      ['Zarpe', '9:00 am · Muelle de los Pegasos'],
      ['Regreso', 'Llegada a la ciudad ~4:00 pm'],
    ],
    inclusions: [
      'Bote deportivo (máx. 24) con guía bilingüe',
      'Open bar a bordo: cerveza, gaseosa y agua',
      'Oceanario (40 min) y snorkel en la avioneta hundida',
      'Bela Beach, almuerzo en Isla Mulata e Ibbiza Beach',
      'Tasa portuaria incluida',
    ],
    pay: '',
  },
  totumo: {
    name: 'Volcán del Totumo',
    agency: 'discovering',
    details: [
      ['Salida', '~9:00 am, recogida en Bocagrande'],
      ['Regreso', '~3:00 pm'],
    ],
    inclusions: [
      'Transporte climatizado',
      'Baño de lodo (15 min)',
      'Playa Manzanillo y almuerzo típico',
      'Orientador bilingüe y Letras de Cartagena',
    ],
    pay: '100.000 COP (saldo)',
  },
  palma: {
    name: 'Isla Palma · solo lancha',
    agency: 'talaso',
    details: [
      ['Recogida', 'Desde 5:30 am en Bocagrande'],
      ['Zarpe', '5:45 am · Muelle La Bodeguita, puerta 2'],
      ['Regreso', 'Llegada 4:30 – 5:00 pm'],
    ],
    inclusions: [
      'Seguro de viaje y guía acompañante',
      'Panorámico por Rosario y San Bernardo',
      'Cóctel, almuerzo gourmet, DJ y piscina',
      'Snorkel (llevar equipo) · BioParque opcional 20.000',
    ],
    pay: '38.000 COP (tasa portuaria)',
  },
  yate: {
    name: 'Yate al atardecer',
    agency: 'talaso',
    details: [
      ['Check-in', '4:30 pm · Muelle de la Bodeguita'],
      ['Recorrido', '5:00 – 7:00 pm por la bahía'],
    ],
    inclusions: [
      'Bebida de bienvenida y pasabocas',
      'Música, sin barra libre',
      'Tasa portuaria incluida',
    ],
    pay: '',
  },
  baq: {
    name: 'Barranquilla VIP Prime',
    agency: 'discovering',
    details: [
      ['Recogida', '7:00 am · zona turística o Torre del Reloj'],
      ['Regreso', '~7:00 pm'],
    ],
    inclusions: [
      'Transporte, guía y seguro de asistencia',
      'Desayuno, hidratación y almuerzo a la carta',
      'Ventana al Mundo, Shakira, Aleta del Tiburón',
      'Malecón del Río y atardecer en el Muelle 1888',
    ],
    pay: '150.000 COP (saldo)',
  },
  capri: {
    name: 'Capri Beach Club',
    agency: 'discovering',
    details: [
      ['Check-in', '7:20 am (muelle por confirmar)'],
      ['Salida', '8:00 am · regreso ~3:00 pm'],
    ],
    inclusions: [
      'Bote deportivo, cóctel y host bilingüe',
      'Almuerzo gourmet con bebida',
      'Barra libre de 11 am a 1 pm',
      'Camas o asoleadoras, toallas, snorkel y paddle board',
    ],
    pay: '37.000 COP (tasa portuaria)',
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
      'A dormir temprano: mañana recogen a las 5:30 am.',
    ],
  },
  {
    date: '2026-12-16',
    title: 'Isla Palma',
    items: [
      ['5:30 am', 'Isla Palma', 'palma'],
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
      ['4:30 pm', 'Yate al atardecer', 'yate'],
      ['7:30 pm', 'Cena en Andrés Carne de Res'],
    ],
    notes: [
      'Museo del Chocolate: Carrera 7 #36-145, Parque Fernández de Madrid. Abre de 10 am a 10 pm.',
      'Puerta del Amor: una puerta de la Catedral, en la Plaza de Bolívar.',
      'Andrés está dentro de La Serrezuela. Reservar: +57 310 2450562. Familiar hasta las 9 pm.',
    ],
  },
  {
    date: '2026-12-18',
    title: 'Barranquilla',
    items: [
      ['7:00 am', 'Barranquilla VIP Prime', 'baq'],
      ['Noche', 'Tranquila'],
    ],
    notes: ['Mañana el check-in de Capri es a las 7:20 am.'],
  },
  {
    date: '2026-12-19',
    title: 'Capri y centro de noche',
    items: [
      ['7:20 am', 'Capri Beach Club', 'capri'],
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
            directions: null,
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
