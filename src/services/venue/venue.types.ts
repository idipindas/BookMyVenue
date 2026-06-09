import { VenueStatus, VenueType } from "../../entities/venue.entity";

export interface CreateVenueInput {
  name: string;
  description?: string | null;
  type: VenueType;
  address: string;
  city: string;
  state: string;
  latitude?: number | null;
  longitude?: number | null;
  capacityMin: number;
  capacityMax: number;
  pricePerHour?: number | null;
  pricePerHalfDay?: number | null;
  pricePerFullDay?: number | null;
  amenities?: string[] | null;
}

export interface UpdateVenueInput {
  name?: string;
  description?: string | null;
  type?: VenueType;
  address?: string;
  city?: string;
  state?: string;
  latitude?: number | null;
  longitude?: number | null;
  capacityMin?: number;
  capacityMax?: number;
  pricePerHour?: number | null;
  pricePerHalfDay?: number | null;
  pricePerFullDay?: number | null;
  amenities?: string[] | null;
}

export interface UpdateVenueStatusInput {
  status: VenueStatus;
  rejectionNote?: string | null;
}

export interface UploadAssetInput {
  venueId: string;
  requesterId: string;
  assetLocation?: string | null;
  buffer: Buffer;
  mimetype: string;
}

export interface VenueListFilters {
  city?: string;
  state?: string;
  type?: VenueType;
  status?: VenueStatus;
  minCapacity?: number;
  page?: number;
  limit?: number;
}
