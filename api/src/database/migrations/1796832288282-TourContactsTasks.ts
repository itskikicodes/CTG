import { MigrationInterface, QueryRunner } from 'typeorm';

export class TourContactsTasks1796832288282 implements MigrationInterface {
  name = 'TourContactsTasks1796832288282';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "tour_tasks" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "tour_id" uuid NOT NULL, "position" smallint NOT NULL DEFAULT '0', "text" text NOT NULL, "done_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_tour_tasks" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_tour_tasks_tour" ON "tour_tasks"  ("tour_id", "position") `,
    );
    await queryRunner.query(
      `ALTER TABLE "tours" ADD "contact_name" character varying(120)`,
    );
    await queryRunner.query(
      `ALTER TABLE "tours" ADD "contact_phone" character varying(32)`,
    );
    await queryRunner.query(
      `ALTER TABLE "tours" ADD "contact_note" character varying(160)`,
    );
    await queryRunner.query(
      `ALTER TABLE "tour_tasks" ADD CONSTRAINT "FK_tour_tasks_tour" FOREIGN KEY ("tour_id") REFERENCES "tours"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "tour_tasks" DROP CONSTRAINT "FK_tour_tasks_tour"`,
    );
    await queryRunner.query(`ALTER TABLE "tours" DROP COLUMN "contact_note"`);
    await queryRunner.query(`ALTER TABLE "tours" DROP COLUMN "contact_phone"`);
    await queryRunner.query(`ALTER TABLE "tours" DROP COLUMN "contact_name"`);
    await queryRunner.query(`DROP INDEX "public"."idx_tour_tasks_tour"`);
    await queryRunner.query(`DROP TABLE "tour_tasks"`);
  }
}
