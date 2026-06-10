import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

import { User } from "./user.entity";
import { VenueAsset } from "./venue-asset.entity";
import { Availability } from "./availability.entity";

export enum VenueType {
  BIRTHDAY_HALL = "birthday Hall",
  CAFE = "cafe",
  HOTEL = "hotel",
  RESORT = "resort",
  AUDITORIUM = "auditorium",
  MEETUP_HALL = "meetup hall",
  MALL = "mall",
  VENUE_HALL = "venue hall",
}

export enum VenueStatus {
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected",
  INACTIVE = "inactive",
}

const decimalTransformer = {
  to: (value: number | null | undefined) => value ?? null,
  from: (value: string | null) => (value !== null ? parseFloat(value) : null),
};

@Entity({ name: "venues" })
export class Venue {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "owner_id", type: "uuid" })
  ownerId!: string;

  @ManyToOne(() => User, { onDelete: "CASCADE" })
  @JoinColumn({ name: "owner_id" })
  owner!: User;

  @Column({ type: "varchar", length: 255 })
  name!: string;

  @Column({ type: "text", nullable: true })
  description!: string | null;

  @Column({ type: "enum", enum: VenueType })
  type!: VenueType;

  @Column({ type: "varchar", length: 500 })
  address!: string;

  @Column({ type: "varchar", length: 100 })
  city!: string;

  @Column({ type: "varchar", length: 100 })
  state!: string;

  @Column({
    type: "decimal",
    precision: 10,
    scale: 7,
    nullable: true,
    transformer: decimalTransformer,
  })
  latitude!: number | null;

  @Column({
    type: "decimal",
    precision: 10,
    scale: 7,
    nullable: true,
    transformer: decimalTransformer,
  })
  longitude!: number | null;

  @Column({ name: "capacity_min", type: "int" })
  capacityMin!: number;

  @Column({ name: "capacity_max", type: "int" })
  capacityMax!: number;

  @Column({
    name: "price_per_hour",
    type: "decimal",
    precision: 10,
    scale: 2,
    nullable: true,
    transformer: decimalTransformer,
  })
  pricePerHour!: number | null;

  @Column({
    name: "price_per_half_day",
    type: "decimal",
    precision: 10,
    scale: 2,
    nullable: true,
    transformer: decimalTransformer,
  })
  pricePerHalfDay!: number | null;

  @Column({
    name: "price_per_full_day",
    type: "decimal",
    precision: 10,
    scale: 2,
    nullable: true,
    transformer: decimalTransformer,
  })
  pricePerFullDay!: number | null;

  @Column("text", { array: true, nullable: true, default: [] })
  amenities!: string[] | null;

  @Column({ type: "enum", enum: VenueStatus, default: VenueStatus.PENDING })
  status!: VenueStatus;

  @Column({ name: "rejection_note", type: "text", nullable: true })
  rejectionNote!: string | null;

  @OneToMany(() => VenueAsset, (asset) => asset.venue, { cascade: true })
  assets!: VenueAsset[];


  @OneToMany("Availability", "venue")
  availability!: Availability[];
  
  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt!: Date;
  
}
