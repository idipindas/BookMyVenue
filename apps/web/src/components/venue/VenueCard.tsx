import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Heart, Star, Users } from 'lucide-react';
import { cn, formatCurrency, getVenueImage } from '@/lib/utils';
import type { Venue } from '@/types';
import { VENUE_TYPE_LABELS } from '@/types';

interface VenueCardProps {
  venue: Venue;
  className?: string;
}

export function VenueCard({ venue, className }: VenueCardProps) {
  const [saved, setSaved] = useState(false);
  const photo = venue.photos?.[0]?.url ?? getVenueImage(venue.type, venue.name);
  const price = venue.pricePerHour ?? venue.priceHalfDay ?? venue.priceFullDay;
  const priceLabel = venue.pricePerHour ? '/hr' : venue.priceHalfDay ? '/half day' : '/day';

  return (
    <Link
      to={`/venues/${venue.id}`}
      className={cn(
        'group flex flex-col overflow-hidden rounded-xl bg-white',
        'border border-[#E8DDD0] shadow-sm hover:-translate-y-0.5 hover:shadow-card-hover',
        'transition-all duration-300',
        className
      )}
    >
      {/* Photo — 4:3 aspect ratio */}
      <div className="relative aspect-[4/3] overflow-hidden shrink-0">
        <img
          src={photo}
          alt={venue.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Top-left: type badge */}
        <div className="absolute top-3 left-3">
          <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-white/92 text-xs font-bold text-[#171412] shadow-sm backdrop-blur-sm">
            {VENUE_TYPE_LABELS[venue.type]}
          </span>
        </div>

        {/* Top-right: save heart */}
        <button
          onClick={(e) => { e.preventDefault(); setSaved((s) => !s); }}
          className={cn(
            'absolute top-3 right-3 w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 shadow-sm',
            saved
              ? 'bg-[#D89D45] text-[#171412] scale-110'
              : 'bg-white/92 text-slate-400 backdrop-blur-sm hover:text-[#A06422] hover:scale-110'
          )}
        >
          <Heart size={14} fill={saved ? 'currentColor' : 'none'} />
        </button>

        {/* Bottom-left: star rating */}
        <div className="absolute bottom-3 left-3">
          <span className="inline-flex items-center gap-1 rounded-md bg-black/62 px-2 py-0.5 text-xs font-bold text-white backdrop-blur-sm">
            <Star size={10} fill="currentColor" className="text-[#F6D8A8]" />
            4.8
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="flex flex-col flex-1 p-4 gap-1.5">
        <h3 className="text-base font-black leading-snug text-[#171412] transition-colors group-hover:text-[#A06422] line-clamp-1">
          {venue.name}
        </h3>

        <div className="flex items-center gap-1 text-xs font-medium text-slate-500">
          <MapPin size={11} className="shrink-0" />
          <span className="truncate">{venue.city}, Kerala</span>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-[#F0E6DC] pt-3">
          <div className="flex items-center gap-1 text-xs font-medium text-slate-500">
            <Users size={11} />
            <span>{venue.capacityMin}–{venue.capacityMax} guests</span>
          </div>
          {price && (
            <div className="text-right">
              <span className="text-sm font-black text-[#171412]">{formatCurrency(price)}</span>
              <span className="ml-0.5 text-xs text-slate-500">{priceLabel}</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
