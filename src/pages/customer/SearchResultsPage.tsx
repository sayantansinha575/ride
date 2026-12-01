import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Filter,
  Luggage,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Snowflake,
  Star,
  Users,
} from 'lucide-react';
import { CustomerLayout } from '../../components/layout/CustomerLayout';
import { BookingSearchWidget } from '../../components/booking/BookingSearchWidget';
import { EmptyState } from '../../components/ui/Primitives';
import { useTatito } from '../../store/TatitoContext';
import { calculateFareBreakdown, estimateDistanceAndDuration } from '../../services/pricingEngine';
import { ServiceType, VehicleCategory } from '../../types/tatito';

type SortOption = 'recommended' | 'lowest_price' | 'highest_rating' | 'fastest_pickup';

export const SearchResultsPage: React.FC = () => {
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

  useEffect(() => {
    const svc = searchParams.get('service');
    if (svc && ['local', 'outstation', 'airport', 'rental'].includes(svc)) {
      setSearchCriteria((prev) =>
        prev.serviceType === svc ? prev : { ...prev, serviceType: svc as ServiceType }
      );
    }
  }, [searchParams, setSearchCriteria]);

  const [showEditor, setShowEditor] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<VehicleCategory[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(10000);
  const [minSeats, setMinSeats] = useState<number>(1);
  const [acOnly, setAcOnly] = useState<boolean>(false);
  const [minRating, setMinRating] = useState<number>(0);
  const [availableOnly, setAvailableOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>('recommended');

  const routeMetrics = useMemo(
    () =>
      estimateDistanceAndDuration(
        searchCriteria.pickup,
        searchCriteria.destination,
        searchCriteria.serviceType,
        locations,
        searchCriteria.tripMode,
        searchCriteria.rentalHours
      ),
    [searchCriteria, locations]
  );

  const pickupZone = useMemo(
    () =>
      locations.find((l) =>
        searchCriteria.pickup.toLowerCase().includes(l.area.toLowerCase())
      )?.zoneId,
    [locations, searchCriteria.pickup]
  );

  const enrichedResults = useMemo(() => {
    return vehicles
      .filter((v) => v.isActive && v.serviceTypes.includes(searchCriteria.serviceType))
      .map((v) => {
        const fare = calculateFareBreakdown({
          vehicle: v,
          criteria: searchCriteria,
          distanceKm: routeMetrics.distanceKm,
          pricingRules,
          zones,
          pickupZoneId: pickupZone,
        });
        return { vehicle: v, fare };
      })
      .filter(({ vehicle, fare }) => {
        if (
          searchCriteria.preferredCategory &&
          searchCriteria.preferredCategory !== 'All' &&
          selectedCategories.length === 0 &&
          vehicle.category !== searchCriteria.preferredCategory
        ) {
          return false;
        }
        if (selectedCategories.length > 0 && !selectedCategories.includes(vehicle.category)) {
          return false;
        }
        if (fare.total > maxPrice) return false;
        if (vehicle.seats < Math.max(minSeats, searchCriteria.passengerCount)) return false;
        if (acOnly && !vehicle.ac) return false;
        if (vehicle.rating < minRating) return false;
        if (availableOnly && !vehicle.isAvailable) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'lowest_price') return a.fare.total - b.fare.total;
        if (sortBy === 'highest_rating') return b.vehicle.rating - a.vehicle.rating;
        if (sortBy === 'fastest_pickup') return a.vehicle.etaMinutes - b.vehicle.etaMinutes;
        // Recommended: available first, then rating
        if (a.vehicle.isAvailable !== b.vehicle.isAvailable) {
          return a.vehicle.isAvailable ? -1 : 1;
        }
        return b.vehicle.rating - a.vehicle.rating;
      });
  }, [
    vehicles,
    searchCriteria,
    routeMetrics.distanceKm,
    pricingRules,
    zones,
    pickupZone,
    selectedCategories,
    maxPrice,
    minSeats,
    acOnly,
    minRating,
    availableOnly,
    sortBy,
  ]);

  const toggleCategory = (cat: VehicleCategory) => {
    setSearchCriteria((p) => ({ ...p, preferredCategory: 'All' }));
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const resetFilters = () => {
    setSelectedCategories([]);
    setMaxPrice(10000);
    setMinSeats(1);
    setAcOnly(false);
    setMinRating(0);
    setAvailableOnly(false);
    setSearchCriteria((p) => ({ ...p, preferredCategory: 'All' }));
  };

  const allCategories: VehicleCategory[] = ['Bike', 'Auto', 'Hatchback', 'Sedan', 'SUV', 'Executive'];

  return (
    <CustomerLayout>
      {/* Search Summary Bar */}
      <div className="bg-brand-950 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-wider text-amber-400 font-semibold">
              {searchCriteria.serviceType} search summary
            </div>
            <div className="text-base sm:text-lg font-bold font-display mt-0.5">
              {searchCriteria.pickup || 'Pickup location'}{' '}
              {searchCriteria.serviceType !== 'rental'
                ? `→ ${searchCriteria.destination || 'Drop location'}`
                : `(${searchCriteria.rentalHours}h Package)`}
            </div>
            <div className="text-xs text-slate-300 mt-1 font-mono tabular-nums">
              {searchCriteria.pickupDate} at {searchCriteria.pickupTime} · {searchCriteria.passengerCount} Passenger(s) · Est. {routeMetrics.distanceKm} km (~{routeMetrics.estimatedDurationMin} min)
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowEditor((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-medium whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4" />
            {showEditor ? 'Hide Search Editor' : 'Modify Search'}
          </button>
        </div>

        {showEditor && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-6">
            <BookingSearchWidget onSearchComplete={() => setShowEditor(false)} />
          </div>
        )}
      </div>

      {/* Filters + Results Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Filter Sidebar */}
        <aside className="lg:col-span-3 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 font-display inline-flex items-center gap-2">
                <Filter className="w-4 h-4 text-brand-700" />
                Filter Vehicles
              </h2>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-brand-700 hover:underline inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            {/* Vehicle Type */}
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Vehicle Category
              </div>
              <div className="space-y-1.5">
                {allCategories.map((cat) => {
                  const checked = selectedCategories.includes(cat);
                  return (
                    <label key={cat} className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCategory(cat)}
                        className="rounded border-slate-300 text-brand-700"
                      />
                      <span>{cat}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Price Ceiling */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                <span>Max Fare</span>
                <span className="font-mono text-slate-900">₹{maxPrice}</span>
              </div>
              <input
                type="range"
                min={100}
                max={10000}
                step={100}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-brand-700"
              />
            </div>

            {/* Min Seats */}
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Minimum Capacity
              </div>
              <select
                value={minSeats}
                onChange={(e) => setMinSeats(Number(e.target.value))}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value={1}>1+ Seat</option>
                <option value={3}>3+ Seats</option>
                <option value={4}>4+ Seats</option>
                <option value={6}>6+ Seats (SUV)</option>
              </select>
            </div>

            {/* Rating */}
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Minimum Rating
              </div>
              <select
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value={0}>Any Rating</option>
                <option value={4.5}>4.5★ &amp; above</option>
                <option value={4.8}>4.8★ &amp; above</option>
              </select>
            </div>

            {/* AC & Availability toggles */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acOnly}
                  onChange={(e) => setAcOnly(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>Air Conditioned (AC) Only</span>
              </label>
              <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={availableOnly}
                  onChange={(e) => setAvailableOnly(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>Available Immediately Only</span>
              </label>
            </div>
          </div>
        </aside>

        {/* Right Results List */}
        <div className="lg:col-span-9 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-slate-600">
              Showing <span className="font-bold text-slate-900 font-mono">{enrichedResults.length}</span>{' '}
              vehicle option(s) matching your criteria
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-800"
              >
                <option value="recommended">Recommended</option>
                <option value="lowest_price">Lowest Price</option>
                <option value="highest_rating">Highest Rating</option>
                <option value="fastest_pickup">Fastest Pickup ETA</option>
              </select>
            </div>
          </div>

          {enrichedResults.length === 0 ? (
            <EmptyState
              icon={<Filter className="w-6 h-6" />}
              title="No vehicles match your current filters"
              description="Try lowering the passenger count, widening your fare ceiling, or resetting active vehicle filters."
              action={
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2 rounded-lg bg-brand-900 text-white text-sm font-semibold"
                >
                  Reset All Filters
                </button>
              }
            />
          ) : (
            <div className="space-y-4">
              {enrichedResults.map(({ vehicle, fare }) => (
                <div
                  key={vehicle.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col md:flex-row gap-5"
                >
                  <div className="w-full md:w-56 shrink-0 rounded-lg overflow-hidden bg-slate-100 aspect-video md:aspect-4/3">
                    <img
                      src={vehicle.imageUrl}
                      alt={vehicle.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                            {vehicle.category}
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-slate-700">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                            {vehicle.rating} ({vehicle.reviewCount})
                          </span>
                        </div>
                        <span
                          className={`text-xs font-semibold px-2.5 py-0.5 rounded-md border ${
                            vehicle.isAvailable
                              ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                              : 'text-slate-500 bg-slate-100 border-slate-200'
                          }`}
                        >
                          {vehicle.isAvailable
                            ? `Available (${vehicle.etaMinutes} min ETA)`
                            : 'Currently Busy'}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-slate-900 font-display mt-1">
                        {vehicle.name}
                      </h3>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 mt-2.5">
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          {vehicle.seats} Seats
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Luggage className="w-3.5 h-3.5 text-slate-400" />
                          {vehicle.luggage} Bags
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Snowflake className="w-3.5 h-3.5 text-slate-400" />
                          {vehicle.ac ? 'AC Cabin' : 'Open / Non-AC'}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {routeMetrics.distanceKm} km / ~{routeMetrics.estimatedDurationMin} min
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                        {vehicle.features.slice(0, 3).map((feat) => (
                          <span key={feat} className="inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            {feat}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      {vehicle.cancellationPolicy}
                    </div>
                  </div>

                  {/* Price & Booking CTA Column */}
                  <div className="md:w-52 md:border-l md:border-slate-100 md:pl-5 flex flex-row md:flex-col justify-between items-center md:items-end gap-3 shrink-0">
                    <div className="md:text-right">
                      <div className="text-xs text-slate-500">Total Est. Fare</div>
                      <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums">
                        ₹{fare.total.toLocaleString('en-IN')}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Incl. ₹{fare.tax} GST · ₹{vehicle.extraKmRate}/extra km
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 w-auto md:w-full">
                      <button
                        type="button"
                        disabled={!vehicle.isAvailable}
                        onClick={() => navigate(`/book?vehicleId=${vehicle.id}`)}
                        className={`px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
                          vehicle.isAvailable
                            ? 'bg-amber-500 hover:bg-amber-600 text-white'
                            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {vehicle.isAvailable ? 'Book Now' : 'Unavailable'}
                      </button>
                      <Link
                        to={`/vehicles/${vehicle.id}`}
                        className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-center text-xs font-semibold text-slate-700"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </CustomerLayout>
  );
};
