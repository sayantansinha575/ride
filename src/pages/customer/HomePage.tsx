import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomerLayout } from '../../components/layout/CustomerLayout';
import { BookingSearchWidget } from '../../components/booking/BookingSearchWidget';
import { useTatito } from '../../store/TatitoContext';
import { IMG_HERO } from '../../mock/data';
import { BookingTabId } from '../../components/booking/bookingTabs';
import {
  ServiceAutoSvg,
  ServiceBikeTaxiSvg,
  ServiceCabSvg,
  ServiceMetroSvg,
  ServiceParcelSvg,
  ServiceTravelStaySvg,
} from '../../components/booking/HomeServiceIllustrations';
import imgQuickPickup from '../../assets/images/offer_quick_pickup_1796456619384.jpg';
import imgBestFares from '../../assets/images/offer_best_fares_1796456620316.jpg';
import imgNeverTooFar from '../../assets/images/offer_never_too_far_1796456620067.jpg';

export const HomePage: React.FC = () => {
  const { selectBookingTab } = useTatito();
  const navigate = useNavigate();

  const serviceCards: Array<{
    id: string;
    title: string;
    description: string;
    illustration: React.ComponentType<{ className?: string }>;
    tabId: BookingTabId;
    route: string;
  }> = [
    {
      id: 'bike-taxi',
      title: 'Bike-Taxi',
      description: 'Beat traffic, ride quicker',
      illustration: ServiceBikeTaxiSvg,
      tabId: 'rides',
      route: '/rides?vehicle=bike',
    },
    {
      id: 'auto',
      title: 'Auto',
      description: 'Everyday autos, made easy',
      illustration: ServiceAutoSvg,
      tabId: 'rides',
      route: '/rides?vehicle=auto',
    },
    {
      id: 'cab',
      title: 'Cab',
      description: 'Comfort for every journey',
      illustration: ServiceCabSvg,
      tabId: 'rides',
      route: '/rides?vehicle=cab_non_ac',
    },
    {
      id: 'parcel',
      title: 'Parcel',
      description: 'Quick, secure & insured deliveries',
      illustration: ServiceParcelSvg,
      tabId: 'parcel',
      route: '/search?service=local',
    },
    {
      id: 'travel-stay',
      title: 'Travel and Stay',
      description: 'One app, entire journey',
      illustration: ServiceTravelStaySvg,
      tabId: 'hotels',
      route: '/search?service=rental',
    },
    {
      id: 'metro-ticket',
      title: 'Metro Ticket',
      description: 'Rides to and from the metro',
      illustration: ServiceMetroSvg,
      tabId: 'metro',
      route: '/search?service=local',
    },
  ];

  const offerCards = [
    {
      id: 'quick-pickup',
      title: 'Quick Pickup',
      description:
        'Pickups within minutes that help you save time on every ride. A Tatito Ride is always nearby when you need one.',
      image: imgQuickPickup,
      alt: 'Captain welcoming a smiling passenger at pickup curb',
    },
    {
      id: 'best-fares',
      title: 'Best Fares',
      description:
        'Affordable prices designed for everyday rides. Travel more, spend less without compromising on comfort.',
      image: imgBestFares,
      alt: 'Hand holding smartphone showing transparent upfront fare estimate',
    },
    {
      id: 'never-too-far',
      title: 'Never Too Far',
      description:
        'Present across 400+ cities and counting. Wherever you go, find a Tatito Ride close by.',
      image: imgNeverTooFar,
      alt: 'Rider and passenger wearing safety helmets on a city motorbike trip',
    },
  ];

  const handleServiceSelect = (card: (typeof serviceCards)[number]) => {
    selectBookingTab(card.tabId);
    navigate(card.route);
  };

  return (
    <CustomerLayout>
      {/* Hero with Booking Search Widget — seamlessly layered on the single continuous canvas gradient */}
      <section className="relative text-[#FDFDFD] overflow-hidden [contain:layout_style]">
        <img
          src={IMG_HERO}
          alt="Tatito Ride expressway travel"
          referrerPolicy="no-referrer"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-soft-light [transform:translateZ(0)] [mask-image:linear-gradient(to_bottom,rgba(0,0,0,0.65)_0%,rgba(0,0,0,0.25)_68%,transparent_100%)]"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-7 pb-8 lg:pt-9 lg:pb-10">
          <BookingSearchWidget />
        </div>
      </section>

      {/* Section 1: Our Services */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-10 [contain:layout_style]">
        <div>
          <h2 className="text-[28px] sm:text-[34px] font-bold font-display tracking-[-0.025em] text-[#FDFDFD]">
            Our Services
          </h2>
          <div className="w-16 h-[3.5px] rounded-full bg-[#FDF0B1] mt-2" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-7">
          {serviceCards.map((card) => {
            const Illustration = card.illustration;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleServiceSelect(card)}
                className="tatito-bento-card rounded-2xl border border-[#4EB3F8]/30 hover:border-[#4EB3F8]/65 px-6 sm:px-7 py-6 flex items-center justify-between gap-4 shadow-[0_18px_45px_-18px_rgba(4,28,54,0.82)] hover:-translate-y-0.5 transition-transform duration-150 [transform:translateZ(0)] text-left group cursor-pointer"
              >
                <div className="min-w-0">
                  <h3 className="text-[20px] sm:text-[22px] font-bold font-display tracking-[-0.02em] text-[#FDFDFD]">
                    {card.title}
                  </h3>
                  <p className="text-[14.5px] sm:text-[15.5px] text-[#D0D1D3] mt-1.5 leading-snug max-w-[190px]">
                    {card.description}
                  </p>
                </div>

                <Illustration className="w-[108px] h-[74px] sm:w-[126px] sm:h-[84px] shrink-0 group-hover:scale-105 transition-transform duration-150" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 2: What we offer */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-14 sm:mt-16 pb-6 [contain:layout_style]">
        <div>
          <h2 className="text-[28px] sm:text-[34px] font-bold font-display tracking-[-0.025em] text-[#FDFDFD]">
            What we offer
          </h2>
          <div className="w-16 h-[3.5px] rounded-full bg-[#FDF0B1] mt-2" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-7">
          {offerCards.map((offer) => (
            <article
              key={offer.id}
              className="tatito-bento-card rounded-2xl border border-[#4EB3F8]/30 p-4 sm:p-5 flex flex-col shadow-[0_20px_50px_-18px_rgba(4,28,54,0.82)] [transform:translateZ(0)]"
            >
              <div className="rounded-xl overflow-hidden aspect-[4/3] bg-[#041C36] border border-[#4EB3F8]/20">
                <img
                  src={offer.image}
                  alt={offer.alt}
                  referrerPolicy="no-referrer"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="pt-5 px-1 pb-1">
                <h3 className="text-[20px] sm:text-[22px] font-bold font-display tracking-[-0.02em] text-[#FDFDFD]">
                  {offer.title}
                </h3>
                <p className="text-[14.5px] sm:text-[15.5px] text-[#D0D1D3] mt-2 leading-relaxed">
                  {offer.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </CustomerLayout>
  );
};
