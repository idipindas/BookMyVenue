import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";

import { Venue } from "./venue.entity";

export interface Slot {
  time: string;
  available: boolean;
}

const generateHourlySlots = (): Slot[] => {
  const slots: Slot[] = [];
  for (let h = 5; h < 23; h++) {
    const start = `${String(h).padStart(2, "0")}:00`;
    const end = `${String(h + 1).padStart(2, "0")}:00`;
    slots.push({ time: `${start}-${end}`, available: true });
  }
  return slots;
};

export const PREDEFINED_SLOTS: Slot[] = generateHourlySlots();

export const VALID_SLOT_TIMES = PREDEFINED_SLOTS.map((s) => s.time);

@Entity("availability")
@Unique(["venueId", "date"])
export class Availability {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index()
  @Column({ name: "venue_id", type: "uuid" })
  venueId!: string;

  @ManyToOne(() => Venue, (venue) => venue.availability, { onDelete: "CASCADE" })
  @JoinColumn({ name: "venue_id" })
  venue!: Venue;

  @Index()
  @Column({ type: "date" })
  date!: string;

  @Column({ type: "jsonb" })
  slots!: Slot[];

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt!: Date;
}
