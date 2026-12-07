import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Esquema inicial: viajes, datos rápidos, agencias, tours (detalles e incluye),
 * días, actividades y notas. Generada desde las entidades con
 * `pnpm migration:generate`.
 */

export class InitialSchema1796686396476 implements MigrationInterface {
  name = 'InitialSchema1796686396476';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
    await queryRunner.query(`
            CREATE TYPE "public"."agency_tone" AS ENUM('orange', 'pink')
        `);
    await queryRunner.query(`
            CREATE TABLE "agencies" (
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "code" character varying(40) NOT NULL,
                "name" character varying(120) NOT NULL,
                "short_name" character varying(40) NOT NULL,
                "tone" "public"."agency_tone" NOT NULL,
                CONSTRAINT "UQ_agencies_code" UNIQUE ("code"),
                CONSTRAINT "PK_agencies" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "day_activities" (
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "day_id" uuid NOT NULL,
                "position" smallint NOT NULL DEFAULT '0',
                "time_label" character varying(24) NOT NULL,
                "description" text NOT NULL,
                "tour_id" uuid,
                "completed_at" TIMESTAMP WITH TIME ZONE,
                CONSTRAINT "PK_day_activities" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "idx_day_activities_day" ON "day_activities" ("day_id", "position")
        `);
    await queryRunner.query(`
            CREATE TABLE "day_notes" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "day_id" uuid NOT NULL,
                "position" smallint NOT NULL DEFAULT '0',
                "text" text NOT NULL,
                CONSTRAINT "PK_day_notes" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "idx_day_notes_day" ON "day_notes" ("day_id", "position")
        `);
    await queryRunner.query(`
            CREATE TABLE "itinerary_days" (
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "trip_id" uuid NOT NULL,
                "day_date" date NOT NULL,
                "title" character varying(160),
                "is_rest_day" boolean NOT NULL DEFAULT false,
                "observation" text,
                "observation_updated_at" TIMESTAMP WITH TIME ZONE,
                CONSTRAINT "PK_itinerary_days" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE UNIQUE INDEX "uq_itinerary_days_trip_date" ON "itinerary_days" ("trip_id", "day_date")
        `);
    await queryRunner.query(`
            CREATE TABLE "tour_details" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "tour_id" uuid NOT NULL,
                "position" smallint NOT NULL DEFAULT '0',
                "label" character varying(60) NOT NULL,
                "value" text NOT NULL,
                CONSTRAINT "PK_tour_details" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "idx_tour_details_tour" ON "tour_details" ("tour_id", "position")
        `);
    await queryRunner.query(`
            CREATE TABLE "tour_inclusions" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "tour_id" uuid NOT NULL,
                "position" smallint NOT NULL DEFAULT '0',
                "description" text NOT NULL,
                CONSTRAINT "PK_tour_inclusions" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "idx_tour_inclusions_tour" ON "tour_inclusions" ("tour_id", "position")
        `);
    await queryRunner.query(`
            CREATE TABLE "tours" (
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "trip_id" uuid NOT NULL,
                "agency_id" uuid,
                "name" character varying(120) NOT NULL,
                "payment_due" character varying(160),
                "directions" text,
                CONSTRAINT "PK_tours" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "idx_tours_trip" ON "tours" ("trip_id")
        `);
    await queryRunner.query(`
            CREATE TABLE "trip_facts" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "trip_id" uuid NOT NULL,
                "position" smallint NOT NULL DEFAULT '0',
                "label" character varying(60) NOT NULL,
                "value" character varying(160) NOT NULL,
                CONSTRAINT "PK_trip_facts" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "idx_trip_facts_trip" ON "trip_facts" ("trip_id", "position")
        `);
    await queryRunner.query(`
            CREATE TABLE "trips" (
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "slug" character varying(80) NOT NULL,
                "title" character varying(120) NOT NULL,
                "start_date" date NOT NULL,
                "end_date" date NOT NULL,
                "travelers_count" smallint NOT NULL DEFAULT '1',
                "timezone" character varying(64) NOT NULL DEFAULT 'America/Bogota',
                "payment_note" text,
                CONSTRAINT "UQ_trips_slug" UNIQUE ("slug"),
                CONSTRAINT "chk_trips_travelers" CHECK ("travelers_count" > 0),
                CONSTRAINT "chk_trips_dates" CHECK ("end_date" >= "start_date"),
                CONSTRAINT "PK_trips" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            ALTER TABLE "day_activities"
            ADD CONSTRAINT "FK_day_activities_day" FOREIGN KEY ("day_id") REFERENCES "itinerary_days"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "day_activities"
            ADD CONSTRAINT "FK_day_activities_tour" FOREIGN KEY ("tour_id") REFERENCES "tours"("id") ON DELETE
            SET NULL ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "day_notes"
            ADD CONSTRAINT "FK_day_notes_day" FOREIGN KEY ("day_id") REFERENCES "itinerary_days"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "itinerary_days"
            ADD CONSTRAINT "FK_itinerary_days_trip" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "tour_details"
            ADD CONSTRAINT "FK_tour_details_tour" FOREIGN KEY ("tour_id") REFERENCES "tours"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "tour_inclusions"
            ADD CONSTRAINT "FK_tour_inclusions_tour" FOREIGN KEY ("tour_id") REFERENCES "tours"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "tours"
            ADD CONSTRAINT "FK_tours_trip" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "tours"
            ADD CONSTRAINT "FK_tours_agency" FOREIGN KEY ("agency_id") REFERENCES "agencies"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "trip_facts"
            ADD CONSTRAINT "FK_trip_facts_trip" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "trip_facts" DROP CONSTRAINT "FK_trip_facts_trip"
        `);
    await queryRunner.query(`
            ALTER TABLE "tours" DROP CONSTRAINT "FK_tours_agency"
        `);
    await queryRunner.query(`
            ALTER TABLE "tours" DROP CONSTRAINT "FK_tours_trip"
        `);
    await queryRunner.query(`
            ALTER TABLE "tour_inclusions" DROP CONSTRAINT "FK_tour_inclusions_tour"
        `);
    await queryRunner.query(`
            ALTER TABLE "tour_details" DROP CONSTRAINT "FK_tour_details_tour"
        `);
    await queryRunner.query(`
            ALTER TABLE "itinerary_days" DROP CONSTRAINT "FK_itinerary_days_trip"
        `);
    await queryRunner.query(`
            ALTER TABLE "day_notes" DROP CONSTRAINT "FK_day_notes_day"
        `);
    await queryRunner.query(`
            ALTER TABLE "day_activities" DROP CONSTRAINT "FK_day_activities_tour"
        `);
    await queryRunner.query(`
            ALTER TABLE "day_activities" DROP CONSTRAINT "FK_day_activities_day"
        `);
    await queryRunner.query(`
            DROP TABLE "trips"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."idx_trip_facts_trip"
        `);
    await queryRunner.query(`
            DROP TABLE "trip_facts"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."idx_tours_trip"
        `);
    await queryRunner.query(`
            DROP TABLE "tours"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."idx_tour_inclusions_tour"
        `);
    await queryRunner.query(`
            DROP TABLE "tour_inclusions"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."idx_tour_details_tour"
        `);
    await queryRunner.query(`
            DROP TABLE "tour_details"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."uq_itinerary_days_trip_date"
        `);
    await queryRunner.query(`
            DROP TABLE "itinerary_days"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."idx_day_notes_day"
        `);
    await queryRunner.query(`
            DROP TABLE "day_notes"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."idx_day_activities_day"
        `);
    await queryRunner.query(`
            DROP TABLE "day_activities"
        `);
    await queryRunner.query(`
            DROP TABLE "agencies"
        `);
    await queryRunner.query(`
            DROP TYPE "public"."agency_tone"
        `);
  }
}
