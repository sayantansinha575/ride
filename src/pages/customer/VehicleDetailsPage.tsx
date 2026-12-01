import React, { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Fuel,
  Luggage,
  ShieldCheck,
  Snowflake,
  Star,
  Users,
} from 'lucide-react';
import { CustomerLayout } from '../../components/layout/CustomerLayout';
import { useTatito } from '../../store/TatitoContext';
import { calculateFareBreakdown, estimateDistanceAndDuration } from '../../services/pricingEngine';

export const VehicleDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    vehicles,
    captains,
    reviews,
    customers,
    searchCriteria,
    locations,
    pricingRules,
    zones,
  } = useTatito();

  const vehicle = vehicles.find((v) => v.id === id) || vehicles[0];
  const assignedCaptain = captains.find((c) => c.vehicleId === vehicle.id) || captains[0];
  const vehicleReviews = reviews.filter((r) => r.vehicleId === vehicle.id);

  const metrics = useMemo(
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

  const fare = useMemo(
    () =>
      calculateFareBreakdown({
        vehicle,
        criteria: searchCriteria,
        distanceKm: metrics.distanceKm,
        pricingRules,
        zones,
      }),
    [vehicle, searchCriteria, metrics.distanceKm, pricingRules, zones]
  );

  return (
    <CustomerLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Search Results
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Specs Column */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="aspect-video bg-slate-100">
                <img
                  src={vehicle.imageUrl}
                  alt={vehicle.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                    {vehicle.category} · {vehicle.transmission}
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm font-mono font-semibold text-slate-800">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    {vehicle.rating} ({vehicle.reviewCount} ratings)
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 mt-1">
                  {vehicle.name}
                </h1>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
                  {[
                    { icon: Users, label: 'Passengers', val: `${vehicle.seats} Adults` },
                    { icon: Luggage, label: 'Luggage', val: `${vehicle.luggage} Bags` },
                    { icon: Snowflake, label: 'Climate', val: vehicle.ac ? 'AC Equipped' : 'Non-AC' },
                    { icon: Fuel, label: 'Fuel / Power', val: vehicle.fuelType },
                  ].map((spec) => (
                    <div
                      key={spec.label}
                      className="border border-slate-200 rounded-lg p-3 bg-slate-50/60"
                    >
                      <spec.icon className="w-4 h-4 text-brand-700 mb-1.5" />
                      <div className="text-xs text-slate-500">{spec.label}</div>
                      <div className="text-sm font-semibold text-slate-900">{spec.val}</div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-6 border-t border-slate-200">
                  <h2 className="text-base font-bold text-slate-900 font-display mb-3">
                    Included Features &amp; Distance Policy
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-slate-700">
                    {vehicle.features.map((f) => (
                      <div key={f} className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{f}</span>
                      </div>
                    ))}
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Included distance base: {vehicle.includedKm} km</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Extra distance rate: ₹{vehicle.extraKmRate}/km</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Driver & Policy Details */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div>
                <h2 className="text-base font-bold text-slate-900 font-display">
                  Assigned Fleet Captain Profile
                </h2>
                <div className="mt-3 flex items-center justify-between gap-4 p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-brand-900 text-white font-bold flex items-center justify-center">
                      {assignedCaptain.avatarInitials}
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900">{assignedCaptain.name}</div>
                      <div className="text-xs text-slate-500">
                        {assignedCaptain.vehicleModel} · {assignedCaptain.vehicleNumber}
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono text-xs">
                    <div className="font-bold text-slate-900">{assignedCaptain.rating}★</div>
                    <div className="text-slate-500">{assignedCaptain.totalRides} rides</div>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-5">
                <h3 className="text-sm font-bold text-slate-900 inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Cancellation Policy &amp; Terms
                </h3>
                <p className="text-sm text-slate-700 mt-1.5">{vehicle.cancellationPolicy}</p>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-600 list-disc pl-5">
                  {vehicle.terms.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Reviews */}
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-base font-bold text-slate-900 font-display mb-4">
                Passenger Reviews ({vehicleReviews.length})
              </h2>
              {vehicleReviews.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No written reviews yet for this specific vehicle model in the demo dataset.
                </p>
              ) : (
                <div className="space-y-4">
                  {vehicleReviews.map((rev) => {
                    const cust = customers.find((c) => c.id === rev.customerId);
                    return (
                      <div key={rev.id} className="pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-slate-900">
                            {cust?.name || 'Customer'}
                          </span>
                          <span className="text-xs font-mono font-semibold text-amber-600">
                            {rev.rating}.0 ★
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 mt-1">{rev.comment}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Fare & Checkout Card */}
          <aside className="lg:col-span-4">
            <div className="bg-white border border-slate-200 rounded-xl p-6 sticky top-24 space-y-5">
              <div>
                <div className="text-xs uppercase tracking-wider font-semibold text-brand-700">
                  {searchCriteria.serviceType} Fare Estimate
                </div>
                <div className="text-sm text-slate-600 mt-1">
                  {searchCriteria.pickup} → {searchCriteria.destination}
                </div>
                <div className="text-xs font-mono text-slate-500 mt-1">
                  {metrics.distanceKm} km · Est. {metrics.estimatedDurationMin} min
                </div>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-slate-200 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Base Fare</span>
                  <span className="font-mono tabular-nums">₹{fare.baseFare}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Distance Charge</span>
                  <span className="font-mono tabular-nums">₹{fare.distanceCharge}</span>
                </div>
                {fare.timeCharge > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Package Duration Charge</span>
                    <span className="font-mono tabular-nums">₹{fare.timeCharge}</span>
                  </div>
                )}
                {fare.additionalCharges > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Airport / Night Charges</span>
                    <span className="font-mono tabular-nums">₹{fare.additionalCharges}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Taxes (GST)</span>
                  <span className="font-mono tabular-nums">₹{fare.tax}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-slate-900 pt-3 border-t border-slate-200">
                  <span>Estimated Total</span>
                  <span className="font-mono tabular-nums">₹{fare.total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={!vehicle.isAvailable}
                onClick={() => navigate(`/book?vehicleId=${vehicle.id}`)}
                className="w-full py-3 rounded-lg bg-amber-500 hover:bg-amber-600 disabled:bg-slate-200 disabled:text-slate-500 text-white font-semibold text-sm transition-colors"
              >
                {vehicle.isAvailable ? 'Proceed to Booking Checkout' : 'Vehicle Currently Unavailable'}
              </button>

              <Link
                to="/search"
                className="block text-center text-xs font-semibold text-brand-700 hover:underline"
              >
                Compare Other Vehicles
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </CustomerLayout>
  );
};
