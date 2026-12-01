import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  Car,
  CheckCircle2,
  FileCheck,
  HelpCircle,
  Home,
  LogIn,
  LogOut,
  MapPin,
  Navigation,
  ShieldCheck,
  Tag,
  Upload,
  User,
  Wallet,
} from 'lucide-react';
import { useTatito } from '../../store/TatitoContext';
import {
  calculateFareBreakdown,
  estimateDistanceAndDuration,
  validateCouponForBooking,
} from '../../services/pricingEngine';
import { SimulatedRouteMap, StatusLabel } from '../../components/ui/Primitives';
import { getNextCaptainAction } from '../../services/bookingStateMachine';
import { CaptainDocument, Coupon, PaymentMethod, ServiceType } from '../../types/tatito';

export const CustomerMobileAppPage: React.FC = () => {
  const {
    session,
    currentCustomer,
    services,
    vehicles,
    locations,
    pricingRules,
    zones,
    coupons,
    bookings,
    transactions,
    notifications,
    tickets,
    searchCriteria,
    setSearchCriteria,
    loginDemoRole,
    loginWithCredentials,
    logout,
    createBooking,
    cancelBooking,
    addWalletFunds,
    createSupportTicket,
    markAllNotificationsRead,
    pushToast,
  } = useTatito();

  const [tab, setTab] = useState<'home' | 'rides' | 'wallet' | 'profile'>('home');
  const [stack, setStack] = useState<
    'main' | 'vehicles' | 'checkout' | 'track' | 'notifications' | 'support' | 'auth'
  >('main');
  const [selectedVehicleId, setSelectedVehicleId] = useState(vehicles[1]?.id || vehicles[0].id);
  const [payMethod, setPayMethod] = useState<PaymentMethod>('UPI');
  const [activeTrackId, setActiveTrackId] = useState(bookings[0]?.id || '');

  // Mobile Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');

  // Mobile Auth state
  const [authEmail, setAuthEmail] = useState('customer@tatito.demo');
  const [authPass, setAuthPass] = useState('demo123');
  const [authError, setAuthError] = useState('');

  // Mobile Support state
  const [supportSubject, setSupportSubject] = useState('');
  const [supportMsg, setSupportMsg] = useState('');

  const myBookings = bookings.filter((b) => b.customerId === currentCustomer.id);
  const myTickets = tickets.filter((t) => t.userRole === 'customer' && t.userId === currentCustomer.id);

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

  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId) || vehicles[0];
  const baseFare = calculateFareBreakdown({
    vehicle: selectedVehicle,
    criteria: searchCriteria,
    distanceKm: metrics.distanceKm,
    pricingRules,
    zones,
    coupon: null,
  });

  const fare = calculateFareBreakdown({
    vehicle: selectedVehicle,
    criteria: searchCriteria,
    distanceKm: metrics.distanceKm,
    pricingRules,
    zones,
    coupon: appliedCoupon,
  });

  const handleApplyMobileCoupon = () => {
    setCouponError('');
    const res = validateCouponForBooking(
      couponCode,
      baseFare.subtotal,
      searchCriteria.serviceType,
      coupons
    );
    if (!res.valid) {
      setCouponError(res.reason || 'Invalid coupon');
      setAppliedCoupon(null);
      return;
    }
    setAppliedCoupon(res.coupon);
    pushToast({ type: 'success', title: `Coupon ${res.coupon.code} applied` });
  };

  const handleMobileBook = () => {
    const res = createBooking({
      customerId: currentCustomer.id,
      vehicleId: selectedVehicle.id,
      serviceType: searchCriteria.serviceType,
      passengerCount: searchCriteria.passengerCount,
      pickup: {
        address: searchCriteria.pickup,
        city: 'Hyderabad',
        latitude: 17.43,
        longitude: 78.41,
      },
      destination: {
        address: searchCriteria.destination,
        city: 'Hyderabad',
        latitude: 17.44,
        longitude: 78.38,
      },
      pickupDate: searchCriteria.pickupDate,
      pickupTime: searchCriteria.pickupTime,
      distanceKm: metrics.distanceKm,
      estimatedDurationMin: metrics.estimatedDurationMin,
      passengerName: currentCustomer.name,
      passengerPhone: currentCustomer.phone,
      passengerEmail: currentCustomer.email,
      couponCode: appliedCoupon?.code,
      fare,
      paymentMethod: payMethod,
      paymentStatus: payMethod === 'Cash' ? 'Pending' : 'Successful',
      bookingStatus: 'confirmed',
    });
    if (res.ok && res.data) {
      setActiveTrackId(res.data.id);
      setAppliedCoupon(null);
      setCouponCode('');
      setStack('track');
    } else if (res.error) {
      pushToast({ type: 'error', title: 'Booking Error', description: res.error });
    }
  };

  const trackBooking = bookings.find((b) => b.id === activeTrackId) || myBookings[0];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 [color-scheme:light] flex flex-col">
      {/* Top Desktop Switcher Bar */}
      <div className="bg-white border-b border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/" className="text-xs font-semibold text-brand-700 hover:underline inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Customer Website
          </Link>
          <span className="text-slate-300">|</span>
          <span className="text-sm font-bold font-display text-slate-900">
            Tatito Customer Mobile Experience (Shared Store &amp; Pricing Engine)
          </span>
        </div>
        <Link
          to="/mobile/captain"
          className="px-3 py-1.5 rounded-lg bg-brand-900 text-white text-xs font-semibold"
        >
          Switch to Captain Mobile App →
        </Link>
      </div>

      {/* Responsive Mobile-First Shell */}
      <div className="flex-1 flex items-start justify-center p-4 sm:p-8">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-300 shadow-2xl overflow-hidden flex flex-col min-h-[700px] max-h-[820px]">
          {/* Mobile App Top Bar */}
          <div className="h-14 px-4 bg-brand-950 text-white flex items-center justify-between shrink-0">
            {stack !== 'main' ? (
              <button
                type="button"
                onClick={() => setStack('main')}
                className="min-h-[44px] min-w-[44px] flex items-center justify-start text-sm font-semibold"
              >
                <ArrowLeft className="w-5 h-5 mr-1" /> Back
              </button>
            ) : (
              <div className="font-display font-bold text-base">Tatito Ride</div>
            )}
            <button
              type="button"
              onClick={() => setStack('notifications')}
              className="min-h-[44px] min-w-[44px] flex items-center justify-end relative"
              aria-label="Mobile notifications"
            >
              <Bell className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#f7f8fa]">
            {stack === 'auth' && (
              <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="font-bold text-slate-900">Customer Mobile Sign In</div>
                <button
                  type="button"
                  onClick={() => {
                    loginDemoRole('customer');
                    setStack('main');
                  }}
                  className="w-full h-11 rounded-xl bg-amber-500 text-white text-xs font-semibold"
                >
                  1-Click Demo Customer Sign In
                </button>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const res = loginWithCredentials(authEmail, authPass, 'customer');
                    if (!res.ok) setAuthError(res.error || 'Sign in failed');
                    else {
                      setAuthError('');
                      setStack('main');
                    }
                  }}
                  className="space-y-2.5 pt-2 border-t border-slate-100"
                >
                  <input
                    type="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                    placeholder="customer@tatito.demo"
                  />
                  <input
                    type="password"
                    value={authPass}
                    onChange={(e) => setAuthPass(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                    placeholder="demo123"
                  />
                  {authError && <div className="text-xs text-rose-600">{authError}</div>}
                  <button
                    type="submit"
                    className="w-full h-10 rounded-xl bg-brand-900 text-white text-xs font-semibold"
                  >
                    Sign In
                  </button>
                </form>
              </div>
            )}

            {stack === 'notifications' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-slate-900">Notifications</h2>
                  <button
                    type="button"
                    onClick={() => markAllNotificationsRead('customer')}
                    className="text-xs font-semibold text-brand-700"
                  >
                    Mark all read
                  </button>
                </div>
                {notifications
                  .filter((n) => n.role === 'customer')
                  .map((n) => (
                    <div key={n.id} className="bg-white p-3.5 rounded-2xl border border-slate-200 text-sm">
                      <div className="font-bold text-slate-900">{n.title}</div>
                      <div className="text-xs text-slate-600 mt-1">{n.message}</div>
                    </div>
                  ))}
              </div>
            )}

            {stack === 'support' && (
              <div className="space-y-3">
                <h2 className="font-bold text-slate-900">Mobile Help &amp; Support</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const res = createSupportTicket({
                      userRole: 'customer',
                      subject: supportSubject,
                      category: 'Booking',
                      priority: 'Medium',
                      message: supportMsg,
                    });
                    if (res.ok) {
                      setSupportSubject('');
                      setSupportMsg('');
                    }
                  }}
                  className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2.5"
                >
                  <input
                    required
                    value={supportSubject}
                    onChange={(e) => setSupportSubject(e.target.value)}
                    placeholder="Issue subject"
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs"
                  />
                  <textarea
                    required
                    rows={3}
                    value={supportMsg}
                    onChange={(e) => setSupportMsg(e.target.value)}
                    placeholder="Describe your issue..."
                    className="w-full p-3 rounded-xl border border-slate-300 text-xs"
                  />
                  <button
                    type="submit"
                    className="w-full h-10 rounded-xl bg-brand-900 text-white text-xs font-semibold"
                  >
                    Submit Ticket
                  </button>
                </form>
                {myTickets.map((t) => (
                  <div key={t.id} className="bg-white p-3.5 rounded-2xl border border-slate-200 text-xs">
                    <div className="flex justify-between font-bold">
                      <span className="font-mono">{t.ticketCode}</span>
                      <span className="text-brand-700">{t.status}</span>
                    </div>
                    <div className="font-semibold text-slate-900 mt-1">{t.subject}</div>
                  </div>
                ))}
              </div>
            )}

            {stack === 'vehicles' && (
              <div className="space-y-3">
                <div className="bg-white p-3.5 rounded-2xl border border-slate-200 text-xs">
                  <div className="font-semibold text-slate-900">
                    {searchCriteria.pickup} → {searchCriteria.destination}
                  </div>
                  <div className="text-slate-500 font-mono mt-0.5">
                    {metrics.distanceKm} km · Est. {metrics.estimatedDurationMin} min
                  </div>
                </div>
                {vehicles
                  .filter((v) => v.isAvailable && v.serviceTypes.includes(searchCriteria.serviceType))
                  .map((v) => {
                    const est = calculateFareBreakdown({
                      vehicle: v,
                      criteria: searchCriteria,
                      distanceKm: metrics.distanceKm,
                      pricingRules,
                      zones,
                    });
                    return (
                      <div
                        key={v.id}
                        className="bg-white p-3.5 rounded-2xl border border-slate-200 flex items-center justify-between gap-3"
                      >
                        <img
                          src={v.imageUrl}
                          alt={v.name}
                          className="w-16 h-12 rounded-xl object-cover bg-slate-100"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-sm text-slate-900 truncate">{v.name}</div>
                          <div className="text-xs text-slate-500">
                            {v.seats} seats · {v.etaMinutes}m ETA
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedVehicleId(v.id);
                            setStack('checkout');
                          }}
                          className="px-3 py-2 rounded-xl bg-brand-900 text-white text-xs font-mono font-bold"
                        >
                          ₹{est.total}
                        </button>
                      </div>
                    );
                  })}
              </div>
            )}

            {stack === 'checkout' && (
              <div className="space-y-4">
                <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2 text-sm">
                  <div className="font-bold text-slate-900">{selectedVehicle.name}</div>
                  <div className="text-xs text-slate-500">
                    {searchCriteria.pickup} → {searchCriteria.destination}
                  </div>
                  <div className="text-xs text-slate-600 flex justify-between pt-1">
                    <span>Subtotal + Taxes</span>
                    <span className="font-mono">₹{fare.subtotal + fare.tax}</span>
                  </div>
                  {fare.discount > 0 && (
                    <div className="text-xs text-emerald-700 flex justify-between">
                      <span>Coupon ({appliedCoupon?.code})</span>
                      <span className="font-mono">-₹{fare.discount}</span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-slate-100 flex justify-between font-bold">
                    <span>Total Fare (incl. GST)</span>
                    <span className="font-mono">₹{fare.total}</span>
                  </div>
                </div>

                {/* Mobile Promo Code */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2">
                  <div className="text-xs font-bold uppercase text-slate-500 flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" /> Apply Promo Code
                  </div>
                  <div className="flex gap-2">
                    <input
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="e.g. TATITO150"
                      className="flex-1 h-10 px-3 rounded-xl border border-slate-300 text-xs font-mono uppercase"
                    />
                    <button
                      type="button"
                      onClick={handleApplyMobileCoupon}
                      className="px-3.5 h-10 rounded-xl bg-brand-900 text-white text-xs font-semibold"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && <div className="text-[11px] text-rose-600">{couponError}</div>}
                </div>

                <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2">
                  <div className="text-xs font-bold uppercase text-slate-500">
                    Simulated Payment Method
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(['UPI', 'Card', 'Wallet', 'Cash'] as PaymentMethod[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPayMethod(m)}
                        className={`min-h-[44px] rounded-xl border text-xs font-semibold ${
                          payMethod === m
                            ? 'bg-brand-900 text-white border-brand-900'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleMobileBook}
                  className="w-full h-12 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm"
                >
                  Confirm Mobile Booking (₹{fare.total})
                </button>
              </div>
            )}

            {stack === 'track' && trackBooking && (
              <div className="space-y-3">
                <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
                  <div>
                    <div className="font-mono font-bold text-sm">{trackBooking.bookingCode}</div>
                    <div className="text-xs text-slate-500">OTP: {trackBooking.rideOtp}</div>
                  </div>
                  <StatusLabel status={trackBooking.bookingStatus} />
                </div>
                <SimulatedRouteMap
                  pickup={trackBooking.pickup.address}
                  destination={trackBooking.destination.address}
                  status={trackBooking.bookingStatus}
                  distanceKm={trackBooking.distanceKm}
                  durationMin={trackBooking.estimatedDurationMin}
                />
                {['confirmed', 'captain_assigned', 'captain_arriving'].includes(
                  trackBooking.bookingStatus
                ) && (
                  <button
                    type="button"
                    onClick={() => cancelBooking(trackBooking.id, 'Cancelled from mobile app')}
                    className="w-full h-11 rounded-xl border border-rose-300 bg-rose-50 text-rose-700 text-xs font-semibold"
                  >
                    Cancel Ride (Simulated Refund)
                  </button>
                )}
              </div>
            )}

            {stack === 'main' && tab === 'home' && (
              <div className="space-y-4">
                <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
                  <div className="text-xs font-semibold text-slate-500">
                    Welcome, {currentCustomer.name}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {services
                      .filter((s) => s.isActive)
                      .map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() =>
                            setSearchCriteria((p) => ({ ...p, serviceType: s.id as ServiceType }))
                          }
                          className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold ${
                            searchCriteria.serviceType === s.id
                              ? 'bg-brand-900 text-white border-brand-900'
                              : 'bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          {s.name}
                        </button>
                      ))}
                  </div>
                  <div className="space-y-2">
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-emerald-600 absolute left-3 top-3.5" />
                      <input
                        value={searchCriteria.pickup}
                        onChange={(e) => setSearchCriteria((p) => ({ ...p, pickup: e.target.value }))}
                        className="w-full h-11 pl-9 pr-3 rounded-xl border border-slate-300 text-sm"
                        placeholder="Pickup location"
                      />
                    </div>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-rose-600 absolute left-3 top-3.5" />
                      <input
                        value={searchCriteria.destination}
                        onChange={(e) =>
                          setSearchCriteria((p) => ({ ...p, destination: e.target.value }))
                        }
                        className="w-full h-11 pl-9 pr-3 rounded-xl border border-slate-300 text-sm"
                        placeholder="Destination"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStack('vehicles')}
                    className="w-full h-12 rounded-xl bg-amber-500 text-white font-semibold text-sm"
                  >
                    Search Vehicles
                  </button>
                </div>
              </div>
            )}

            {stack === 'main' && tab === 'rides' && (
              <div className="space-y-3">
                <h2 className="font-bold text-slate-900">Your Rides ({myBookings.length})</h2>
                {myBookings.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setActiveTrackId(b.id);
                      setStack('track');
                    }}
                    className="w-full text-left bg-white p-4 rounded-2xl border border-slate-200 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold">{b.bookingCode}</span>
                      <StatusLabel status={b.bookingStatus} />
                    </div>
                    <div className="text-sm font-semibold text-slate-900">
                      {b.pickup.address} → {b.destination.address}
                    </div>
                    <div className="text-xs font-mono text-slate-500">
                      ₹{b.fare.total} · {b.pickupDate}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {stack === 'main' && tab === 'wallet' && (
              <div className="space-y-3">
                <div className="bg-brand-900 text-white p-5 rounded-2xl">
                  <div className="text-xs text-slate-300">Tatito Wallet</div>
                  <div className="text-3xl font-extrabold font-mono mt-1">
                    ₹{currentCustomer.walletBalance}
                  </div>
                  <button
                    type="button"
                    onClick={() => addWalletFunds(500, 'Mobile UPI')}
                    className="mt-3 px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-semibold"
                  >
                    + Add ₹500 (Simulated)
                  </button>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                  {transactions
                    .filter((t) => t.customerId === currentCustomer.id)
                    .map((t) => (
                      <div key={t.id} className="p-3.5 flex justify-between text-xs">
                        <div>
                          <div className="font-semibold text-slate-900">{t.title}</div>
                          <div className="text-slate-500">{t.reference}</div>
                        </div>
                        <div className={`font-mono font-bold ${t.type === 'debit' ? 'text-rose-600' : 'text-emerald-700'}`}>
                          {t.type === 'debit' ? '-' : '+'}₹{t.amount}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {stack === 'main' && tab === 'profile' && (
              <div className="space-y-3">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-bold text-lg text-slate-900">{currentCustomer.name}</div>
                      <div className="text-xs text-slate-500">{currentCustomer.email} · {currentCustomer.phone}</div>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-100 text-xs space-y-1">
                    <div className="font-semibold text-slate-700">Saved Addresses</div>
                    {currentCustomer.savedAddresses.map((a) => (
                      <div key={a.id} className="text-slate-600">
                        <strong>{a.label}:</strong> {a.address}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
                  <button
                    type="button"
                    onClick={() => setStack('support')}
                    className="w-full px-4 py-3.5 flex items-center justify-between text-xs font-semibold text-slate-800"
                  >
                    <span className="inline-flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-brand-700" /> Help &amp; Support Tickets
                    </span>
                    <span>→</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStack('auth')}
                    className="w-full px-4 py-3.5 flex items-center justify-between text-xs font-semibold text-slate-800"
                  >
                    <span className="inline-flex items-center gap-2">
                      <LogIn className="w-4 h-4 text-amber-600" /> Switch / Mock Login
                    </span>
                    <span>→</span>
                  </button>
                  {session?.role === 'customer' && (
                    <button
                      type="button"
                      onClick={() => logout()}
                      className="w-full px-4 py-3.5 flex items-center gap-2 text-xs font-semibold text-rose-600"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out Demo Session
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Bottom Tab Bar */}
          <div className="h-16 bg-white border-t border-slate-200 grid grid-cols-4 shrink-0">
            {[
              { id: 'home', label: 'Home', icon: Home },
              { id: 'rides', label: 'Rides', icon: Car },
              { id: 'wallet', label: 'Wallet', icon: Wallet },
              { id: 'profile', label: 'Profile', icon: User },
            ].map((item) => {
              const active = tab === item.id && stack === 'main';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id as 'home' | 'rides' | 'wallet' | 'profile');
                    setStack('main');
                  }}
                  className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                    active ? 'text-brand-800 font-semibold' : 'text-slate-500'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export const CaptainMobileAppPage: React.FC = () => {
  const {
    session,
    currentCaptain,
    bookings,
    payouts,
    tickets,
    rejectedRideIds,
    toggleCaptainOnline,
    acceptRideAsCaptain,
    rejectRideAsCaptain,
    updateBookingStatus,
    requestCaptainPayout,
    uploadCaptainDocument,
    createSupportTicket,
    loginDemoRole,
    logout,
    pushToast,
  } = useTatito();

  const [tab, setTab] = useState<'home' | 'rides' | 'earnings' | 'docs' | 'profile'>('home');
  const [otpInput, setOtpInput] = useState('');
  const [payoutAmt, setPayoutAmt] = useState('1500');
  const [docType, setDocType] = useState<CaptainDocument['type']>('Driving Licence');
  const [docNum, setDocNum] = useState('');
  const [supportSubj, setSupportSubj] = useState('');
  const [supportBody, setSupportBody] = useState('');

  const activeRide = bookings.find(
    (b) =>
      b.captainId === currentCaptain.id &&
      ['captain_assigned', 'captain_arriving', 'arrived', 'in_progress'].includes(b.bookingStatus)
  );
  const openRequests = bookings.filter(
    (b) => b.bookingStatus === 'confirmed' && !b.captainId && !rejectedRideIds.includes(b.id)
  );
  const nextStep = activeRide ? getNextCaptainAction(activeRide.bookingStatus) : null;
  const myTickets = tickets.filter((t) => t.userRole === 'captain' && t.userId === currentCaptain.id);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 [color-scheme:light] flex flex-col">
      <div className="bg-white border-b border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/captain/dashboard" className="text-xs font-semibold text-brand-700 hover:underline inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Captain Web Portal
          </Link>
          <span className="text-slate-300">|</span>
          <span className="text-sm font-bold font-display text-slate-900">
            Tatito Captain Mobile Experience
          </span>
        </div>
        <Link
          to="/mobile/customer"
          className="px-3 py-1.5 rounded-lg bg-brand-900 text-white text-xs font-semibold"
        >
          Switch to Customer Mobile App →
        </Link>
      </div>

      <div className="flex-1 flex items-start justify-center p-4 sm:p-8">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-300 shadow-2xl overflow-hidden flex flex-col min-h-[700px] max-h-[820px]">
          <div className="h-14 px-4 bg-brand-950 text-white flex items-center justify-between shrink-0">
            <div className="font-display font-bold text-base">Tatito Captain</div>
            <button
              type="button"
              onClick={() => toggleCaptainOnline(currentCaptain.id)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                currentCaptain.isOnline ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-200'
              }`}
            >
              {currentCaptain.isOnline ? 'Online' : 'Offline'}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#f7f8fa]">
            {tab === 'home' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white p-4 rounded-2xl border border-slate-200">
                    <div className="text-xs text-slate-500">Today Net</div>
                    <div className="text-xl font-extrabold font-mono text-slate-900">₹1,610</div>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-slate-200">
                    <div className="text-xs text-slate-500">Rating</div>
                    <div className="text-xl font-extrabold font-mono text-slate-900">
                      {currentCaptain.rating}★
                    </div>
                  </div>
                </div>

                {activeRide && nextStep ? (
                  <div className="bg-white p-4 rounded-2xl border border-emerald-300 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold">{activeRide.bookingCode}</span>
                      <StatusLabel status={activeRide.bookingStatus} />
                    </div>
                    <div className="text-sm font-semibold">
                      {activeRide.pickup.address} → {activeRide.destination.address}
                    </div>
                    {activeRide.bookingStatus === 'arrived' && (
                      <input
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value)}
                        maxLength={4}
                        placeholder={`OTP (${activeRide.rideOtp})`}
                        className="w-full h-10 px-3 rounded-xl border border-amber-300 font-mono text-center"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const r = updateBookingStatus(
                          activeRide.id,
                          nextStep.nextStatus,
                          activeRide.bookingStatus === 'arrived' ? otpInput : undefined
                        );
                        if (!r.ok) pushToast({ type: 'error', title: 'Error', description: r.error });
                      }}
                      className="w-full h-11 rounded-xl bg-brand-900 text-white text-xs font-semibold"
                    >
                      {nextStep.label}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="text-xs font-bold uppercase text-slate-500">
                      Open Ride Requests ({openRequests.length})
                    </div>
                    {openRequests.map((req) => (
                      <div key={req.id} className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2">
                        <div className="flex justify-between text-xs font-mono">
                          <span className="font-bold">{req.bookingCode}</span>
                          <span className="font-bold text-emerald-700">₹{req.fare.captainNetEarnings}</span>
                        </div>
                        <div className="text-sm font-semibold">
                          {req.pickup.address} → {req.destination.address}
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => acceptRideAsCaptain(req.id, currentCaptain.id)}
                            className="flex-1 h-10 rounded-xl bg-brand-900 text-white text-xs font-semibold"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => rejectRideAsCaptain(req.id)}
                            className="px-4 h-10 rounded-xl border border-slate-200 text-xs font-semibold"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'rides' && (
              <div className="space-y-3">
                {bookings
                  .filter((b) => b.captainId === currentCaptain.id)
                  .map((b) => (
                    <div key={b.id} className="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-1">
                      <div className="flex justify-between">
                        <span className="font-mono text-xs font-bold">{b.bookingCode}</span>
                        <StatusLabel status={b.bookingStatus} />
                      </div>
                      <div className="text-xs font-semibold">{b.pickup.address} → {b.destination.address}</div>
                    </div>
                  ))}
              </div>
            )}

            {tab === 'earnings' && (
              <div className="space-y-3">
                <div className="bg-brand-900 text-white p-5 rounded-2xl">
                  <div className="text-xs text-slate-300">Weekly Net Earnings</div>
                  <div className="text-3xl font-extrabold font-mono mt-1">₹9,526</div>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const res = requestCaptainPayout(currentCaptain.id, Number(payoutAmt));
                    if (!res.ok && res.error) {
                      pushToast({ type: 'error', title: 'Payout error', description: res.error });
                    }
                  }}
                  className="bg-white p-3.5 rounded-2xl border border-slate-200 flex gap-2"
                >
                  <input
                    type="number"
                    min={500}
                    value={payoutAmt}
                    onChange={(e) => setPayoutAmt(e.target.value)}
                    className="flex-1 h-10 px-3 rounded-xl border border-slate-300 text-xs font-mono"
                    placeholder="Amount"
                  />
                  <button
                    type="submit"
                    className="px-3.5 h-10 rounded-xl bg-amber-500 text-white text-xs font-semibold"
                  >
                    Request Payout
                  </button>
                </form>
                {payouts
                  .filter((p) => p.captainId === currentCaptain.id)
                  .map((p) => (
                    <div key={p.id} className="bg-white p-3.5 rounded-2xl border border-slate-200 flex justify-between text-xs">
                      <span>{p.periodLabel}</span>
                      <span className="font-mono font-bold">₹{p.netPayable} ({p.status})</span>
                    </div>
                  ))}
              </div>
            )}

            {tab === 'docs' && (
              <div className="space-y-3">
                {currentCaptain.documents.map((d) => (
                  <div key={d.id} className="bg-white p-3.5 rounded-2xl border border-slate-200 flex justify-between items-center text-xs">
                    <div>
                      <div className="font-bold text-slate-900">{d.type}</div>
                      <div className="font-mono text-slate-500">{d.documentNumber}</div>
                    </div>
                    <span className="font-semibold text-brand-700">{d.status}</span>
                  </div>
                ))}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const res = uploadCaptainDocument(
                      currentCaptain.id,
                      docType,
                      docNum,
                      `${docType.toLowerCase().replace(/\s+/g, '_')}.pdf`,
                      '2031-12-31'
                    );
                    if (res.ok) setDocNum('');
                  }}
                  className="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-2 text-xs"
                >
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" /> Re-upload Document
                  </div>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value as CaptainDocument['type'])}
                    className="w-full h-9 px-2.5 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="Driving Licence">Driving Licence</option>
                    <option value="Vehicle Registration (RC)">Vehicle Registration (RC)</option>
                    <option value="Insurance">Insurance</option>
                    <option value="ID Proof">ID Proof</option>
                  </select>
                  <input
                    required
                    value={docNum}
                    onChange={(e) => setDocNum(e.target.value)}
                    placeholder="Document number"
                    className="w-full h-9 px-2.5 rounded-xl border border-slate-300 font-mono"
                  />
                  <button
                    type="submit"
                    className="w-full h-9 rounded-xl bg-brand-900 text-white font-semibold"
                  >
                    Upload (Simulated)
                  </button>
                </form>
              </div>
            )}

            {tab === 'profile' && (
              <div className="space-y-3">
                <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2 text-sm">
                  <div className="font-bold text-slate-900">{currentCaptain.name}</div>
                  <div className="text-xs text-slate-500">{currentCaptain.vehicleModel} · {currentCaptain.vehicleNumber}</div>
                  <div className="text-xs text-slate-500">Bank: {currentCaptain.bankAccount.bankName}</div>
                  <div className="pt-2 flex items-center gap-1.5 text-xs text-emerald-700 font-semibold">
                    <CheckCircle2 className="w-4 h-4" /> Status: {currentCaptain.verificationStatus}
                  </div>
                  <div className="pt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => loginDemoRole('captain')}
                      className="flex-1 h-9 rounded-xl bg-amber-500 text-white text-xs font-semibold"
                    >
                      Demo Login
                    </button>
                    <Link
                      to="/captain/register"
                      className="flex-1 h-9 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold flex items-center justify-center"
                    >
                      New Registration
                    </Link>
                  </div>
                  {session?.role === 'captain' && (
                    <button
                      type="button"
                      onClick={() => logout()}
                      className="w-full h-9 rounded-xl border border-rose-200 text-rose-600 text-xs font-semibold"
                    >
                      Sign Out Session
                    </button>
                  )}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const res = createSupportTicket({
                      userRole: 'captain',
                      subject: supportSubj,
                      category: 'Payout',
                      priority: 'Medium',
                      message: supportBody,
                    });
                    if (res.ok) {
                      setSupportSubj('');
                      setSupportBody('');
                    }
                  }}
                  className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2 text-xs"
                >
                  <div className="font-bold text-slate-900">Captain Support ({myTickets.length})</div>
                  <input
                    required
                    value={supportSubj}
                    onChange={(e) => setSupportSubj(e.target.value)}
                    placeholder="Ticket subject"
                    className="w-full h-9 px-2.5 rounded-xl border border-slate-300"
                  />
                  <textarea
                    required
                    rows={2}
                    value={supportBody}
                    onChange={(e) => setSupportBody(e.target.value)}
                    placeholder="Describe your query..."
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                  <button
                    type="submit"
                    className="w-full h-9 rounded-xl bg-brand-900 text-white font-semibold"
                  >
                    Send Support Ticket
                  </button>
                </form>
              </div>
            )}
          </div>

          <div className="h-16 bg-white border-t border-slate-200 grid grid-cols-5 shrink-0">
            {[
              { id: 'home', label: 'Home', icon: Home },
              { id: 'rides', label: 'Rides', icon: Navigation },
              { id: 'earnings', label: 'Earnings', icon: Wallet },
              { id: 'docs', label: 'Docs', icon: FileCheck },
              { id: 'profile', label: 'Profile', icon: ShieldCheck },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as 'home' | 'rides' | 'earnings' | 'docs' | 'profile')}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
                  tab === item.id ? 'text-brand-800 font-semibold' : 'text-slate-500'
                }`}
              >
                <item.icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
