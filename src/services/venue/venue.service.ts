import sharp from "sharp";
import { Repository } from "typeorm";

import { cloudinary } from "../../config/cloudinary";
import { AppDataSource } from "../../config/data-source";
import { UserRole } from "../../entities/user.entity";
import { VenueAsset } from "../../entities/venue-asset.entity";
import { Venue, VenueStatus } from "../../entities/venue.entity";
import {
  CreateVenueInput,
  UpdateVenueInput,
  UpdateVenueStatusInput,
  UploadAssetInput,
  VenueListFilters,
} from "./venue.types";

class VenueService {
  private readonly venueRepo: Repository<Venue>;
  private readonly assetRepo: Repository<VenueAsset>;

  constructor() {
    this.venueRepo = AppDataSource.getRepository(Venue);
    this.assetRepo = AppDataSource.getRepository(VenueAsset);
  }

  async create(ownerId: string, input: CreateVenueInput): Promise<Venue> {
    this.assertCapacity(input.capacityMin, input.capacityMax);
    this.assertPricing(
      input.pricePerHour,
      input.pricePerHalfDay,
      input.pricePerFullDay,
    );

    const venue = this.venueRepo.create({
      ...input,
      ownerId,
      status: VenueStatus.PENDING,
      rejectionNote: null,
    });

    return this.venueRepo.save(venue);
  }

  async list(
    filters: VenueListFilters,
    requesterId?: string,
    requesterRole?: UserRole,
  ): Promise<{
    data: Venue[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const page = Math.max(1, filters.page ?? 1);
    const limit = Math.min(50, Math.max(1, filters.limit ?? 10));
    const skip = (page - 1) * limit;

    const qb = this.venueRepo
      .createQueryBuilder("venue")
      .leftJoinAndSelect("venue.assets", "assets")
      .skip(skip)
      .take(limit)
      .orderBy("venue.createdAt", "DESC");

    if (requesterRole === UserRole.OWNER && requesterId) {
      qb.andWhere("venue.ownerId = :ownerId", { ownerId: requesterId });
    } else if (requesterRole !== UserRole.ADMIN) {
      qb.andWhere("venue.status = :status", {
        status: filters.status ? filters.status : VenueStatus.APPROVED,
      });
    }

    if (requesterRole === UserRole.ADMIN && filters.status) {
      qb.andWhere("venue.status = :status", { status: filters.status });
    }

    if (filters.city) {
      qb.andWhere("LOWER(venue.city) = LOWER(:city)", { city: filters.city });
    }
    if (filters.state) {
      qb.andWhere("LOWER(venue.state) = LOWER(:state)", {
        state: filters.state,
      });
    }
    if (filters.type) {
      qb.andWhere("venue.type = :type", { type: filters.type });
    }
    if (filters.minCapacity !== undefined) {
      qb.andWhere("venue.capacityMax >= :minCapacity", {
        minCapacity: filters.minCapacity,
      });
    }

    const [data, total] = await qb.getManyAndCount();

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(
    id: string,
    requesterId?: string,
    requesterRole?: UserRole,
  ): Promise<Venue> {
    const venue = await this.venueRepo.findOne({
      where: { id },
      relations: ["assets", "owner"],
    });

    if (!venue) throw new Error("Venue not found");

    const isOwner =
      requesterRole === UserRole.OWNER && venue.ownerId === requesterId;
    const isAdmin = requesterRole === UserRole.ADMIN;
    const isApproved = venue.status === VenueStatus.APPROVED;

    if (!isOwner && !isAdmin && !isApproved) {
      throw new Error("Venue not found");
    }

    return venue;
  }

  async update(
    id: string,
    requesterId: string,
    requesterRole: UserRole,
    input: UpdateVenueInput,
  ): Promise<Venue> {
    const venue = await this.findOwnedOrAdminVenue(
      id,
      requesterId,
      requesterRole,
    );

    const capacityMin = input.capacityMin ?? venue.capacityMin;
    const capacityMax = input.capacityMax ?? venue.capacityMax;
    this.assertCapacity(capacityMin, capacityMax);

    const pricePerHour =
      "pricePerHour" in input ? input.pricePerHour : venue.pricePerHour;
    const pricePerHalfDay =
      "pricePerHalfDay" in input
        ? input.pricePerHalfDay
        : venue.pricePerHalfDay;
    const pricePerFullDay =
      "pricePerFullDay" in input
        ? input.pricePerFullDay
        : venue.pricePerFullDay;
    this.assertPricing(pricePerHour, pricePerHalfDay, pricePerFullDay);

    Object.assign(venue, input);
    return this.venueRepo.save(venue);
  }

  async updateStatus(
    id: string,
    input: UpdateVenueStatusInput,
  ): Promise<Venue> {
    const venue = await this.venueRepo.findOneBy({ id });
    if (!venue) throw new Error("Venue not found");

    if (input.status === VenueStatus.REJECTED && !input.rejectionNote?.trim()) {
      throw new Error("rejectionNote is required when rejecting a venue");
    }

    venue.status = input.status;
    venue.rejectionNote =
      input.status === VenueStatus.REJECTED
        ? (input.rejectionNote ?? null)
        : null;

    return this.venueRepo.save(venue);
  }

  async remove(
    id: string,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<void> {
    const venue = await this.findOwnedOrAdminVenue(
      id,
      requesterId,
      requesterRole,
    );
    await this.venueRepo.remove(venue);
  }

  async uploadAsset(input: UploadAssetInput): Promise<VenueAsset> {
    const venue = await this.venueRepo.findOneBy({ id: input.venueId });
    if (!venue) throw new Error("Venue not found");

    if (venue.ownerId !== input.requesterId) {
      throw new Error("Forbidden");
    }

    const compressed = await sharp(input.buffer)
      .resize({ width: 1920, height: 1080, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();

    const dataUri = `data:image/webp;base64,${compressed.toString("base64")}`;

    const uploadResult = await cloudinary.uploader.upload(dataUri, {
      folder: `bookmyvenue/venues/${input.venueId}`,
      resource_type: "image",
      quality: "auto",
      fetch_format: "auto",
    });

    const asset = this.assetRepo.create({
      venueId: input.venueId,
      assetLocation: input.assetLocation ?? null,
      url: uploadResult.secure_url,
      path: uploadResult.public_id,
    });

    return this.assetRepo.save(asset);
  }

  async deleteAsset(
    venueId: string,
    assetId: string,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<void> {
    const asset = await this.assetRepo.findOne({
      where: { id: assetId, venueId },
      relations: ["venue"],
    });

    if (!asset) throw new Error("Asset not found");

    const isOwner =
      requesterRole === UserRole.OWNER && asset.venue.ownerId === requesterId;
    const isAdmin = requesterRole === UserRole.ADMIN;

    if (!isOwner && !isAdmin) throw new Error("Forbidden");

    await cloudinary.uploader.destroy(asset.path);
    await this.assetRepo.remove(asset);
  }

  private async findOwnedOrAdminVenue(
    id: string,
    requesterId: string,
    requesterRole: UserRole,
  ): Promise<Venue> {
    const venue = await this.venueRepo.findOneBy({ id });
    if (!venue) throw new Error("Venue not found");

    if (requesterRole !== UserRole.ADMIN && venue.ownerId !== requesterId) {
      throw new Error("Forbidden");
    }

    return venue;
  }

  private assertCapacity(
    min: number | undefined,
    max: number | undefined,
  ): void {
    if (min !== undefined && max !== undefined && max < min) {
      throw new Error(
        "capacityMax must be greater than or equal to capacityMin",
      );
    }
  }

  private assertPricing(
    perHour: number | null | undefined,
    perHalfDay: number | null | undefined,
    perFullDay: number | null | undefined,
  ): void {
    const hasAtLeastOne =
      (perHour != null && perHour >= 0) ||
      (perHalfDay != null && perHalfDay >= 0) ||
      (perFullDay != null && perFullDay >= 0);

    if (!hasAtLeastOne) {
      throw new Error(
        "At least one pricing field (pricePerHour, pricePerHalfDay, or pricePerFullDay) must be provided",
      );
    }
  }
}

export const venueService = new VenueService();
