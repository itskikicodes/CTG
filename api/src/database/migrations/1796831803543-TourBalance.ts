import { MigrationInterface, QueryRunner } from 'typeorm';

export class TourBalance1796831803543 implements MigrationInterface {
  name = 'TourBalance1796831803543';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "tours" ADD "balance_due" integer`);
    await queryRunner.query(
      `ALTER TABLE "tours" ADD "balance_paid_at" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "tours" ADD CONSTRAINT "chk_tours_balance_due" CHECK ("balance_due" >= 0)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "tours" DROP CONSTRAINT "chk_tours_balance_due"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tours" DROP COLUMN "balance_paid_at"`,
    );
    await queryRunner.query(`ALTER TABLE "tours" DROP COLUMN "balance_due"`);
  }
}
