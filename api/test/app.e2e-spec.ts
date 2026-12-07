import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

// Requiere la base levantada, migrada y con seed (pnpm db:up, db:migrate, db:seed).
describe('Trips (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/trips/cartagena-2026 devuelve el viaje completo', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/trips/cartagena-2026')
      .expect(200);
    expect(res.body.title).toBe('Cartagena de Indias');
    expect(res.body.days).toHaveLength(10);
    expect(res.body.facts).toHaveLength(3);
    expect(res.body.tours).toHaveLength(7);
    const city = res.body.tours.find(
      (t: { name: string }) => t.name === 'City Tour',
    );
    expect(city.agency.shortName).toBe('Talaso');
    expect(res.body.days[1].activities[0].tourId).toBe(city.id);
  });

  it('GET /api/trips/no-existe → 404', () => {
    return request(app.getHttpServer()).get('/api/trips/no-existe').expect(404);
  });

  it('POST /api/trips valida el cuerpo', () => {
    return request(app.getHttpServer())
      .post('/api/trips')
      .send({ slug: 'Mal Slug', startDate: 'ayer' })
      .expect(400);
  });
});
