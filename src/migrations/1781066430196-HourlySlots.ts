import { MigrationInterface, QueryRunner } from "typeorm";

const HOURLY_SLOTS = '[{"time":"05:00-06:00","available":true},{"time":"06:00-07:00","available":true},{"time":"07:00-08:00","available":true},{"time":"08:00-09:00","available":true},{"time":"09:00-10:00","available":true},{"time":"10:00-11:00","available":true},{"time":"11:00-12:00","available":true},{"time":"12:00-13:00","available":true},{"time":"13:00-14:00","available":true},{"time":"14:00-15:00","available":true},{"time":"15:00-16:00","available":true},{"time":"16:00-17:00","available":true},{"time":"17:00-18:00","available":true},{"time":"18:00-19:00","available":true},{"time":"19:00-20:00","available":true},{"time":"20:00-21:00","available":true},{"time":"21:00-22:00","available":true},{"time":"22:00-23:00","available":true}]';

const OLD_SLOTS = '[{"time":"05:00-12:00","available":true},{"time":"12:00-17:00","available":true},{"time":"17:00-23:00","available":true}]';

export class HourlySlots1781066430196 implements MigrationInterface {
  name = "HourlySlots1781066430196";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE "availability" SET "slots" = $1::jsonb`,
      [HOURLY_SLOTS],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `UPDATE "availability" SET "slots" = $1::jsonb`,
      [OLD_SLOTS],
    );
  }
}
