import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  ShieldCheck,
  Smartphone,
  Tag,
  Wallet,
  Banknote,
  X,
} from 'lucide-react';
import { CustomerLayout } from '../../components/layout/CustomerLayout';
import { useTatito } from '../../store/TatitoContext';
import {
  calculateFareBreakdown,
  estimateDistanceAndDuration,
  validateCouponForBooking,
} from '../../services/pricingEngine';
import { Booking, Coupon, PaymentMethod } from '../../types/tatito';

export const BookingCheckoutPage: React.FC = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const {
    vehicles,
    locations,
    pricingRules,
    zones,
    coupons,
    currentCustomer,
    searchCriteria,
    settings,
    createBooking,
    retryFailedPayment,
  } = useTatito();

  const initialVehicleId = params.get('vehicleId') || vehicles.find((v) => v.isAvailable)?.id || vehicles[0].id;
  const [selectedVehicleId, setSelectedVehicleId] = useState(initialVehicleId);
  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId) || vehicles[0];

  const [passengerName, setPassengerName] = useState(currentCustomer.name);
  const [passengerPhone, setPassengerPhone] = useState(currentCustomer.phone);
  const [passengerEmail, setPassengerEmail] = useState(currentCustomer.email);
  const [pickupInstructions, setPickupInstructions] = useState('');
  const [notes, setNotes] = useState('');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');

  const paymentParam = params.get('payment');
  const initialPayment: PaymentMethod =
    paymentParam === 'Cash' ||
    paymentParam === 'UPI' ||
    paymentParam === 'Card' ||
    paymentParam === 'Wallet'
      ? paymentParam
      : 'UPI';
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(initialPayment);
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [formError, setFormError] = useState('');

  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [failedBooking, setFailedBooking] = useState<Booking | null>(null);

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

  const baseFareEstimate = useMemo(
    () =>
      calculateFareBreakdown({
        vehicle: selectedVehicle,
        criteria: searchCriteria,
        distanceKm: metrics.distanceKm,
        pricingRules,
        zones,
        coupon: null,
      }),
    [selectedVehicle, searchCriteria, metrics.distanceKm, pricingRules, zones]
  );

  const fare = useMemo(
    () =>
      calculateFareBreakdown({
        vehicle: selectedVehicle,
        criteria: searchCriteria,
        distanceKm: metrics.distanceKm,
        pricingRules,
        zones,
        coupon: appliedCoupon,
      }),
    [selectedVehicle, searchCriteria, metrics.distanceKm, pricingRules, zones, appliedCoupon]
  );

  const handleApplyCoupon = (codeToTry?: string) => {
    const code = codeToTry ?? couponInput;
    const res = validateCouponForBooking(
      code,
      baseFareEstimate.subtotal,
      searchCriteria.serviceType,
      coupons
    );
    if (!res.valid) {
      setCouponError(res.reason);
      return;
    }
    setCouponError('');
    setAppliedCoupon(res.coupon);
    setCouponInput(res.coupon.code);
  };

  const handleConfirmAndPay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passengerName.trim() || passengerPhone.trim().length < 8 || !passengerEmail.includes('@')) {
      setFormError('Please provide valid passenger name, phone number, and email.');
      return;
    }
    setFormError('');
    setProcessing(true);

    setTimeout(() => {
      const pLoc = locations.find((l) =>
        searchCriteria.pickup.toLowerCase().includes(l.area.toLowerCase())
      );
      const dLoc = locations.find((l) =>
        searchCriteria.destination.toLowerCase().includes(l.area.toLowerCase())
      );

      const res = createBooking(
        {
          customerId: currentCustomer.id,
          vehicleId: selectedVehicle.id,
          serviceType: searchCriteria.serviceType,
          tripMode: searchCriteria.serviceType === 'outstation' ? searchCriteria.tripMode : undefined,
          airportDirection:
            searchCriteria.serviceType === 'airport' ? searchCriteria.airportDirection : undefined,
          flightNumber: searchCriteria.flightNumber || undefined,
          rentalHours: searchCriteria.serviceType === 'rental' ? searchCriteria.rentalHours : undefined,
          passengerCount: searchCriteria.passengerCount,
          pickup: {
            address: searchCriteria.pickup,
            city: pLoc?.city || 'Hyderabad',
            zoneId: pLoc?.zoneId,
            latitude: pLoc?.latitude || 17.43,
            longitude: pLoc?.longitude || 78.41,
          },
          destination: {
            address:
              searchCriteria.serviceType === 'rental'
                ? `${searchCriteria.rentalHours}h Flexible City Package`
                : searchCriteria.destination,
            city: dLoc?.city || 'Hyderabad',
            zoneId: dLoc?.zoneId,
            latitude: dLoc?.latitude || 17.44,
            longitude: dLoc?.longitude || 78.38,
          },
          pickupDate: searchCriteria.pickupDate,
          pickupTime: searchCriteria.pickupTime,
          returnDate:
            searchCriteria.serviceType === 'outstation' && searchCriteria.tripMode === 'round_trip'
              ? searchCriteria.returnDate
              : undefined,
          distanceKm: metrics.distanceKm,
          estimatedDurationMin: metrics.estimatedDurationMin,
          passengerName: passengerName.trim(),
          passengerPhone: passengerPhone.trim(),
          passengerEmail: passengerEmail.trim(),
          pickupInstructions: pickupInstructions.trim() || undefined,
          notes: notes.trim() || undefined,
          couponCode: appliedCoupon?.code,
          fare,
          paymentMethod,
          paymentStatus: paymentMethod === 'Cash' ? 'Pending' : 'Successful',
          bookingStatus: 'confirmed',
        },
        simulateFailure
      );

      setProcessing(false);
      if (res.ok && res.data) {
        setConfirmedBooking(res.data);
        setFailedBooking(null);
      } else if (res.data) {
        setFailedBooking(res.data);
        setFormError(res.error || 'Simulated payment failed.');
      } else {
        setFormError(res.error || 'Unable to process booking.');
      }
    }, 550);
  };

  const handleRetryPayment = (method: PaymentMethod) => {
    if (!failedBooking) return;
    setProcessing(true);
    setTimeout(() => {
      const r = retryFailedPayment(failedBooking.id, method);
      setProcessing(false);
      if (r.ok) {
        setConfirmedBooking({
          ...failedBooking,
          paymentMethod: method,
          paymentStatus: method === 'Cash' ? 'Pending' : 'Successful',
          bookingStatus: 'confirmed',
        });
        setFailedBooking(null);
        setFormError('');
      } else {
        setFormError(r.error || 'Retry failed.');
      }
    }, 450);
  };

  if (confirmedBooking) {
    return (
      <CustomerLayout>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
            <div className="flex items-center gap-3 text-emerald-700 mb-4">
              <CheckCircle2 className="w-8 h-8 shrink-0" />
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider">
                  Booking Confirmed
                </div>
                <h1 className="text-2xl font-extrabold font-display text-slate-900">
                  Booking ID: <span className="font-mono">{confirmedBooking.bookingCode}</span>
                </h1>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mt-6">
              <div>
                <div className="text-xs text-slate-500">Pickup</div>
                <div className="font-semibold text-slate-900">{confirmedBooking.pickup.address}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Destination</div>
                <div className="font-semibold text-slate-900">
                  {confirmedBooking.destination.address}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Schedule</div>
                <div className="font-mono font-medium text-slate-900">
                  {confirmedBooking.pickupDate} · {confirmedBooking.pickupTime}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Selected Vehicle</div>
                <div className="font-semibold text-slate-900">{selectedVehicle.name}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Ride Start OTP (Share with Captain)</div>
                <div className="font-mono text-lg font-extrabold text-brand-800">
                  {confirmedBooking.rideOtp}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Payment ({confirmedBooking.paymentMethod})</div>
                <div className="font-semibold text-slate-900 font-mono">
                  ₹{confirmedBooking.fare.total.toLocaleString('en-IN')} · {confirmedBooking.paymentStatus}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to={`/track/${confirmedBooking.id}`}
                className="px-5 py-2.5 rounded-lg bg-brand-900 hover:bg-brand-800 text-white text-sm font-semibold"
              >
                Track Ride Simulation
              </Link>
              <Link
                to="/bookings"
                className="px-5 py-2.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 text-sm font-semibold"
              >
                Go to My Bookings
              </Link>
              <Link
                to="/"
                className="px-5 py-2.5 rounded-lg text-slate-600 hover:text-slate-900 text-sm font-medium"
              >
                Book Another Ride
              </Link>
            </div>
          </div>
        </div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <button
              type="button"
              onClick={() => navigate('/search')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Change Vehicle
            </button>
            <h1 className="text-2xl font-extrabold font-display text-slate-900">
              Complete Your Booking
            </h1>
          </div>
          <div className="hidden sm:block text-right text-xs text-slate-500">
            Simulated Frontend Checkout · Instant Confirmation
          </div>
        </div>

        {/* Simulated Payment Failure Recovery Panel */}
        {failedBooking && (
          <div className="mb-6 bg-rose-50 border border-rose-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-rose-900">
                  Simulated Payment Failed for {failedBooking.bookingCode}
                </h2>
                <p className="text-xs text-rose-700 mt-0.5">
                  Booking was saved in <span className="font-mono">payment_failed</span> state. Retry payment below with any method.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {(['UPI', 'Card', 'Cash'] as PaymentMethod[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleRetryPayment(m)}
                  className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                >
                  Retry via {m}
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleConfirmAndPay} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Form Steps */}
          <div className="lg:col-span-8 space-y-6">
            {/* Step 1 & 2 Summary */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-brand-700 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs uppercase font-semibold text-brand-700">
                    {searchCriteria.serviceType} · {searchCriteria.pickupDate} {searchCriteria.pickupTime}
                  </div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    {searchCriteria.pickup} → {searchCriteria.destination}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 font-mono">
                    {metrics.distanceKm} km · Est. {metrics.estimatedDurationMin} min · {searchCriteria.passengerCount} passenger(s)
                  </div>
                </div>
              </div>
              <select
                value={selectedVehicleId}
                onChange={(e) => setSelectedVehicleId(e.target.value)}
                aria-label="Selected vehicle"
                className="h-10 px-3 rounded-lg border border-slate-300 text-sm font-medium bg-white"
              >
                {vehicles
                  .filter((v) => v.isAvailable && v.isActive)
                  .map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.category})
                    </option>
                  ))}
              </select>
            </div>

            {/* Step 3: Passenger & Trip Details */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="text-base font-bold text-slate-900 font-display">
                1. Passenger &amp; Pickup Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={passengerName}
                    onChange={(e) => setPassengerName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={passengerPhone}
                    onChange={(e) => setPassengerPhone(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Email for Invoice &amp; Alerts
                  </label>
                  <input
                    type="email"
                    required
                    value={passengerEmail}
                    onChange={(e) => setPassengerEmail(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Pickup Instructions (Optional)
                  </label>
                  <input
                    type="text"
                    value={pickupInstructions}
                    onChange={(e) => setPickupInstructions(e.target.value)}
                    placeholder="Gate number, landmark, security code..."
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Additional Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Luggage count, infant seat request..."
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Step 5: Coupons */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="text-base font-bold text-slate-900 font-display">
                2. Apply Offer / Promo Code
              </h2>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Enter coupon code (e.g. TATITO150, WELCOME100)"
                    className="w-full h-11 pl-9 pr-3 rounded-lg border border-slate-300 text-sm font-mono uppercase"
                  />
                </div>
                {appliedCoupon ? (
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedCoupon(null);
                      setCouponInput('');
                      setCouponError('');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-4 h-11 rounded-lg border border-rose-300 text-rose-600 text-sm font-semibold"
                  >
                    <X className="w-4 h-4" /> Remove ({appliedCoupon.code})
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleApplyCoupon()}
                    className="px-5 h-11 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold"
                  >
                    Apply Code
                  </button>
                )}
              </div>

              {couponError && (
                <div className="text-xs font-medium text-rose-600">{couponError}</div>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                {coupons.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleApplyCoupon(c.code)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                      appliedCoupon?.id === c.id
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-brand-600'
                    }`}
                  >
                    <span className="font-mono font-bold">{c.code}</span> · {c.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 6: Simulated Payment Method */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 font-display">
                  3. Select Simulated Payment Method
                </h2>
                <span className="text-xs text-slate-500">No real gateway charged</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: 'UPI' as PaymentMethod,
                    title: 'UPI Instant Pay (Simulated)',
                    desc: 'Mock GPay / PhonePe / BHIM confirmation',
                    icon: Smartphone,
                    enabled: true,
                  },
                  {
                    id: 'Card' as PaymentMethod,
                    title: 'Credit / Debit Card (Simulated)',
                    desc: 'Mock Visa / Mastercard authorization',
                    icon: CreditCard,
                    enabled: true,
                  },
                  {
                    id: 'Wallet' as PaymentMethod,
                    title: `Tatito Wallet (₹${currentCustomer.walletBalance})`,
                    desc:
                      currentCustomer.walletBalance >= fare.total
                        ? 'Sufficient balance available'
                        : 'Insufficient balance — top up in Wallet',
                    icon: Wallet,
                    enabled: settings.allowWalletCheckout,
                  },
                  {
                    id: 'Cash' as PaymentMethod,
                    title: 'Pay Cash to Captain',
                    desc: 'Pay after trip completion',
                    icon: Banknote,
                    enabled: settings.allowCashBookings,
                  },
                ]
                  .filter((opt) => opt.enabled)
                  .map((opt) => {
                    const selected = paymentMethod === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPaymentMethod(opt.id)}
                        className={`text-left p-4 rounded-xl border transition-colors flex items-start gap-3 ${
                          selected
                            ? 'border-brand-700 bg-brand-50/70'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <opt.icon
                          className={`w-5 h-5 shrink-0 mt-0.5 ${
                            selected ? 'text-brand-700' : 'text-slate-400'
                          }`}
                        />
                        <div>
                          <div className="text-sm font-semibold text-slate-900">{opt.title}</div>
                          <div className="text-xs text-slate-500 mt-0.5">{opt.desc}</div>
                        </div>
                      </button>
                    );
                  })}
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-600 pt-2 border-t border-slate-100 cursor-pointer">
                <input
                  type="checkbox"
                  checked={simulateFailure}
                  onChange={(e) => setSimulateFailure(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>Simulate payment gateway failure (to test payment_failed state &amp; retry flow)</span>
              </label>

              {formError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                  {formError}
                </div>
              )}
            </div>
          </div>

          {/* Right Fare Breakdown Sticky Panel */}
          <aside className="lg:col-span-4">
            <div className="bg-white border border-slate-200 rounded-xl p-6 sticky top-24 space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
                <img
                  src={selectedVehicle.imageUrl}
                  alt={selectedVehicle.name}
                  className="w-16 h-12 rounded-lg object-cover bg-slate-100"
                />
                <div>
                  <div className="text-sm font-bold text-slate-900">{selectedVehicle.name}</div>
                  <div className="text-xs text-slate-500">
                    {selectedVehicle.category} · {selectedVehicle.seats} Seats
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Base Fare</span>
                  <span className="font-mono tabular-nums">₹{fare.baseFare}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Distance Charge ({metrics.distanceKm} km)</span>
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
                    <span>Airport / Night Charge</span>
                    <span className="font-mono tabular-nums">₹{fare.additionalCharges}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-700 font-medium pt-2 border-t border-slate-100">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">₹{fare.subtotal}</span>
                </div>
                {fare.discount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Coupon Discount ({appliedCoupon?.code})</span>
                    <span className="font-mono tabular-nums">-₹{fare.discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Taxes &amp; GST</span>
                  <span className="font-mono tabular-nums">₹{fare.tax}</span>
                </div>
                <div className="flex justify-between text-lg font-extrabold text-slate-900 pt-3 border-t border-slate-200">
                  <span>Payable Total</span>
                  <span className="font-mono tabular-nums">
                    ₹{fare.total.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={processing}
                className="w-full h-12 rounded-lg bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                {processing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing Simulated Payment...
                  </>
                ) : (
                  <span>
                    Confirm &amp; Pay ₹{fare.total.toLocaleString('en-IN')}
                  </span>
                )}
              </button>

              <div className="text-xs text-slate-500 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{selectedVehicle.cancellationPolicy}</span>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </CustomerLayout>
  );
};
