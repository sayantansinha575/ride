import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeftRight, Pencil, X } from 'lucide-react';
import { CustomerLayout } from '../../components/layout/CustomerLayout';
import { PhoneAuthModal } from '../../components/booking/PhoneAuthModal';
import { useTatito } from '../../store/TatitoContext';
import { calculateFareBreakdown, estimateDistanceAndDuration } from '../../services/pricingEngine';
import { VehicleCategory } from '../../types/tatito';
import {
  RideAutoSvg,
  RideBikeSvg,
  RideCabNonAcSvg,
  RideCabPremiumSvg,
  RideCabXlSvg,
} from '../../components/booking/RideVehicleIcons';
import upiIcon from '../../assets/images/upi-icon.png';
import cashPaymentIcon from '../../assets/images/cash-payment.png';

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

const FindingCaptainScooterSvg: React.FC = () => (
  <svg viewBox="0 0 120 120" fill="none" className="w-full h-full" aria-hidden="true">
    <circle cx="60" cy="60" r="60" fill="#E6F4FE" />
    {/* Soft city skyline silhouette */}
    <rect x="14" y="34" width="14" height="58" rx="1" fill="#F8FAFC" />
    <rect x="30" y="24" width="18" height="68" rx="1" fill="#FFFFFF" />
    <rect x="52" y="38" width="16" height="54" rx="1" fill="#F1F5F9" />
    <rect x="72" y="28" width="16" height="64" rx="1" fill="#FFFFFF" />
    <rect x="90" y="42" width="14" height="50" rx="1" fill="#F8FAFC" />
    {/* Green ground strip */}
    <path d="M0 90h120v30H0V90Z" fill="#A7D79C" />
    <rect x="14" y="88" width="92" height="5" rx="2.5" fill="#70A865" opacity="0.45" />
    {/* Rear & front wheels */}
    <circle cx="38" cy="82" r="10.5" fill="#334155" />
    <circle cx="38" cy="82" r="5" fill="#CBD5E1" />
    <circle cx="80" cy="82" r="10.5" fill="#334155" />
    <circle cx="80" cy="82" r="5" fill="#CBD5E1" />
    {/* Yellow scooter body */}
    <path
      d="M34 65c-5 0-9 5-9 12 0 4 3 7 8 7h20c2 0 4-1 5-3l6-11H44c-4 0-7-5-10-5Z"
      fill="#FACC15"
      stroke="#CA8A04"
      strokeWidth="1.5"
    />
    <path
      d="M74 44l6 38h-9l-5-27c-1-5 3-11 8-11Z"
      fill="#FDE047"
      stroke="#CA8A04"
      strokeWidth="1.5"
    />
    {/* Scooter seat & headlight */}
    <rect x="33" y="54" width="21" height="5.5" rx="2.7" fill="#1E293B" />
    <circle cx="83" cy="48" r="4.5" fill="#FEF9C3" stroke="#CA8A04" strokeWidth="1.4" />
    <path d="M68 42h12" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
    {/* Captain */}
    <path d="M47 54l8 16h8l-4-17-12 1Z" fill="#F8FAFC" />
    <path d="M51 70l2 12h6l-1-12h-7Z" fill="#1E293B" />
    <path
      d="M44 35c0-3 3-6 7-6h6c3 0 6 3 6 7v18H44V35Z"
      fill="#F59E0B"
    />
    <path d="M56 34l13 8" stroke="#FBBF24" strokeWidth="5" strokeLinecap="round" />
    <circle cx="54" cy="21" r="7.5" fill="#D99B72" />
    {/* Helmet & mask */}
    <path d="M46.5 21a7.5 7.5 0 0 1 15 0H46.5Z" fill="#0F172A" />
    <rect x="49" y="21" width="9" height="4.5" rx="2" fill="#38BDF8" />
  </svg>
);

export const RidesPage: React.FC = () => {
  const {
    session,
    currentCustomer,
    captains,
    searchCriteria,
    setSearchCriteria,
    vehicles,
    locations,
    pricingRules,
    zones,
    createBooking,
  } = useTatito();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialVehicleParam = searchParams.get('vehicle');
  const defaultService = RIDE_SERVICE_OPTIONS.some((o) => o.id === initialVehicleParam)
    ? (initialVehicleParam as string)
    : 'bike';

  const [selectedServiceId, setSelectedServiceId] = useState<string>(defaultService);
  const [isEditingRoute, setIsEditingRoute] = useState(false);
  const [routeError, setRouteError] = useState('');
  const [showPhoneAuth, setShowPhoneAuth] = useState(false);
  const [showBookSheet, setShowBookSheet] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Cash'>('UPI');
  const [isFindingCaptain, setIsFindingCaptain] = useState(false);
  const [searchProgress, setSearchProgress] = useState(22);
  const [bookingError, setBookingError] = useState('');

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
        fareBreakdown: fare,
        minFare,
        maxFare,
      };
    });
  }, [vehicles, localCriteria, routeMetrics.distanceKm, pricingRules, zones, pickupZoneId]);

  const selectedOption =
    pricedServices.find((item) => item.id === selectedServiceId) || pricedServices[0];

  const SelectedIcon = selectedOption.icon;

  const handleSwapRoute = () => {
    setSearchCriteria((prev) => ({
      ...prev,
      pickup: prev.destination,
      destination: prev.pickup,
    }));
  };

  const openBookRideSheet = () => {
    setSearchCriteria((prev) => ({
      ...prev,
      serviceType: 'local',
      preferredCategory: selectedOption.category,
    }));
    setBookingError('');
    setIsFindingCaptain(false);
    setShowBookSheet(true);
  };

  const handleContinueBooking = () => {
    if (!searchCriteria.pickup.trim() || !searchCriteria.destination.trim()) {
      setIsEditingRoute(true);
      setRouteError('Please enter both pickup and drop locations to continue.');
      return;
    }
    setRouteError('');

    if (session?.role !== 'customer') {
      setShowPhoneAuth(true);
      return;
    }

    openBookRideSheet();
  };

  const handleBookRide = () => {
    if (!searchCriteria.pickup.trim() || !searchCriteria.destination.trim()) {
      setBookingError('Please enter both pickup and drop locations.');
      return;
    }
    setBookingError('');
    setSearchProgress(24);
    setIsFindingCaptain(true);
  };

  useEffect(() => {
    if (!isFindingCaptain) return;

    const t1 = window.setTimeout(() => setSearchProgress(58), 550);
    const t2 = window.setTimeout(() => setSearchProgress(86), 1250);
    const t3 = window.setTimeout(() => setSearchProgress(100), 1850);
    const tRedirect = window.setTimeout(() => {
      const pLoc = locations.find((l) =>
        searchCriteria.pickup.toLowerCase().includes(l.area.toLowerCase())
      );
      const dLoc = locations.find((l) =>
        searchCriteria.destination.toLowerCase().includes(l.area.toLowerCase())
      );

      const matchedCaptain =
        captains.find((c) => c.verificationStatus === 'Approved' && c.isOnline) ||
        captains[0];

      const res = createBooking({
        customerId: currentCustomer.id,
        captainId: matchedCaptain?.id,
        vehicleId: selectedOption.vehicle.id,
        serviceType: 'local',
        passengerCount: searchCriteria.passengerCount,
        pickup: {
          address: searchCriteria.pickup,
          city: pLoc?.city || 'Hyderabad',
          zoneId: pLoc?.zoneId,
          latitude: pLoc?.latitude || 17.43,
          longitude: pLoc?.longitude || 78.41,
        },
        destination: {
          address: searchCriteria.destination,
          city: dLoc?.city || 'Hyderabad',
          zoneId: dLoc?.zoneId,
          latitude: dLoc?.latitude || 17.44,
          longitude: dLoc?.longitude || 78.38,
        },
        pickupDate: searchCriteria.pickupDate,
        pickupTime: searchCriteria.pickupTime,
        distanceKm: routeMetrics.distanceKm,
        estimatedDurationMin: routeMetrics.estimatedDurationMin,
        passengerName: currentCustomer.name,
        passengerPhone: currentCustomer.phone,
        passengerEmail: currentCustomer.email,
        fare: selectedOption.fareBreakdown,
        paymentMethod,
        paymentStatus: paymentMethod === 'Cash' ? 'Pending' : 'Successful',
        bookingStatus: 'captain_assigned',
      });

      if (!res.ok || !res.data) {
        setIsFindingCaptain(false);
        setBookingError(res.error || 'Unable to connect with nearby captains right now.');
        return;
      }

      navigate(`/track/${res.data.id}`);
    }, 2350);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(tRedirect);
    };
  }, [
    isFindingCaptain,
    locations,
    searchCriteria.pickup,
    searchCriteria.destination,
    searchCriteria.passengerCount,
    searchCriteria.pickupDate,
    searchCriteria.pickupTime,
    captains,
    createBooking,
    currentCustomer.id,
    currentCustomer.name,
    currentCustomer.phone,
    currentCustomer.email,
    selectedOption.vehicle.id,
    selectedOption.fareBreakdown,
    routeMetrics.distanceKm,
    routeMetrics.estimatedDurationMin,
    paymentMethod,
    navigate,
  ]);

  return (
    <CustomerLayout hideFooter>
      <div
        className={`max-w-[1440px] mx-auto px-4 sm:px-8 pt-5 sm:pt-6 ${
          showBookSheet || showPhoneAuth ? 'pb-72 sm:pb-80' : 'pb-28 sm:pb-32'
        }`}
      >
        {/* Top Route Summary Card */}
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

        {/* Fixed Bottom Continue Booking Bar (default state) */}
        {!showPhoneAuth && !showBookSheet && (
          <div className="fixed bottom-0 left-0 right-0 z-30 bg-[#041C36]/95 backdrop-blur-xl border-t border-[#4EB3F8]/30 shadow-[0_-14px_36px_-12px_rgba(4,28,54,0.9)]">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-3 sm:py-3.5">
              <button
                type="button"
                onClick={handleContinueBooking}
                className="w-full h-[46px] sm:h-[52px] rounded-xl bg-[#FDF0B1] hover:bg-[#fde68a] active:scale-[0.995] text-[#0B0B0B] text-[17px] sm:text-[19px] font-bold flex items-center justify-center shadow-[0_10px_28px_-10px_rgba(253,240,177,0.4)] transition-all cursor-pointer"
              >
                Continue Booking
              </button>
            </div>
          </div>
        )}

        {/* Fixed Bottom Phone Verification Sheet (only when signed out) */}
        <PhoneAuthModal
          isOpen={showPhoneAuth}
          onClose={() => setShowPhoneAuth(false)}
          onVerified={() => {
            setShowPhoneAuth(false);
            openBookRideSheet();
          }}
        />

        {/* Fixed Bottom Payment (UPI / Cash) & Finding Captain Loader Section */}
        {showBookSheet && !showPhoneAuth && (
          <div
            className="fixed bottom-0 left-0 right-0 z-40 tatito-bento-card backdrop-blur-xl border-t border-[#4EB3F8]/40 shadow-[0_-20px_50px_-12px_rgba(4,28,54,0.95)]"
            role="region"
            aria-label={isFindingCaptain ? 'Finding nearby captain' : 'Payment and Book Ride'}
          >
            <div className="relative max-w-[1440px] mx-auto px-4 sm:px-8 py-4 sm:py-5 text-[#FDFDFD]">
              {!isFindingCaptain ? (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <SelectedIcon className="w-12 h-8 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[16px] sm:text-[18px] font-bold text-[#FDFDFD] truncate">
                          {selectedOption.label} · ₹ {selectedOption.fareBreakdown.total}
                        </div>
                        <div className="text-xs sm:text-sm text-[#D0D1D3]">
                          {routeMetrics.distanceKm} km · ~{routeMetrics.estimatedDurationMin} min
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowBookSheet(false)}
                      aria-label="Close payment options"
                      className="w-8 h-8 rounded-full bg-[#05294F]/80 hover:bg-[#036AB2] border border-[#4EB3F8]/30 text-[#D0D1D3] hover:text-[#FDFDFD] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Two Payment Options: UPI and Cash */}
                  <div
                    className="grid grid-cols-2 gap-3"
                    role="radiogroup"
                    aria-label="Select payment option"
                  >
                    <button
                      type="button"
                      role="radio"
                      aria-checked={paymentMethod === 'UPI'}
                      onClick={() => setPaymentMethod('UPI')}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all cursor-pointer ${
                        paymentMethod === 'UPI'
                          ? 'bg-[#036AB2]/55 border-2 border-[#4EB3F8] text-[#FDFDFD] shadow-sm'
                          : 'bg-[#05294F]/45 hover:bg-[#05294F]/70 border border-[#4EB3F8]/25 text-[#D0D1D3]'
                      }`}
                    >
                      <span className="w-16 h-12 sm:w-20 sm:h-14 overflow-hidden flex items-center justify-center shrink-0">
                        <img
                          src={upiIcon}
                          alt="UPI"
                          className="w-16 h-16 sm:w-20 sm:h-20 max-w-none object-contain scale-[1.05] brightness-[1.35]"
                        />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[15px] sm:text-[16px] font-bold text-[#FDFDFD]">
                          UPI
                        </div>
                        <div className="text-xs text-[#D0D1D3]/85 truncate">
                          GPay, PhonePe, Paytm
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      role="radio"
                      aria-checked={paymentMethod === 'Cash'}
                      onClick={() => setPaymentMethod('Cash')}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all cursor-pointer ${
                        paymentMethod === 'Cash'
                          ? 'bg-[#036AB2]/55 border-2 border-[#4EB3F8] text-[#FDFDFD] shadow-sm'
                          : 'bg-[#05294F]/45 hover:bg-[#05294F]/70 border border-[#4EB3F8]/25 text-[#D0D1D3]'
                      }`}
                    >
                      <span className="w-16 h-12 sm:w-20 sm:h-14 overflow-hidden flex items-center justify-center shrink-0">
                        <img
                          src={cashPaymentIcon}
                          alt="Cash"
                          className="w-13 h-13 sm:w-16 sm:h-16 max-w-none object-contain"
                        />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[15px] sm:text-[16px] font-bold text-[#FDFDFD]">
                          Cash
                        </div>
                        <div className="text-xs text-[#D0D1D3]/85 truncate">
                          Pay after ride
                        </div>
                      </div>
                    </button>
                  </div>

                  {bookingError && (
                    <p className="text-sm font-medium text-[#FDF0B1]">{bookingError}</p>
                  )}

                  <button
                    type="button"
                    onClick={handleBookRide}
                    className="w-full h-[46px] sm:h-[52px] rounded-xl bg-[#FDF0B1] hover:bg-[#fde68a] active:scale-[0.995] text-[#0B0B0B] text-[17px] sm:text-[19px] font-bold flex items-center justify-center shadow-[0_10px_28px_-10px_rgba(253,240,177,0.4)] transition-all cursor-pointer"
                  >
                    Book Ride
                  </button>
                </div>
              ) : (
                <div className="py-2 sm:py-3 flex flex-col items-center text-center space-y-4">
                  <button
                    type="button"
                    onClick={() => setIsFindingCaptain(false)}
                    aria-label="Cancel captain search"
                    className="absolute top-4 right-4 sm:top-5 sm:right-8 w-8 h-8 rounded-full bg-[#05294F]/80 hover:bg-[#036AB2] border border-[#4EB3F8]/30 text-[#D0D1D3] hover:text-[#FDFDFD] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  {/* Circular Scooter / Captain Illustration */}
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 border-[#4EB3F8]/45 shadow-lg">
                    <FindingCaptainScooterSvg />
                  </div>

                  {/* Full-width Diagonal Striped Yellow Progress Loader */}
                  <div
                    className="w-full h-3.5 sm:h-4 rounded-full bg-[#D0D1D3]/35 overflow-hidden"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={searchProgress}
                    aria-label="Connecting with nearby captain"
                  >
                    <div
                      className="h-full rounded-full tatito-striped-loader transition-[width] duration-500 ease-out"
                      style={{ width: `${searchProgress}%` }}
                    />
                  </div>

                  {/* Connecting Message */}
                  <p className="text-[15px] sm:text-[17px] font-semibold text-[#FDFDFD] leading-snug">
                    You deserve the best, connecting you with the best captain{' '}
                    <span aria-hidden="true">💯</span>
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </CustomerLayout>
  );
};
