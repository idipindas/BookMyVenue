import { MigrationInterface, QueryRunner } from "typeorm";

export class VenueModule1780922757660 implements MigrationInterface {
    name = 'VenueModule1780922757660'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "venue_assets" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "venue_id" uuid NOT NULL, "asset_location" character varying(255), "url" character varying(2000) NOT NULL, "path" character varying(500) NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_e4457b742aa3b61df36812367d2" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."venues_type_enum" AS ENUM('birthday Hall', 'cafe', 'hotel', 'resort', 'auditorium', 'meetup hall', 'mall', 'venue hall')`);
        await queryRunner.query(`CREATE TYPE "public"."venues_status_enum" AS ENUM('pending', 'approved', 'rejected', 'inactive')`);
        await queryRunner.query(`CREATE TABLE "venues" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "owner_id" uuid NOT NULL, "name" character varying(255) NOT NULL, "description" text, "type" "public"."venues_type_enum" NOT NULL, "address" character varying(500) NOT NULL, "city" character varying(100) NOT NULL, "state" character varying(100) NOT NULL, "latitude" numeric(10,7), "longitude" numeric(10,7), "capacity_min" integer NOT NULL, "capacity_max" integer NOT NULL, "price_per_hour" numeric(10,2), "price_per_half_day" numeric(10,2), "price_per_full_day" numeric(10,2), "amenities" text array DEFAULT '{}', "status" "public"."venues_status_enum" NOT NULL DEFAULT 'pending', "rejection_note" text, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_cb0f885278d12384eb7a81818be" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "venue_assets" ADD CONSTRAINT "FK_98505417f29872b81960b5dcd62" FOREIGN KEY ("venue_id") REFERENCES "venues"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "venues" ADD CONSTRAINT "FK_8cb5cf3df16fc75663f85b5b35c" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "venues" DROP CONSTRAINT "FK_8cb5cf3df16fc75663f85b5b35c"`);
        await queryRunner.query(`ALTER TABLE "venue_assets" DROP CONSTRAINT "FK_98505417f29872b81960b5dcd62"`);
        await queryRunner.query(`DROP TABLE "venues"`);
        await queryRunner.query(`DROP TYPE "public"."venues_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."venues_type_enum"`);
        await queryRunner.query(`DROP TABLE "venue_assets"`);
    }

}
