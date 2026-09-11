import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Wallet,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { VenueCard } from '@/components/venue/VenueCard';
import { PageSpinner } from '@/components/ui/Spinner';
import { useVenues } from '@/hooks/useVenues';
import { VENUE_TYPE_LABELS, VenueType } from '@/types';

const cities = ['Kochi', 'Thiruvananthapuram', 'Kozhikode', 'Thrissur', 'Kottayam', 'Munnar', 'Alappuzha'];

const venueTypeOptions = [
  { value: '', label: 'Any type' },
  ...Object.entries(VENUE_TYPE_LABELS).map(([value, label]) => ({ value, label })),
];

const collections = [
  {
    type: VenueType.BIRTHDAY_HALL,
    title: 'Celebrations',
    text: 'Birthday halls, banquet venues, and private event spaces.',
    image: '/halls/jeremy-wong-weddings-K8KiCHh4WU4-unsplash.jpg',
  },
  {
    type: VenueType.RESORT,
    title: 'Resort Gatherings',
    text: 'Scenic stays and destination-style event properties.',
    image: '/resorts/anmol-seth-hDbCjHNdF48-unsplash.jpg',
  },
  {
    type: VenueType.MEETUP,
    title: 'Work Meets',
    text: 'Meeting rooms, workshops, and focused team spaces.',
    image: '/meeting-space/benjamin-child-GWe0dlVD9e0-unsplash.jpg',
  },
];

const trust = [
  { icon: <ShieldCheck size={18} />, label: 'Verified listings' },
  { icon: <Calendar size={18} />, label: 'Availability first' },
  { icon: <Wallet size={18} />, label: 'Secure payments' },
  { icon: <CheckCircle2 size={18} />, label: 'Fast confirmation' },
];

export default function Home() {
  const navigate = useNavigate();
  const [city, setCity] = useState('');
  const [type, setType] = useState('');
  const [date, setDate] = useState('');
  const { data: featuredResult, isLoading } = useVenues({ limit: 6, page: 1 });

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (city) params.set('city', city);
    if (type) params.set('type', type);
    if (date) params.set('date', date);
    navigate(`/venues?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-[#F7F3EE] text-slate-800">
      <section className="relative overflow-hidden bg-[#171412] pt-16 text-white">
        <div className="absolute inset-y-0 right-0 hidden w-[54%] lg:block">
          <img
            src="/halls/omar-rodriguez-XYuNwlYtfLI-unsplash.jpg"
            alt=""
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#171412] via-[#171412]/35 to-transparent" />
        </div>

        <div className="relative mx-auto grid min-h-[720px] max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:py-20">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-md border border-white/12 bg-white/8 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#F6D8A8]">
              <Sparkles size={13} />
              Kerala venue booking
            </div>
            <h1 className="font-sans text-5xl font-black leading-[1.02] tracking-normal sm:text-6xl lg:text-7xl">
              Book better spaces for better events.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/70 sm:text-lg">
              Search venues by city, event type, guest count, budget, and available date. Compare the details that matter before you book.
            </p>

            <div className="mt-8 rounded-xl border border-white/12 bg-white p-3 shadow-2xl shadow-black/30">
              <div className="grid gap-2 md:grid-cols-[1fr_1fr_1fr_auto]">
                <label className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-3 text-slate-700">
                  <MapPin size={16} className="text-slate-400" />
                  <select value={city} onChange={(e) => setCity(e.target.value)} className="w-full bg-transparent text-sm font-semibold outline-none">
                    <option value="">Any city</option>
                    {cities.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
                <label className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-3 text-slate-700">
                  <Building2 size={16} className="text-slate-400" />
                  <select value={type} onChange={(e) => setType(e.target.value)} className="w-full bg-transparent text-sm font-semibold outline-none">
                    {venueTypeOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </label>
                <label className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-3 text-slate-700">
                  <Calendar size={16} className="text-slate-400" />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full bg-transparent text-sm font-semibold outline-none"
                  />
                </label>
                <button onClick={handleSearch} className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#D89D45] px-5 text-sm font-black text-[#171412] transition-colors hover:bg-[#E7B76A]">
                  <Search size={16} />
                  Search
                </button>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {trust.map((item) => (
                <div key={item.label} className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/7 px-3 py-3 text-sm font-semibold text-white/78">
                  <span className="text-[#F6D8A8]">{item.icon}</span>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden self-end lg:block">
            <div className="ml-auto grid max-w-md gap-3">
              {collections.map((item) => (
                <Link
                  key={item.type}
                  to={`/venues?type=${item.type}`}
                  className="group grid grid-cols-[112px_1fr] overflow-hidden rounded-lg border border-white/12 bg-white/10 text-left backdrop-blur-sm transition-transform hover:-translate-y-0.5"
                >
                  <img src={item.image} alt={item.title} className="h-28 w-full object-cover" />
                  <div className="p-4">
                    <p className="text-sm font-black text-white">{item.title}</p>
                    <p className="mt-1 text-xs leading-5 text-white/62">{item.text}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-[#A06422]">Popular now</p>
            <h2 className="mt-2 font-sans text-3xl font-black tracking-normal text-[#171412]">Venues people are checking</h2>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate('/venues')} className="hidden gap-1.5 sm:flex">
            View all <ArrowRight size={14} />
          </Button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16"><PageSpinner /></div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredResult?.data.slice(0, 6).map((venue) => (
              <VenueCard key={venue.id} venue={venue} />
            ))}
          </div>
        )}
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-7 max-w-2xl">
            <p className="text-xs font-black uppercase tracking-[0.16em] text-[#A06422]">Choose by occasion</p>
            <h2 className="mt-2 font-sans text-3xl font-black tracking-normal text-[#171412]">Start with the event you are planning</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {collections.map((item) => (
              <Link key={item.type} to={`/venues?type=${item.type}`} className="group relative block aspect-[4/3] overflow-hidden rounded-xl">
                <img src={item.image} alt={item.title} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/78 via-black/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-xl font-black text-white">{item.title}</p>
                  <p className="mt-1 max-w-xs text-sm leading-6 text-white/72">{item.text}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 pb-24 sm:px-6 md:pb-14">
        <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-xl bg-[#171412] p-6 text-white sm:p-8">
            <p className="text-xs font-black uppercase tracking-[0.16em] text-[#F6D8A8]">Why customers use it</p>
            <h2 className="mt-3 font-sans text-3xl font-black tracking-normal">No calls until you know the venue fits.</h2>
            <p className="mt-4 text-sm leading-7 text-white/65">
              Browse photos, capacity, pricing, city, and available date first. Then book or sign in only when you are ready.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { value: '500+', label: 'venues listed' },
              { value: '14', label: 'Kerala cities' },
              { value: '4.8', label: 'average rating' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-[#E8DDD0] bg-white p-6">
                <p className="text-4xl font-black text-[#171412]">{stat.value}</p>
                <p className="mt-2 text-sm font-semibold text-slate-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
