import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { BookingStatus, VenueStatus, PaymentStatus, VenueType } from '@/types';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number | null | undefined): string {
  if (amount == null) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getBookingStatusColor(status: BookingStatus): string {
  const map: Record<BookingStatus, string> = {
    [BookingStatus.PENDING]: 'warning',
    [BookingStatus.CONFIRMED]: 'success',
    [BookingStatus.CANCELLED]: 'error',
    [BookingStatus.COMPLETED]: 'primary',
  };
  return map[status];
}

export function getVenueStatusColor(status: VenueStatus): string {
  const map: Record<VenueStatus, string> = {
    [VenueStatus.PENDING]: 'warning',
    [VenueStatus.APPROVED]: 'success',
    [VenueStatus.REJECTED]: 'error',
    [VenueStatus.INACTIVE]: 'muted',
  };
  return map[status];
}

export function getPaymentStatusColor(status: PaymentStatus): string {
  const map: Record<PaymentStatus, string> = {
    [PaymentStatus.PENDING]: 'warning',
    [PaymentStatus.SUCCESS]: 'success',
    [PaymentStatus.FAILED]: 'error',
    [PaymentStatus.REFUNDED]: 'primary',
  };
  return map[status];
}

export function generateTimeSlots(): string[] {
  const slots: string[] = [];
  for (let h = 8; h <= 20; h++) {
    slots.push(`${String(h).padStart(2, '0')}:00`);
  }
  return slots;
}

export function getVenuePlaceholderGradient(name: string): string {
  const gradients = [
    'from-teal-500 to-cyan-600',
    'from-emerald-500 to-teal-600',
    'from-amber-500 to-orange-600',
    'from-blue-500 to-indigo-600',
    'from-violet-500 to-purple-600',
    'from-rose-500 to-pink-600',
  ];
  const index = name.charCodeAt(0) % gradients.length;
  return gradients[index];
}

const venueImagesByType: Record<VenueType, string[]> = {
  [VenueType.BIRTHDAY_HALL]: [
    '/halls/jeremy-wong-weddings-K8KiCHh4WU4-unsplash.jpg',
    '/halls/omar-rodriguez-XYuNwlYtfLI-unsplash.jpg',
    '/halls/engin-akyurt-i3rFV6ULk-o-unsplash.jpg',
  ],
  [VenueType.CAFE]: [
    '/cafe/petr-sevcovic-qE1jxYXiwOA-unsplash.jpg',
    '/cafe/daan-evers-tKN1WXrzQ3s-unsplash.jpg',
    '/cafe/keghan-crossland-ZZxmc66SjfM-unsplash.jpg',
  ],
  [VenueType.HOTEL]: [
    '/resorts/sasha-kaunas-TAgGZWz6Qg8-unsplash.jpg',
    '/resorts/paolo-nicolello-2gOxKj594nM-unsplash.jpg',
  ],
  [VenueType.RESORT]: [
    '/resorts/anmol-seth-hDbCjHNdF48-unsplash.jpg',
    '/resorts/paolo-nicolello-2gOxKj594nM-unsplash.jpg',
    '/resorts/sasha-kaunas-TAgGZWz6Qg8-unsplash.jpg',
  ],
  [VenueType.AUDITORIUM]: [
    '/halls/engin-akyurt-i3rFV6ULk-o-unsplash.jpg',
    '/halls/omar-rodriguez-XYuNwlYtfLI-unsplash.jpg',
  ],
  [VenueType.MEETUP]: [
    '/meeting-space/benjamin-child-GWe0dlVD9e0-unsplash.jpg',
    '/meeting-space/rodeo-project-management-software-ONe-snuCaqQ-unsplash.jpg',
  ],
  [VenueType.MALL]: [
    '/mall/julia-taubitz-oQrC1ToY4xY-unsplash.jpg',
    '/mall/andy-wang-brqQcWhP7UI-unsplash.jpg',
  ],
  [VenueType.VENUE_HALL]: [
    '/halls/jeremy-wong-weddings-K8KiCHh4WU4-unsplash.jpg',
    '/halls/omar-rodriguez-XYuNwlYtfLI-unsplash.jpg',
  ],
};

export function getVenueImage(type: VenueType, name = ''): string {
  const images = venueImagesByType[type] ?? venueImagesByType[VenueType.VENUE_HALL];
  const seed = Array.from(name).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return images[seed % images.length];
}
