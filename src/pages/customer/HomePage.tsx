import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Globe,
  Headphones,
  Lock,
  Navigation,
} from 'lucide-react';
import { CustomerLayout } from '../../components/layout/CustomerLayout';
import { BookingSearchWidget } from '../../components/booking/BookingSearchWidget';
import { useTatito } from '../../store/TatitoContext';
import { IMG_HERO } from '../../mock/data';
import { ServiceType } from '../../types/tatito';
import {
  FlatBusIcon,
  FlatCarIcon,
  FlatHotelIcon,
  FlatMetroIcon,
  FlatParcelIcon,
  FlatPlaneIcon,
  FlatTrainIcon,
  FlatVanIcon,
} from '../../components/ui/NavFlatIcons';

export const HomePage: React.FC = () => {
  const { setSearchCriteria } = useTatito();
  const navigate = useNavigate();

  const exploreCards: Array<{
    title: string;
    subtitle: string;
    detail: string;
    meta: string;
    icon: React.ComponentType<{ className?: string }>;
    serviceType: ServiceType;
    featured?: boolean;
  }> = [
    {
      title: 'Local Rides',
      subtitle: 'Bike, Auto, Cab & Hourly Rentals',
      detail: 'Instant dispatch with OTP verification',
      meta: 'LIVE DISPATCH',
      icon: FlatCarIcon,
      serviceType: 'local',
      featured: true,
    },
    {
      title: 'Bus Tickets',
      subtitle: 'Seater, Sleeper & AC Coaches',
      detail: 'Seats, boarding points & e-ticket',
      meta: 'INTERCITY',
      icon: FlatBusIcon,
      serviceType: 'outstation',
    },
    {
      title: 'Train Tickets',
      subtitle: 'Rail journeys across networks',
      detail: 'Classes, availability & berth preference',
      meta: 'RAIL NETWORK',
      icon: FlatTrainIcon,
      serviceType: 'outstation',
    },
    {
      title: 'Flights',
      subtitle: 'One-way, return & multi-city',
      detail: 'Airport transfers & flight-synced pickup',
      meta: 'AIRPORT SYNC',
      icon: FlatPlaneIcon,
      serviceType: 'airport',
    },
    {
      title: 'Metro & Transit',
      subtitle: 'Metro, MMTS & urban rail',
      detail: 'Single, return, passes & QR tickets',
      meta: 'URBAN RAIL',
      icon: FlatMetroIcon,
      serviceType: 'local',
    },
    {
      title: 'Hotels',
      subtitle: 'Hotels, stays & chauffeur packages',
      detail: 'Rooms, guests, offers & checkout',
      meta: 'STAYS',
      icon: FlatHotelIcon,
      serviceType: 'rental',
    },
    {
      title: 'Parcel Delivery',
      subtitle: 'Pickup to doorstep',
      detail: 'Tracking, OTP & proof of delivery',
      meta: 'EXPRESS',
      icon: FlatParcelIcon,
      serviceType: 'local',
    },
    {
      title: 'Private Travel',
      subtitle: 'Cars, SUVs & group vehicles',
      detail: 'Custom trips & dedicated captain',
      meta: 'CHARTER',
      icon: FlatVanIcon,
      serviceType: 'rental',
    },
  ];

  const capabilities = [
    {
      title: 'Global-ready',
      desc: 'Country, currency & language architecture',
      icon: Globe,
    },
    {
      title: 'Secure checkout',
      desc: 'Payment gateway-ready flow',
      icon: Lock,
    },
    {
      title: 'Live tracking',
      desc: 'Rides & parcel lifecycle tracking',
      icon: Navigation,
    },
    {
      title: '24/7 support',
      desc: 'Human + digital assistance',
      icon: Headphones,
    },
  ];

  const handleExploreSelect = (serviceType: ServiceType) => {
    setSearchCriteria((prev) => ({
      ...prev,
      serviceType,
    }));
    navigate(`/search?service=${serviceType}`);
  };

  return (
    <CustomerLayout>
      {/* Hero with Booking Search Widget — seamlessly layered on the single continuous canvas gradient */}
      <section className="relative text-[#FDFDFD] overflow-hidden">
        <img
          src={IMG_HERO}
          alt="Tatito Ride expressway travel"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-soft-light [mask-image:linear-gradient(to_bottom,rgba(0,0,0,0.65)_0%,rgba(0,0,0,0.25)_68%,transparent_100%)]"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-7 pb-8 lg:pt-9 lg:pb-10">
          <BookingSearchWidget />
        </div>
      </section>

      {/* Explore Services — Architectural 1px Hairline Bento Grid layered smoothly over deep navy */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-10 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#FDF0B1]">
              Explore Services
            </div>
            <h2 className="text-2xl sm:text-[30px] font-semibold font-display tracking-[-0.03em] leading-[1.15] text-[#FDFDFD] mt-1.5 text-balance">
              Everything you need to move.
            </h2>
          </div>
          <p className="text-[13.5px] text-[#D0D1D3]">
            Designed for local travel and global expansion.
          </p>
        </div>

        {/* Unified 1px Border Frame */}
        <div className="border border-[#4EB3F8]/25 rounded-xl overflow-hidden bg-[#05294F]/55 backdrop-blur-md shadow-[0_24px_60px_-20px_rgba(5,41,79,0.75)]">
          {/* 4x2 Hairline Matrix */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[#4EB3F8]/18">
            {exploreCards.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.title}
                  type="button"
                  onClick={() => handleExploreSelect(card.serviceType)}
                  className={`relative text-left p-6 transition-colors flex flex-col justify-between min-h-[158px] group focus:outline-none focus-visible:bg-[#036AB2]/45 ${
                    card.featured
                      ? 'bg-[#036AB2]/35 hover:bg-[#036AB2]/55'
                      : 'bg-[#05294F]/70 hover:bg-[#036AB2]/40'
                  }`}
                >
                  {card.featured && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-[2px] bg-[#4EB3F8]"
                    />
                  )}

                  {/* Top Row: Clean Icon + Mono Tag + Hover Arrow */}
                  <div className="flex items-center justify-between gap-2 w-full">
                    <div className="inline-flex items-center gap-3">
                      <Icon className="w-[60px] h-[60px] shrink-0" />
                      <span className="font-mono text-[10px] tracking-[0.08em] text-[#D0D1D3]/75 uppercase">
                        {card.meta}
                      </span>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#D0D1D3]/45 group-hover:text-[#FDF0B1] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                  </div>

                  {/* Bottom Text Block */}
                  <div className="mt-6">
                    <h3 className="text-[16px] font-semibold font-display tracking-[-0.02em] text-[#FDFDFD]">
                      {card.title}
                    </h3>
                    <p className="text-[13px] text-[#D0D1D3] mt-1 leading-[1.45]">
                      {card.subtitle}
                    </p>
                    <div className="text-[12px] text-[#D0D1D3]/70 group-hover:text-[#FDFDFD] mt-2 transition-colors">
                      {card.detail}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Integrated Bottom 4-Column Capability Bar */}
          <div className="border-t border-[#4EB3F8]/20 bg-[#0B0B0B]/35 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#4EB3F8]/18">
            {capabilities.map((cap) => {
              const Icon = cap.icon;
              return (
                <div key={cap.title} className="px-6 py-4 flex items-start gap-3">
                  <Icon className="w-4 h-4 text-[#4EB3F8] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[13px] font-medium text-[#FDFDFD] tracking-[-0.01em]">
                      {cap.title}
                    </div>
                    <p className="text-[12px] text-[#D0D1D3]/80 mt-0.5">{cap.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </CustomerLayout>
  );
};
