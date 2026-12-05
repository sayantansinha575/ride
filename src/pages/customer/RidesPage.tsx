import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeftRight,
  Banknote,
  ChevronDown,
  CreditCard,
  Pencil,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { CustomerLayout } from '../../components/layout/CustomerLayout';
import { useTatito } from '../../store/TatitoContext';
import { calculateFareBreakdown, estimateDistanceAndDuration } from '../../services/pricingEngine';
import { PaymentMethod, VehicleCategory } from '../../types/tatito';
import {
  RideAutoSvg,
  RideBikeSvg,
  RideCabNonAcSvg,
  RideCabPremiumSvg,
  RideCabXlSvg,
} from '../../components/booking/RideVehicleIcons';

interface RideServiceOption {
  id: string;
  label: string;
  vehicleId: string;
  category: VehicleCategory;
  icon: React.ComponentType<{ className?: string }>;
}

const RIDE_SERVICE_OPTIONS: RideServiceOption[] = [
  {
    id: 'bike',
    label: 'Bike',
    vehicleId: 'veh_05',
    category: 'Bike',
    icon: RideBikeSvg,
  },
  {
    id: 'auto',
    label: 'Auto',
    vehicleId: 'veh_06',
    category: 'Auto',
    icon: RideAutoSvg,
  },
  {
    id: 'cab_non_ac',
    label: 'Cab Non AC',
    vehicleId: 'veh_01',
    category: 'Hatchback',
    icon: RideCabNonAcSvg,
  },
  {
    id: 'cab_premium',
    label: 'Cab Premium',
    vehicleId: 'veh_02',
    category: 'Sedan',
    icon: RideCabPremiumSvg,
  },
  {
    id: 'cab_xl',
    label: 'Cab XL',
    vehicleId: 'veh_03',
    category: 'SUV',
    icon: RideCabXlSvg,
  },
];

const PAYMENT_OPTIONS: Array<{
  method: PaymentMethod;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { method: 'Cash', label: 'Cash', icon: Banknote },
  { method: 'UPI', label: 'UPI', icon: Smartphone },
  { method: 'Wallet', label: 'Wallet', icon: Wallet },
  { method: 'Card', label: 'Card', icon: CreditCard },
];

export const RidesPage: React.FC = () => {
  const {
    searchCriteria,
    setSearchCriteria,
    vehicles,
    locations,
    pricingRules,
    zones,
  } = useTatito();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialVehicleParam = searchParams.get('vehicle');
  const defaultService = RIDE_SERVICE_OPTIONS.some((o) => o.id === initialVehicleParam)
    ? (initialVehicleParam as string)
    : 'bike';

  const [selectedServiceId, setSelectedServiceId] = useState<string>(defaultService);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [showPaymentPicker, setShowPaymentPicker] = useState(false);
  const [isEditingRoute, setIsEditingRoute] = useState(false);
  const [routeError, setRouteError] = useState('');

  const localCriteria = useMemo(
    () => ({
      ...searchCriteria,
      serviceType: 'local' as const,
    }),
    [searchCriteria]
  );

  const routeMetrics = useMemo(
    () =>
      estimateDistanceAndDuration(
        localCriteria.pickup,
        localCriteria.destination,
        'local',
        locations,
        'one_way',
        localCriteria.rentalHours
      ),
    [localCriteria.pickup, localCriteria.destination, localCriteria.rentalHours, locations]
  );

  const pickupZoneId = useMemo(
    () =>
      locations.find((l) =>
        localCriteria.pickup.toLowerCase().includes(l.area.toLowerCase())
      )?.zoneId,
    [locations, localCriteria.pickup]
  );

  const pricedServices = useMemo(() => {
    return RIDE_SERVICE_OPTIONS.map((option) => {
      const matchedVehicle =
        vehicles.find((v) => v.id === option.vehicleId) ||
        vehicles.find((v) => v.category === option.category) ||
        vehicles[0];

      const fare = calculateFareBreakdown({
        vehicle: matchedVehicle,
        criteria: localCriteria,
        distanceKm: routeMetrics.distanceKm,
        pricingRules,
        zones,
        pickupZoneId,
      });

      const minFare = fare.total;
      const maxFare = Math.max(minFare + 8, Math.round(minFare * 1.22));

      return {
        ...option,
        vehicle: matchedVehicle,
        minFare,
        maxFare,
      };
    });
  }, [vehicles, localCriteria, routeMetrics.distanceKm, pricingRules, zones, pickupZoneId]);

  const selectedOption =
    pricedServices.find((item) => item.id === selectedServiceId) || pricedServices[0];

  const activePayment =
    PAYMENT_OPTIONS.find((p) => p.method === paymentMethod) || PAYMENT_OPTIONS[0];
  const ActivePaymentIcon = activePayment.icon;

  const handleSwapRoute = () => {
    setSearchCriteria((prev) => ({
      ...prev,
      pickup: prev.destination,
      destination: prev.pickup,
    }));
  };

  const handleContinueBooking = () => {
    if (!searchCriteria.pickup.trim() || !searchCriteria.destination.trim()) {
      setIsEditingRoute(true);
      setRouteError('Please enter both pickup and drop locations to continue.');
      return;
    }
    setRouteError('');
    setSearchCriteria((prev) => ({
      ...prev,
      serviceType: 'local',
      preferredCategory: selectedOption.category,
    }));
    navigate(`/book?vehicleId=${selectedOption.vehicle.id}&payment=${paymentMethod}`);
  };

  return (
    <CustomerLayout hideFooter>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-5 sm:pt-6 pb-32 sm:pb-36">
        {/* Top Route Summary Card matching reference box */}
        <div className="tatito-bento-card rounded-2xl border border-[#4EB3F8]/35 shadow-[0_18px_45px_-15px_rgba(4,28,54,0.75)] px-5 sm:px-8 py-3.5 sm:py-4">
          {isEditingRoute ? (
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4">
                <div className="flex-1 flex items-center gap-4 bg-[#0B0B0B]/35 border border-[#4EB3F8]/35 rounded-xl px-4 py-3.5">
                  <span className="w-4 h-4 rounded-full bg-[#22C55E] ring-4 ring-[#22C55E]/20 shrink-0" />
                  <input
                    list="tatito-rides-locations"
                    value={searchCriteria.pickup}
                    onChange={(e) => {
                      setRouteError('');
                      setSearchCriteria((prev) => ({ ...prev, pickup: e.target.value }));
                    }}
                    placeholder="Enter Pickup Location"
                    aria-label="Enter Pickup Location"
                    className="w-full border-0 bg-transparent p-0 text-[18px] sm:text-[21px] font-medium text-[#FDFDFD] placeholder:text-[#D0D1D3]/60 focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSwapRoute}
                  aria-label="Swap pickup and drop locations"
                  className="self-center w-11 h-11 rounded-full bg-[#05294F] border border-[#4EB3F8]/50 text-[#FDFDFD] hover:bg-[#036AB2] flex items-center justify-center shrink-0 transition-colors"
                >
                  <ArrowLeftRight className="w-5 h-5" />
                </button>

                <div className="flex-1 flex items-center gap-4 bg-[#0B0B0B]/35 border border-[#4EB3F8]/35 rounded-xl px-4 py-3.5">
                  <span className="w-4 h-4 rounded-full border-[3.5px] border-[#EF4444] shrink-0" />
                  <input
                    list="tatito-rides-locations"
                    value={searchCriteria.destination}
                    onChange={(e) => {
                      setRouteError('');
                      setSearchCriteria((prev) => ({ ...prev, destination: e.target.value }));
                    }}
                    placeholder="Enter Drop Location"
                    aria-label="Enter Drop Location"
                    className="w-full border-0 bg-transparent p-0 text-[18px] sm:text-[21px] font-medium text-[#FDFDFD] placeholder:text-[#D0D1D3]/60 focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (searchCriteria.pickup.trim() && searchCriteria.destination.trim()) {
                      setRouteError('');
                    }
                    setIsEditingRoute(false);
                  }}
                  className="px-6 py-3.5 rounded-xl bg-[#FDF0B1] hover:bg-[#fde68a] text-[#0B0B0B] text-[17px] font-semibold whitespace-nowrap shrink-0 transition-colors"
                >
                  Done
                </button>
              </div>
              {routeError && (
                <p className="text-base font-medium text-[#FDF0B1]">{routeError}</p>
              )}
              <datalist id="tatito-rides-locations">
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.name}>
                    {loc.area} · {loc.city}
                  </option>
                ))}
              </datalist>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-stretch gap-5 sm:gap-6 flex-1 min-w-0">
                {/* Left vertical route marker track */}
                <div className="flex flex-col items-center justify-between py-1.5 shrink-0" aria-hidden="true">
                  <span className="w-4 h-4 rounded-full bg-[#22C55E] ring-4 ring-[#22C55E]/25 flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FDFDFD]" />
                  </span>
                  <div className="flex-1 flex flex-col items-center my-1">
                    <div className="flex-1 w-px border-l-2 border-dashed border-[#4EB3F8]/60" />
                    <svg viewBox="0 0 10 6" className="w-2.5 h-1.5 text-[#4EB3F8]/80 shrink-0" fill="none">
                      <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <span className="w-4 h-4 rounded-full border-[3.5px] border-[#EF4444] bg-[#05294F]" />
                </div>

                {/* Stacked pickup & drop text rows */}
                <div className="flex-1 min-w-0">
                  <div className="pb-2.5 border-b border-[#4EB3F8]/20">
                    <p className="text-[17px] sm:text-[20px] font-medium text-[#FDFDFD] truncate">
                      {searchCriteria.pickup || 'Enter Pickup Location'}
                    </p>
                  </div>
                  <div className="pt-2.5">
                    <p className="text-[17px] sm:text-[20px] font-medium text-[#FDFDFD] truncate">
                      {searchCriteria.destination || 'Enter Drop Location'}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsEditingRoute(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#4EB3F8]/35 bg-[#05294F]/60 hover:bg-[#036AB2]/60 text-[16px] font-medium text-[#FDFDFD] whitespace-nowrap shrink-0 transition-colors"
              >
                <Pencil className="w-4 h-4 text-[#FDF0B1]" />
                <span>Edit</span>
              </button>
            </div>
          )}
        </div>

        {/* Select Service Section Heading */}
        <h1 className="text-[24px] sm:text-[28px] font-bold text-[#FDFDFD] tracking-tight mt-5 mb-3.5">
          Select service
        </h1>

        {/* Vertical Service Selection List */}
        <div className="space-y-2.5" role="radiogroup" aria-label="Select ride service">
          {pricedServices.map((service) => {
            const Icon = service.icon;
            const isSelected = service.id === selectedOption.id;
            return (
              <button
                key={service.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelectedServiceId(service.id)}
                className={`w-full flex items-center justify-between gap-4 px-5 sm:px-8 py-3.5 sm:py-4 rounded-2xl transition-all text-left cursor-pointer ${
                  isSelected
                    ? 'tatito-bento-card border-2 border-[#4EB3F8] shadow-[0_14px_34px_-12px_rgba(78,179,248,0.45)]'
                    : 'bg-[#05294F]/35 hover:bg-[#05294F]/58 border border-[#4EB3F8]/18 hover:border-[#4EB3F8]/45'
                }`}
              >
                <div className="flex items-center gap-4 sm:gap-6 min-w-0">
                  <Icon className="w-[62px] h-[40px] sm:w-[74px] sm:h-[48px] shrink-0" />
                  <span
                    className={`text-[19px] sm:text-[23px] tracking-tight truncate ${
                      isSelected ? 'font-bold text-[#FDFDFD]' : 'font-medium text-[#FDFDFD]/90'
                    }`}
                  >
                    {service.label}
                  </span>
                </div>

                <span
                  className={`text-[19px] sm:text-[23px] font-mono tabular-nums whitespace-nowrap shrink-0 ${
                    isSelected ? 'font-bold text-[#FDFDFD]' : 'font-medium text-[#FDFDFD]/90'
                  }`}
                >
                  ₹ {service.minFare} - ₹ {service.maxFare}
                </span>
              </button>
            );
          })}
        </div>

        {/* Fixed Bottom Payment Selector & Full-Width Continue CTA */}
        <div className="fixed bottom-0 left-0 right-0 z-30 bg-[#041C36]/95 backdrop-blur-xl border-t border-[#4EB3F8]/30 shadow-[0_-14px_36px_-12px_rgba(4,28,54,0.9)]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-2.5 sm:py-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => setShowPaymentPicker((v) => !v)}
                className="inline-flex items-center gap-2.5 px-2.5 py-1 rounded-lg hover:bg-[#05294F]/75 border border-transparent hover:border-[#4EB3F8]/30 text-[16px] sm:text-[18px] font-medium text-[#FDFDFD] transition-colors"
              >
                <ActivePaymentIcon className="w-5 h-5 sm:w-6 sm:h-6 text-[#4EB3F8] shrink-0" />
                <span>{activePayment.label}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#D0D1D3] transition-transform ${
                    showPaymentPicker ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showPaymentPicker && (
                <div className="flex flex-wrap items-center gap-2">
                  {PAYMENT_OPTIONS.map((option) => {
                    const OptionIcon = option.icon;
                    const active = option.method === paymentMethod;
                    return (
                      <button
                        key={option.method}
                        type="button"
                        onClick={() => {
                          setPaymentMethod(option.method);
                          setShowPaymentPicker(false);
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[14px] sm:text-[15px] font-medium border transition-colors ${
                          active
                            ? 'bg-[#036AB2] text-[#FDFDFD] border-[#4EB3F8]'
                            : 'bg-[#05294F]/70 text-[#D0D1D3] border-[#4EB3F8]/25 hover:text-[#FDFDFD]'
                        }`}
                      >
                        <OptionIcon className="w-4 h-4" />
                        <span>{option.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleContinueBooking}
              className="w-full h-[44px] sm:h-[48px] rounded-xl bg-[#FDF0B1] hover:bg-[#fde68a] active:scale-[0.995] text-[#0B0B0B] text-[17px] sm:text-[19px] font-bold flex items-center justify-center shadow-[0_10px_28px_-10px_rgba(253,240,177,0.4)] transition-all cursor-pointer"
            >
              Continue Booking
            </button>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};
