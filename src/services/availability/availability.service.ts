import { Repository } from "typeorm";

import { AppDataSource } from "../../config/data-source";
import { Availability, PREDEFINED_SLOTS } from "../../entities/availability.entity";
import { Venue } from "../../entities/venue.entity";
import {
  CreateAvailabilityInput,
  GenerateAvailabilityInput,
  ListAvailabilityFilters,
  UpdateSlotsInput,
} from "./availability.types";

class AvailabilityService {
  private readonly availabilityRepo: Repository<Availability>;
  private readonly venueRepo: Repository<Venue>;

  constructor() {
    this.availabilityRepo = AppDataSource.getRepository(Availability);
    this.venueRepo = AppDataSource.getRepository(Venue);
  }

  async create(venueId: string, ownerId: string, input: CreateAvailabilityInput): Promise<Availability> {
    await this.assertOwnership(venueId, ownerId);
    this.assertNotPastDate(input.date);

    const existing = await this.availabilityRepo.findOneBy({ venueId, date: input.date });
    if (existing) throw new Error("Availability already exists for this date");

    const record = this.availabilityRepo.create({
      venueId,
      date: input.date,
      slots: PREDEFINED_SLOTS.map((s) => ({ ...s })),
    });

    return this.availabilityRepo.save(record);
  }

  async generate(
    venueId: string,
    ownerId: string,
    input: GenerateAvailabilityInput,
  ): Promise<{ created: number; skipped: number }> {
    await this.assertOwnership(venueId, ownerId);

    const dates = this.getDatesBetween(input.from, input.to, input.daysOfWeek);

    if (dates.length === 0) {
      throw new Error("No matching dates found in the given range for the selected days");
    }

    let created = 0;
    let skipped = 0;

    for (const date of dates) {
      const existing = await this.availabilityRepo.findOneBy({ venueId, date });

      if (existing) {
        skipped++;
        continue;
      }

      const record = this.availabilityRepo.create({
        venueId,
        date,
        slots: PREDEFINED_SLOTS.map((s) => ({ ...s })),
      });

      await this.availabilityRepo.save(record);
      created++;
    }

    return { created, skipped };
  }

  async list(venueId: string, filters: ListAvailabilityFilters): Promise<Availability[]> {
    const qb = this.availabilityRepo
      .createQueryBuilder("a")
      .where("a.venueId = :venueId", { venueId })
      .orderBy("a.date", "ASC");

    if (filters.from) qb.andWhere("a.date >= :from", { from: filters.from });
    if (filters.to) qb.andWhere("a.date <= :to", { to: filters.to });

    return qb.getMany();
  }

  async listOwner(venueId: string, ownerId: string, filters: ListAvailabilityFilters): Promise<Availability[]> {
    await this.assertOwnership(venueId, ownerId);
    return this.list(venueId, filters);
  }

  async updateSlots(
    venueId: string,
    availabilityId: string,
    ownerId: string,
    input: UpdateSlotsInput,
  ): Promise<Availability> {
    await this.assertOwnership(venueId, ownerId);

    const record = await this.availabilityRepo.findOneBy({ id: availabilityId, venueId });
    if (!record) throw new Error("Availability record not found");

    record.slots = input.slots;
    return this.availabilityRepo.save(record);
  }

  async remove(venueId: string, availabilityId: string, ownerId: string): Promise<void> {
    await this.assertOwnership(venueId, ownerId);

    const record = await this.availabilityRepo.findOneBy({ id: availabilityId, venueId });
    if (!record) throw new Error("Availability record not found");

    await this.availabilityRepo.remove(record);
  }

  // ─── private helpers ─────────────────────────────────────────────────────

  private async assertOwnership(venueId: string, ownerId: string): Promise<void> {
    const venue = await this.venueRepo.findOneBy({ id: venueId });
    if (!venue) throw new Error("Venue not found");
    if (venue.ownerId !== ownerId) throw new Error("Forbidden");
  }

  private assertNotPastDate(date: string): void {
    const today = new Date().toISOString().split("T")[0];
    if (date < today) throw new Error("Cannot create availability for a past date");
  }

  private getDatesBetween(from: string, to: string, daysOfWeek: number[]): string[] {
    const dates: string[] = [];
    const today = new Date().toISOString().split("T")[0];
    const current = new Date(from);
    const end = new Date(to);

    while (current <= end) {
      const dateStr = current.toISOString().split("T")[0];
      if (dateStr >= today && daysOfWeek.includes(current.getDay())) {
        dates.push(dateStr);
      }
      current.setDate(current.getDate() + 1);
    }

    return dates;
  }
}

export const availabilityService = new AvailabilityService();
