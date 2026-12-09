# Itinerario Cartagena

Monorepo (pnpm workspaces) de la página del itinerario de viaje.

| Carpeta | Stack | Puerto |
| --- | --- | --- |
| `api/` | NestJS 12 · TypeORM 1 · PostgreSQL 17 | 3001 (`/api`) |
| `web/` | Next.js 16 · Tailwind 4 · shadcn/ui | 3000 |

## Arranque

```bash
pnpm install
cp api/.env.example api/.env
cp web/.env.example web/.env.local

pnpm db:up        # Postgres en Docker (localhost:5432)
pnpm db:migrate   # crea las tablas
pnpm db:seed      # carga el viaje "cartagena-2026" del diseño (borra sus marcas y observaciones)
pnpm dev          # API + web en paralelo
```

Abrir http://localhost:3000 (redirige a `/viajes/cartagena-2026`).

## Modelo de datos

```
trips ─┬─< trip_facts
       ├─< tours ─┬─< tour_details
       │          ├─< tour_inclusions
       │          └─> agencies
       └─< itinerary_days ─┬─< day_activities ─> tours (opcional)
                           └─< day_notes
```

- **trips**: título, fechas, nº de personas, zona horaria y nota de pagos ("en efectivo y en pesos colombianos").
- **trip_facts**: datos rápidos bajo la portada (Vuelos, Hospedaje, Atardecer), en orden.
- **agencies**: operadores (Talaso Tours, Discovering Colombia), con el nombre corto de la etiqueta, su tono (naranja o rosa), indicaciones generales y WhatsApp de emergencia.
- **tours**: tours contratados para el viaje: agencia, saldo con la agencia (COP, todo el grupo; 0 = pagado al 100%) y cuándo se pagó, otros pagos del día (tasas de muelle), contacto del guía e indicaciones (una por línea).
- **tour_details**: filas de logística del tour (Horario, Encuentro, Recogida, Zarpe, Regreso…).
- **tour_inclusions**: la lista "Incluye".
- **tour_tasks**: lo que la agencia pidió hacer antes del tour (enviar documentos, comprar la tasa…), marcable por el grupo.
- **itinerary_days**: un día por fecha (único por viaje), título, si es día de descanso y la **observación compartida** del grupo.
- **day_activities**: el horario del día (hora en texto libre: "2:05 pm", "Mediodía", "Noche"), si es un tour y **cuándo se marcó como hecha**.
- **day_notes**: notas prácticas del día.

Lo derivado no se guarda: día de la semana, "1 tour" / "Por su cuenta", "x de y hechos" y "✓ Listo".

Al crear un viaje por la API se generan sus días vacíos; al ampliar fechas se agregan los que faltan.

### Migraciones

```bash
pnpm --filter api migration:run       # aplicar
pnpm --filter api migration:revert    # deshacer la última
pnpm --filter api migration:generate src/database/migrations/NombreCambio   # tras cambiar entidades
```

Las nuevas migraciones se registran en `MIGRATIONS` (`api/src/config/database.config.ts`).

## API

| Método | Ruta |
| --- | --- |
| GET | `/api/trips` · `/api/trips/:slug` (viaje completo) |
| POST · PATCH · DELETE | `/api/trips` · `/api/trips/:id` (los `facts` se envían anidados) |
| GET · POST | `/api/trips/:tripId/tours` · `/api/trips/:tripId/days` |
| GET · PATCH · DELETE | `/api/tours/:id` (detalles e incluye anidados) · `/api/days/:id` (notas anidadas) |
| PUT | `/api/days/:id/observation` `{ text }` (vacío la borra) |
| POST | `/api/days/:id/activities` |
| PATCH · DELETE | `/api/activities/:id` (`{ "completed": true }` la marca como hecha) |
| PATCH | `/api/tours/:id` con `{ "balancePaid": true }` marca el saldo como pagado |
| PATCH | `/api/tour-tasks/:id` `{ "done": true }` |
| GET · POST · PATCH · DELETE | `/api/agencies` · `/api/agencies/:id` |

Validación con `class-validator`; las violaciones de restricciones de Postgres se devuelven como 409/400.

## Front

- `web/src/app/viajes/[slug]/page.tsx` pide el viaje a la API en el servidor.
- `web/src/components/trip/`: portada (casas coloniales y Torre del Reloj), datos rápidos, tarjetas de día y detalle.
- Marcar actividades y guardar observaciones pasa por server actions (`actions.ts`) con actualización
  optimista; el tablero se refresca cada 15 s y al volver a la pestaña para ver lo que marcó el grupo.
- Enlace directo a un día: `/viajes/cartagena-2026#dia-2026-12-13`. Flechas ← → para cambiar de día.
- shadcn personalizado: `Card` `day`/`fact`, `Badge` `orange`/`pink`/`rest`/`done`, `Button` `ink`/`soft`/`round`,
  `Checkbox variant="dot"` (punto de la línea de tiempo) y `DialogContent variant="sheet"` (hoja inferior en móvil).
- Modo claro/oscuro automático según el sistema, como el diseño original.

## Despliegue (Dokploy)

`docker-compose.prod.yml` levanta Postgres, la API y la web (la API solo es accesible desde la web, por la red interna).

1. En Dokploy: **Create Service → Compose**, proveedor Git con este repo y rama; *Compose Path* `./docker-compose.prod.yml`.
2. **Environment**: `DB_PASSWORD=<una contraseña segura>`.
3. **Domains**: servicio `web`, puerto `3000`, HTTPS con Let's Encrypt (el registro A del dominio debe apuntar al servidor).
4. **Deploy**. La API aplica las migraciones pendientes al arrancar.
5. Solo la primera vez, cargar los datos desde la terminal del contenedor `api`: `node dist/database/seeds/seed.js`
   (no repetirlo: borra las marcas y observaciones del viaje).

## Tests

```bash
pnpm --filter api test        # unitarios
pnpm --filter api test:e2e    # requiere la base migrada y con seed
```
