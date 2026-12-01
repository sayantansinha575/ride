import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  ArrowRight,
  Calendar,
  ChevronRight,
  Clock,
  MapPin,
  Users,
} from 'lucide-react';
import { useTatito } from '../../store/TatitoContext';
import { VehicleCategory } from '../../types/tatito';
import { BOOKING_TABS } from './bookingTabs';

export const BookingSearchWidget: React.FC<{ onSearchComplete?: () => void }> = ({
  onSearchComplete,
}) => {
  const { searchCriteria, setSearchCriteria, activeBookingTab, services, locations } = useTatito();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const activeTab = activeBookingTab;
  const currentTabConfig = BOOKING_TABS.find((t) => t.id === activeTab) || BOOKING_TABS[0];
  const activeServices = services.filter((s) => s.isActive);
  const currentService =
    activeServices.find((s) => s.id === searchCriteria.serviceType) || activeServices[0];

  const handleSwapLocations = () => {
    setSearchCriteria((prev) => ({
      ...prev,
      pickup: prev.destination,
      destination: prev.pickup,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchCriteria.pickup.trim()) {
      setError(`Please enter ${currentTabConfig.pickupLabel.toLowerCase()}.`);
      return;
    }
    if (
      activeTab !== 'hotels' &&
      searchCriteria.serviceType !== 'rental' &&
      !searchCriteria.destination.trim()
    ) {
      setError(`Please enter ${currentTabConfig.destLabel.toLowerCase()}.`);
      return;
    }
    setError('');
    if (onSearchComplete) {
      onSearchComplete();
    } else if (activeTab === 'rides') {
      navigate('/rides');
    } else {
      navigate(`/search?service=${searchCriteria.serviceType}`);
    }
  };

  return (
    <div className="relative tatito-bento-card backdrop-blur-xl rounded-2xl border border-[#4EB3F8]/40 shadow-[0_24px_60px_-15px_rgba(5,41,79,0.75)] overflow-hidden">
      {activeTab === 'rides' ? (
        <form onSubmit={handleSubmit}>
          {/* Single Clean, Large Segmented Horizontal Bar */}
          <div className="flex flex-col md:flex-row items-stretch">
            {/* Segment 1: Pickup Location */}
            <div className="relative flex-1 min-w-0 flex items-center gap-3.5 px-6 sm:px-7 py-5 sm:py-6 md:pr-10 border-b md:border-b-0 md:border-r border-[#4EB3F8]/30 focus-within:bg-[#FDFDFD]/[0.06] transition-colors">
              <MapPin className="w-6 h-6 text-[#FDF0B1] shrink-0" />
              <input
                list="tatito-locations"
                value={searchCriteria.pickup}
                onChange={(e) => setSearchCriteria((p) => ({ ...p, pickup: e.target.value }))}
                placeholder="Enter Pickup Location"
                aria-label="Enter Pickup Location"
                className="w-full border-0 bg-transparent p-0 text-base sm:text-[18px] font-medium text-[#FDFDFD] placeholder:text-[#FDFDFD]/70 focus:outline-none truncate"
              />

              {/* Centered Circular Swap Button */}
              <button
                type="button"
                onClick={handleSwapLocations}
                aria-label="Swap pickup and drop locations"
                className="hidden md:flex absolute right-0 translate-x-1/2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#05294F] border border-[#4EB3F8]/55 text-[#FDFDFD] hover:bg-[#036AB2] hover:border-[#FDF0B1] items-center justify-center shadow-lg transition-colors"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            </div>

            {/* Segment 2: Drop Location */}
            <div className="relative flex-1 min-w-0 flex items-center gap-3.5 px-6 sm:px-7 py-5 sm:py-6 md:pl-10 border-b md:border-b-0 md:border-r border-[#4EB3F8]/30 focus-within:bg-[#FDFDFD]/[0.06] transition-colors">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-6 h-6 text-[#4EB3F8] shrink-0"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="4.2" />
              </svg>
              <input
                list="tatito-locations"
                value={searchCriteria.destination}
                onChange={(e) =>
                  setSearchCriteria((p) => ({ ...p, destination: e.target.value }))
                }
                placeholder="Enter Drop Location"
                aria-label="Enter Drop Location"
                className="w-full border-0 bg-transparent p-0 text-base sm:text-[18px] font-medium text-[#FDFDFD] placeholder:text-[#FDFDFD]/70 focus:outline-none truncate"
              />

              {/* Mobile swap button */}
              <button
                type="button"
                onClick={handleSwapLocations}
                aria-label="Swap pickup and drop locations"
                className="flex md:hidden w-9 h-9 rounded-full bg-[#05294F] border border-[#4EB3F8]/55 text-[#FDFDFD] items-center justify-center shrink-0"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            </div>

            {/* Segment 3: Large Flush Search CTA */}
            <button
              type="submit"
              className="px-10 sm:px-14 py-5 md:py-0 bg-[#FDF0B1] hover:bg-[#fde68a] text-[#0B0B0B] text-[17px] sm:text-[18px] font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Search</span>
              <ChevronRight className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>

          {error && (
            <div className="px-6 py-2.5 bg-[#0B0B0B]/40 border-t border-[#4EB3F8]/20 text-xs font-medium text-[#FDF0B1]">
              {error}
            </div>
          )}

          <datalist id="tatito-locations">
            {locations.map((loc) => (
              <option key={loc.id} value={loc.name}>
                {loc.area} · {loc.city}
              </option>
            ))}
          </datalist>
        </form>
      ) : (
      /* Form Body for other travel modes (kept unchanged for upcoming layouts) */
      <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.3fr_1.3fr_1.15fr_0.9fr_1.05fr] gap-3.5">
          {/* Field 1: Pickup / Origin */}
          <div>
            <label className="block text-[11px] font-medium text-[#D0D1D3] uppercase tracking-[0.06em] mb-1.5">
              {currentTabConfig.pickupLabel}
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#4EB3F8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                list="tatito-locations"
                value={searchCriteria.pickup}
                onChange={(e) => setSearchCriteria((p) => ({ ...p, pickup: e.target.value }))}
                placeholder={`Enter ${currentTabConfig.pickupLabel.toLowerCase()}`}
                className="w-full h-11 pl-9 pr-3 rounded-lg border border-[#4EB3F8]/25 bg-[#0B0B0B]/45 text-sm text-[#FDFDFD] placeholder:text-[#D0D1D3]/55 focus:outline-none focus:border-[#4EB3F8]"
              />
            </div>
          </div>

          {/* Field 2: Drop / Destination / Stay */}
          <div>
            <label className="block text-[11px] font-medium text-[#D0D1D3] uppercase tracking-[0.06em] mb-1.5">
              {currentTabConfig.destLabel}
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#FDF0B1] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                list="tatito-locations"
                value={searchCriteria.destination}
                onChange={(e) =>
                  setSearchCriteria((p) => ({ ...p, destination: e.target.value }))
                }
                placeholder={`Enter ${currentTabConfig.destLabel.toLowerCase()}`}
                className="w-full h-11 pl-9 pr-3 rounded-lg border border-[#4EB3F8]/25 bg-[#0B0B0B]/45 text-sm text-[#FDFDFD] placeholder:text-[#D0D1D3]/55 focus:outline-none focus:border-[#4EB3F8]"
              />
            </div>
          </div>

          {/* Field 3: Date */}
          <div>
            <label className="block text-[11px] font-medium text-[#D0D1D3] uppercase tracking-[0.06em] mb-1.5">
              {currentTabConfig.dateLabel}
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-[#4EB3F8]/80 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={searchCriteria.pickupDate}
                onChange={(e) =>
                  setSearchCriteria((p) => ({ ...p, pickupDate: e.target.value }))
                }
                className="w-full h-11 pl-9 pr-2 rounded-lg border border-[#4EB3F8]/25 bg-[#0B0B0B]/45 text-sm text-[#FDFDFD] font-mono tabular-nums focus:outline-none focus:border-[#4EB3F8]"
              />
            </div>
          </div>

          {/* Field 4: Time / Check-out */}
          <div>
            <label className="block text-[11px] font-medium text-[#D0D1D3] uppercase tracking-[0.06em] mb-1.5">
              {activeTab === 'hotels' ? 'Check-out Date' : 'Pickup Time'}
            </label>
            {activeTab === 'hotels' ? (
              <input
                type="date"
                value={searchCriteria.returnDate || ''}
                onChange={(e) =>
                  setSearchCriteria((p) => ({ ...p, returnDate: e.target.value }))
                }
                className="w-full h-11 px-3 rounded-lg border border-[#4EB3F8]/25 bg-[#0B0B0B]/45 text-sm text-[#FDFDFD] font-mono tabular-nums focus:outline-none focus:border-[#4EB3F8]"
              />
            ) : (
              <div className="relative">
                <Clock className="w-4 h-4 text-[#4EB3F8]/80 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="time"
                  value={searchCriteria.pickupTime}
                  onChange={(e) =>
                    setSearchCriteria((p) => ({ ...p, pickupTime: e.target.value }))
                  }
                  className="w-full h-11 pl-9 pr-2 rounded-lg border border-[#4EB3F8]/25 bg-[#0B0B0B]/45 text-sm text-[#FDFDFD] font-mono tabular-nums focus:outline-none focus:border-[#4EB3F8]"
                />
              </div>
            )}
          </div>

          {/* Field 5: Passengers / Weight */}
          <div>
            <label className="block text-[11px] font-medium text-[#D0D1D3] uppercase tracking-[0.06em] mb-1.5">
              {activeTab === 'parcel' ? 'Package Size' : activeTab === 'hotels' ? 'Guests' : 'Passengers'}
            </label>
            <div className="relative">
              <Users className="w-4 h-4 text-[#4EB3F8]/80 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={searchCriteria.passengerCount}
                onChange={(e) =>
                  setSearchCriteria((p) => ({
                    ...p,
                    passengerCount: Number(e.target.value),
                  }))
                }
                className="w-full h-11 pl-9 pr-3 rounded-lg border border-[#4EB3F8]/25 bg-[#0B0B0B]/45 text-sm text-[#FDFDFD] focus:outline-none focus:border-[#4EB3F8]"
              >
                {activeTab === 'parcel' ? (
                  <>
                    <option value={1} className="bg-[#05294F] text-[#FDFDFD]">Up to 5 kg (Bike)</option>
                    <option value={2} className="bg-[#05294F] text-[#FDFDFD]">Up to 20 kg (Hatchback)</option>
                    <option value={4} className="bg-[#05294F] text-[#FDFDFD]">Up to 50 kg (SUV / Van)</option>
                  </>
                ) : (
                  [1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n} className="bg-[#05294F] text-[#FDFDFD]">
                      {n} {activeTab === 'hotels' ? (n === 1 ? 'Guest' : 'Guests') : n === 1 ? 'Passenger' : 'Passengers'}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>
        </div>

        {/* Bottom row: preference + submit CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2.5 border-t border-[#FDFDFD]/12">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#D0D1D3]">Vehicle preference:</span>
              <select
                value={searchCriteria.preferredCategory || 'All'}
                onChange={(e) =>
                  setSearchCriteria((p) => ({
                    ...p,
                    preferredCategory: e.target.value as VehicleCategory | 'All',
                  }))
                }
                className="h-9 px-2.5 rounded-lg border border-[#4EB3F8]/25 bg-[#0B0B0B]/45 text-xs font-medium text-[#FDFDFD] focus:outline-none focus:border-[#4EB3F8]"
              >
                <option value="All" className="bg-[#05294F] text-[#FDFDFD]">All Categories</option>
                {(currentService?.availableVehicleCategories || []).map((cat) => (
                  <option key={cat} value={cat} className="bg-[#05294F] text-[#FDFDFD]">
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {error && <span className="text-xs font-medium text-[#FDF0B1]">{error}</span>}
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-5 h-10 rounded-lg bg-[#FDF0B1] hover:bg-[#fde68a] text-[#0B0B0B] font-semibold text-sm transition-colors whitespace-nowrap shrink-0 shadow-sm"
          >
            <span>{currentTabConfig.ctaLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <datalist id="tatito-locations">
          {locations.map((loc) => (
            <option key={loc.id} value={loc.name}>
              {loc.area} · {loc.city}
            </option>
          ))}
        </datalist>
      </form>
      )}
    </div>
  );
};
