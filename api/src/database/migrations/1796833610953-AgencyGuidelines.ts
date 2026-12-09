import { MigrationInterface, QueryRunner } from 'typeorm';

export class AgencyGuidelines1796833610953 implements MigrationInterface {
  name = 'AgencyGuidelines1796833610953';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "agencies" ADD "guidelines" text`);
    await queryRunner.query(
      `ALTER TABLE "agencies" ADD "emergency_phones" character varying(32) array NOT NULL DEFAULT '{}'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "agencies" DROP COLUMN "emergency_phones"`,
    );
    await queryRunner.query(`ALTER TABLE "agencies" DROP COLUMN "guidelines"`);
  }
}
