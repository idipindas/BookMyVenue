import { AppDataSource } from '../../config/database';
import { Venue, VenueStatus } from '../../entities/Venue.entity';
import { User } from '../../entities/User.entity';
import { Booking } from '../../entities/Booking.entity';
import { Payment, PaymentStatus } from '../../entities/Payment.entity';
import { AppError } from '../../lib/errors';
import { logger } from '../../lib/logger';
import { NotificationsService } from '../notifications/notifications.service';
import { sendMail, venueApprovedEmailHtml, venueRejectedEmailHtml } from '../../lib/mailer';

const venueRepo = () => AppDataSource.getRepository(Venue);
const userRepo = () => AppDataSource.getRepository(User);
const bookingRepo = () => AppDataSource.getRepository(Booking);
const paymentRepo = () => AppDataSource.getRepository(Payment);

export const AdminService = {
  async getPendingVenues() {
    return venueRepo().find({
      where: { status: VenueStatus.PENDING },
      relations: ['owner', 'photos'],
      order: { createdAt: 'DESC', photos: { position: 'ASC' } },
    });
  },

  async approveVenue(id: string) {
    const venue = await venueRepo().findOne({ where: { id }, relations: ['owner'] });
    if (!venue) throw new AppError('VENUE_NOT_FOUND', 'Venue not found.', 404);
    venue.status = VenueStatus.APPROVED;
    venue.rejectedNote = null as unknown as string;
    const saved = await venueRepo().save(venue);

    let emailSent = false;
    try {
      await NotificationsService.create(
        venue.ownerId,
        'Venue Approved',
        `Your venue "${venue.name}" has been approved and is now live on BookMyVenue.`,
      );
      await sendMail({
        to: venue.owner.email,
        subject: `Your venue "${venue.name}" has been approved`,
        html: venueApprovedEmailHtml(venue.owner.name, venue.name),
      });
      emailSent = true;
    } catch (err) {
      logger.error({ err, venueId: id, ownerEmail: venue.owner.email }, 'Failed to send venue approval email');
    }

    return { venue: saved, emailSent };
  },

  async rejectVenue(id: string, note: string) {
    const venue = await venueRepo().findOne({ where: { id }, relations: ['owner'] });
    if (!venue) throw new AppError('VENUE_NOT_FOUND', 'Venue not found.', 404);
    venue.status = VenueStatus.REJECTED;
    venue.rejectedNote = note;
    const saved = await venueRepo().save(venue);

    let emailSent = false;
    try {
      await NotificationsService.create(
        venue.ownerId,
        'Venue Not Approved',
        `Your venue "${venue.name}" was not approved. Reason: ${note || 'No reason provided.'}`,
      );
      await sendMail({
        to: venue.owner.email,
        subject: `Update on your venue "${venue.name}"`,
        html: venueRejectedEmailHtml(venue.owner.name, venue.name, note),
      });
      emailSent = true;
    } catch (err) {
      logger.error({ err, venueId: id, ownerEmail: venue.owner.email }, 'Failed to send venue rejection email');
    }

    return { venue: saved, emailSent };
  },

  async getAllVenues(page = 1, limit = 20) {
    const [data, total] = await venueRepo().findAndCount({
      relations: ['owner'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, meta: { page, limit, total } };
  },

  async forceDeleteVenue(id: string) {
    const venue = await venueRepo().findOne({ where: { id } });
    if (!venue) throw new AppError('VENUE_NOT_FOUND', 'Venue not found.', 404);
    await venueRepo().remove(venue);
  },

  async getAllUsers(page = 1, limit = 20) {
    const [data, total] = await userRepo().findAndCount({
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data: data.map(({ passwordHash: _, ...u }) => u), meta: { page, limit, total } };
  },

  async suspendUser(id: string) {
    const user = await userRepo().findOne({ where: { id } });
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found.', 404);
    user.isSuspended = true;
    await userRepo().save(user);
  },

  async deleteUser(id: string) {
    const user = await userRepo().findOne({ where: { id } });
    if (!user) throw new AppError('USER_NOT_FOUND', 'User not found.', 404);
    await userRepo().remove(user);
  },

  async getAllBookings(page = 1, limit = 20) {
    const [data, total] = await bookingRepo().findAndCount({
      relations: ['venue', 'user'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, meta: { page, limit, total } };
  },

  async getAllPayments(page = 1, limit = 20) {
    const [data, total] = await paymentRepo().findAndCount({
      relations: ['booking'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, meta: { page, limit, total } };
  },

  async flagPayment(id: string) {
    const payment = await paymentRepo().findOne({ where: { id } });
    if (!payment) throw new AppError('PAYMENT_NOT_FOUND', 'Payment not found.', 404);
    payment.status = PaymentStatus.FAILED;
    return paymentRepo().save(payment);
  },

  async getPlatformAnalytics() {
    const totalVenues = await venueRepo().count();
    const totalUsers = await userRepo().count();
    const totalBookings = await bookingRepo().count();
    const revenueResult = await paymentRepo()
      .createQueryBuilder('p')
      .select('SUM(p.amount)', 'totalRevenue')
      .where('p.status = :status', { status: PaymentStatus.SUCCESS })
      .getRawOne();

    return {
      totalVenues,
      totalUsers,
      totalBookings,
      totalRevenue: parseFloat(revenueResult?.totalRevenue ?? '0'),
    };
  },
};
