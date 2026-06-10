import { MigrationInterface, QueryRunner } from "typeorm";

export class VenueAvailabilityModule1781065971470 implements MigrationInterface {
    name = 'VenueAvailabilityModule1781065971470'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "availability" DROP COLUMN "start_time"`);
        await queryRunner.query(`ALTER TABLE "availability" DROP COLUMN "end_time"`);
        await queryRunner.query(`ALTER TABLE "availability" DROP COLUMN "slot_type"`);
        await queryRunner.query(`DROP TYPE "public"."availability_slot_type_enum"`);
        await queryRunner.query(`ALTER TABLE "availability" DROP COLUMN "status"`);
        await queryRunner.query(`DROP TYPE "public"."availability_status_enum"`);
        await queryRunner.query(`ALTER TABLE "availability" ADD "slots" jsonb`);
        await queryRunner.query(`UPDATE "availability" SET "slots" = '[{"time":"05:00-12:00","available":true},{"time":"12:00-17:00","available":true},{"time":"17:00-23:00","available":true}]'`);
        await queryRunner.query(`ALTER TABLE "availability" ALTER COLUMN "slots" SET NOT NULL`);
        await queryRunner.query(`CREATE INDEX "IDX_6e23d4ea3847f51392f4d5f8a4" ON "availability" ("venue_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_e1d567785af01e81a94a8fcf59" ON "availability" ("date") `);
        await queryRunner.query(`ALTER TABLE "availability" ADD CONSTRAINT "UQ_01d4700a20399521f1544fb6011" UNIQUE ("venue_id", "date")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "availability" DROP CONSTRAINT "UQ_01d4700a20399521f1544fb6011"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_e1d567785af01e81a94a8fcf59"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_6e23d4ea3847f51392f4d5f8a4"`);
        await queryRunner.query(`ALTER TABLE "availability" DROP COLUMN "slots"`);
        await queryRunner.query(`CREATE TYPE "public"."availability_status_enum" AS ENUM('available', 'booked', 'blocked')`);
        await queryRunner.query(`ALTER TABLE "availability" ADD "status" "public"."availability_status_enum" NOT NULL DEFAULT 'available'`);
        await queryRunner.query(`CREATE TYPE "public"."availability_slot_type_enum" AS ENUM('morning', 'afternoon', 'evening', 'full_day')`);
        await queryRunner.query(`ALTER TABLE "availability" ADD "slot_type" "public"."availability_slot_type_enum" NOT NULL`);
        await queryRunner.query(`ALTER TABLE "availability" ADD "end_time" TIME NOT NULL`);
        await queryRunner.query(`ALTER TABLE "availability" ADD "start_time" TIME NOT NULL`);
    }

}
