import { Slot } from "../../entities/availability.entity";

export interface CreateAvailabilityInput {
  date: string;
}

export interface GenerateAvailabilityInput {
  from: string;
  to: string;
  daysOfWeek: number[];
}

export interface UpdateSlotsInput {
  slots: Slot[];
}

export interface ListAvailabilityFilters {
  from?: string;
  to?: string;
}
