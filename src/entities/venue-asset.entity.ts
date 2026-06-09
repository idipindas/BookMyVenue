import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

import { Venue } from "./venue.entity";

@Entity({ name: "venue_assets" })
export class VenueAsset {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "venue_id", type: "uuid" })
  venueId!: string;

  @ManyToOne(() => Venue, (venue) => venue.assets, { onDelete: "CASCADE" })
  @JoinColumn({ name: "venue_id" })
  venue!: Venue;

  @Column({ name: "asset_location", type: "varchar", length: 255, nullable: true })
  assetLocation!: string | null;

  @Column({ type: "varchar", length: 2000 })
  url!: string;

  @Column({ type: "varchar", length: 500 })
  path!: string;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt!: Date;
}
