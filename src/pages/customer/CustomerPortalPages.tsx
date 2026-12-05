import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Bell,
  Car,
  CheckCircle2,
  Download,
  FileText,
  Heart,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  MapPin,
  MessageSquare,
  Navigation,
  Pencil,
  Phone,
  Plus,
  Send,
  Star,
  Trash2,
  User,
  Wallet,
} from 'lucide-react';
import { CustomerLayout } from '../../components/layout/CustomerLayout';
import {
  EmptyState,
  GenericStatusBadge,
  Modal,
  StatusLabel,
} from '../../components/ui/Primitives';
import { useTatito } from '../../store/TatitoContext';
import {
  canCancelBooking,
  canReviewBooking,
  getNextCaptainAction,
} from '../../services/bookingStateMachine';
import { Booking, PaymentMethod } from '../../types/tatito';

const DashboardNavStrip: React.FC<{ active: string }> = ({ active }) => {
  const links = [
    { key: 'overview', label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
    { key: 'bookings', label: 'My Bookings', to: '/bookings', icon: FileText },
    { key: 'wallet', label: 'Wallet', to: '/wallet', icon: Wallet },
    { key: 'notifications', label: 'Notifications', to: '/notifications', icon: Bell },
    { key: 'profile', label: 'Profile', to: '/profile', icon: User },
    { key: 'support', label: 'Support', to: '/support', icon: HelpCircle },
  ];
  return (
    <div className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex overflow-x-auto gap-1 py-2">
        {links.map((l) => (
          <Link
            key={l.key}
            to={l.to}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
              active === l.key
                ? 'bg-brand-900 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <l.icon className="w-4 h-4" />
            <span>{l.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export const CustomerDashboardPage: React.FC = () => {
  const { currentCustomer, bookings, vehicles, transactions, notifications } = useTatito();
  const myBookings = bookings.filter((b) => b.customerId === currentCustomer.id);

  const upcomingCount = myBookings.filter((b) =>
    ['confirmed', 'captain_assigned'].includes(b.bookingStatus)
  ).length;
  const activeBooking = myBookings.find((b) =>
    ['captain_arriving', 'arrived', 'in_progress', 'captain_assigned', 'confirmed'].includes(
      b.bookingStatus
    )
  );
  const completedCount = myBookings.filter((b) => b.bookingStatus === 'completed').length;
  const cancelledCount = myBookings.filter((b) => b.bookingStatus === 'cancelled').length;
  const recentTxns = transactions
    .filter((t) => t.customerId === currentCustomer.id)
    .slice(0, 4);
  const unreadNotifs = notifications.filter((n) => n.role === 'customer' && !n.isRead).length;

  return (
    <CustomerLayout>
      <DashboardNavStrip active="overview" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold font-display text-slate-900">
              Welcome back, {currentCustomer.name}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {currentCustomer.city} · {unreadNotifs} unread alert(s)
            </p>
          </div>
          <Link
            to="/search"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold whitespace-nowrap"
          >
            Book a New Ride
          </Link>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: 'Total Rides', value: myBookings.length, to: '/bookings' },
            { label: 'Upcoming Rides', value: upcomingCount, to: '/bookings' },
            { label: 'Completed Rides', value: completedCount, to: '/bookings' },
            { label: 'Cancelled Rides', value: cancelledCount, to: '/bookings' },
            {
              label: 'Wallet Balance',
              value: `₹${currentCustomer.walletBalance.toLocaleString('en-IN')}`,
              to: '/wallet',
            },
          ].map((stat) => (
            <Link
              key={stat.label}
              to={stat.to}
              className="bg-white border border-slate-200 hover:border-brand-600 rounded-xl p-4 transition-colors"
            >
              <div className="text-xs font-medium text-slate-500">{stat.label}</div>
              <div className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums mt-1">
                {stat.value}
              </div>
            </Link>
          ))}
        </div>

        {/* Upcoming / Active Booking Card + Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 font-display">
                Active / Next Scheduled Ride
              </h2>
              <Link to="/bookings" className="text-xs font-semibold text-brand-700 hover:underline">
                View All Bookings
              </Link>
            </div>
            {activeBooking ? (
              <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/70 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-slate-900">
                    {activeBooking.bookingCode}
                  </span>
                  <StatusLabel status={activeBooking.bookingStatus} />
                </div>
                <div className="text-sm text-slate-700 space-y-1">
                  <div className="font-semibold">
                    {activeBooking.pickup.address} → {activeBooking.destination.address}
                  </div>
                  <div className="text-xs text-slate-500 font-mono">
                    {activeBooking.pickupDate} at {activeBooking.pickupTime} ·{' '}
                    {vehicles.find((v) => v.id === activeBooking.vehicleId)?.name} · OTP:{' '}
                    <span className="font-bold text-brand-800">{activeBooking.rideOtp}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2.5 pt-2">
                  <Link
                    to={`/track/${activeBooking.id}`}
                    className="px-4 py-2 rounded-lg bg-brand-900 text-white text-xs font-semibold"
                  >
                    Open Tracking Simulation
                  </Link>
                  <Link
                    to="/bookings"
                    className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold"
                  >
                    Manage Booking
                  </Link>
                </div>
              </div>
            ) : (
              <EmptyState
                icon={<Car className="w-6 h-6" />}
                title="No active or upcoming trips"
                description="Plan your next local commute, airport transfer, or outstation journey."
                action={
                  <Link
                    to="/"
                    className="px-4 py-2 rounded-lg bg-brand-900 text-white text-xs font-semibold"
                  >
                    Search Rides
                  </Link>
                }
              />
            )}
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 font-display">
                Recent Wallet Activity
              </h2>
              <Link to="/wallet" className="text-xs font-semibold text-brand-700 hover:underline">
                Open Wallet
              </Link>
            </div>
            {recentTxns.length === 0 ? (
              <p className="text-sm text-slate-500">No wallet transactions recorded yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentTxns.map((t) => (
                  <div key={t.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-medium text-slate-900">{t.title}</div>
                      <div className="text-xs text-slate-500 font-mono">
                        {new Date(t.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div
                      className={`text-sm font-bold font-mono tabular-nums ${
                        t.type === 'debit' ? 'text-rose-600' : 'text-emerald-700'
                      }`}
                    >
                      {t.type === 'debit' ? '-' : '+'}₹{t.amount}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

export const MyBookingsPage: React.FC = () => {
  const {
    currentCustomer,
    bookings,
    vehicles,
    captains,
    reviews,
    setSearchCriteria,
    cancelBooking,
    retryFailedPayment,
    submitRideReview,
    pushToast,
  } = useTatito();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'all' | 'upcoming' | 'ongoing' | 'completed' | 'cancelled'>('all');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState('Change in travel schedule');
  const [reviewTarget, setReviewTarget] = useState<Booking | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const myBookings = bookings.filter((b) => b.customerId === currentCustomer.id);

  const filtered = myBookings.filter((b) => {
    if (tab === 'upcoming') return ['confirmed', 'captain_assigned', 'pending_payment', 'payment_failed'].includes(b.bookingStatus);
    if (tab === 'ongoing') return ['captain_arriving', 'arrived', 'in_progress'].includes(b.bookingStatus);
    if (tab === 'completed') return b.bookingStatus === 'completed';
    if (tab === 'cancelled') return b.bookingStatus === 'cancelled';
    return true;
  });

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    const res = cancelBooking(cancelTarget.id, cancelReason);
    if (!res.ok) {
      pushToast({ type: 'error', title: 'Cancellation blocked', description: res.error });
    }
    setCancelTarget(null);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget) return;
    const res = submitRideReview({ bookingId: reviewTarget.id, rating, comment });
    if (!res.ok) {
      pushToast({ type: 'error', title: 'Review not allowed', description: res.error });
    } else {
      setReviewTarget(null);
      setComment('');
    }
  };

  return (
    <CustomerLayout>
      <DashboardNavStrip active="bookings" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold font-display text-slate-900">My Bookings</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Track active trips, download itemized invoices, or rate completed rides.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 bg-white border border-slate-200 rounded-xl p-1">
            {(['all', 'upcoming', 'ongoing', 'completed', 'cancelled'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                  tab === t ? 'bg-brand-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<FileText className="w-6 h-6" />}
            title="No bookings found in this category"
            description="Switch tabs above or book a new local, outstation, airport, or rental ride."
            action={
              <Link
                to="/"
                className="px-4 py-2 rounded-lg bg-brand-900 text-white text-xs font-semibold"
              >
                Book a Ride
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((b) => {
              const veh = vehicles.find((v) => v.id === b.vehicleId);
              const cap = captains.find((c) => c.id === b.captainId);
              const hasReview = reviews.some((r) => r.bookingId === b.id);
              const cancelCheck = canCancelBooking(b);
              const reviewCheck = canReviewBooking(b, hasReview);

              return (
                <div
                  key={b.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-bold text-slate-900">
                        {b.bookingCode}
                      </span>
                      <span className="text-xs uppercase font-semibold text-brand-700">
                        {b.serviceType}
                      </span>
                      <span className="text-xs text-slate-500 font-mono">
                        {b.pickupDate} · {b.pickupTime}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <GenericStatusBadge
                        label={`${b.paymentMethod} · ${b.paymentStatus}`}
                        tone={
                          b.paymentStatus === 'Successful'
                            ? 'green'
                            : b.paymentStatus === 'Failed'
                            ? 'red'
                            : 'slate'
                        }
                      />
                      <StatusLabel status={b.bookingStatus} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    <div className="md:col-span-6 space-y-1 text-sm">
                      <div className="font-semibold text-slate-900">
                        {b.pickup.address} → {b.destination.address}
                      </div>
                      <div className="text-xs text-slate-500">
                        Vehicle: {veh?.name || 'Fleet Vehicle'} · Captain:{' '}
                        {cap ? `${cap.name} (${cap.vehicleNumber})` : 'Assigning captain'}
                      </div>
                    </div>
                    <div className="md:col-span-2 md:text-right">
                      <div className="text-xs text-slate-500">Total Fare</div>
                      <div className="text-lg font-extrabold text-slate-900 font-mono tabular-nums">
                        ₹{b.fare.total.toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div className="md:col-span-4 flex flex-wrap md:justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedBooking(b)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
                      >
                        View Details
                      </button>
                      {['confirmed', 'captain_assigned', 'captain_arriving', 'arrived', 'in_progress'].includes(
                        b.bookingStatus
                      ) && (
                        <Link
                          to={`/track/${b.id}`}
                          className="px-3 py-1.5 rounded-lg bg-brand-900 text-white text-xs font-semibold"
                        >
                          Track Ride
                        </Link>
                      )}
                      {b.bookingStatus === 'payment_failed' && (
                        <button
                          type="button"
                          onClick={() => retryFailedPayment(b.id, 'UPI')}
                          className="px-3 py-1.5 rounded-lg bg-amber-500 text-white text-xs font-semibold"
                        >
                          Retry Payment
                        </button>
                      )}
                      {cancelCheck.allowed && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(b)}
                          className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold"
                        >
                          Cancel
                        </button>
                      )}
                      {reviewCheck.allowed && (
                        <button
                          type="button"
                          onClick={() => setReviewTarget(b)}
                          className="px-3 py-1.5 rounded-lg bg-amber-500 text-white text-xs font-semibold"
                        >
                          Rate Ride
                        </button>
                      )}
                      {b.bookingStatus === 'completed' && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchCriteria((p) => ({
                              ...p,
                              serviceType: b.serviceType,
                              pickup: b.pickup.address,
                              destination: b.destination.address,
                            }));
                            navigate('/search');
                          }}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-brand-700"
                        >
                          Book Again
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Booking Details & Invoice Modal */}
        <Modal
          open={Boolean(selectedBooking)}
          onClose={() => setSelectedBooking(null)}
          title={`Booking ${selectedBooking?.bookingCode || ''}`}
          subtitle="Complete itinerary, OTP, and itemized fare invoice"
        >
          {selectedBooking && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <div className="text-xs text-slate-500">Pickup</div>
                  <div className="font-semibold text-slate-900">{selectedBooking.pickup.address}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Destination</div>
                  <div className="font-semibold text-slate-900">
                    {selectedBooking.destination.address}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Schedule</div>
                  <div className="font-mono">
                    {selectedBooking.pickupDate} {selectedBooking.pickupTime}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Ride Start OTP</div>
                  <div className="font-mono font-bold text-brand-800">{selectedBooking.rideOtp}</div>
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-200 pt-3">
                <div className="flex justify-between text-slate-600">
                  <span>Base Fare</span>
                  <span className="font-mono">₹{selectedBooking.fare.baseFare}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Distance Charge ({selectedBooking.distanceKm} km)</span>
                  <span className="font-mono">₹{selectedBooking.fare.distanceCharge}</span>
                </div>
                {selectedBooking.fare.additionalCharges > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Airport / Night Charge</span>
                    <span className="font-mono">₹{selectedBooking.fare.additionalCharges}</span>
                  </div>
                )}
                {selectedBooking.fare.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Promo Discount ({selectedBooking.couponCode})</span>
                    <span className="font-mono">-₹{selectedBooking.fare.discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Taxes</span>
                  <span className="font-mono">₹{selectedBooking.fare.tax}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
                  <span>Total Paid ({selectedBooking.paymentMethod})</span>
                  <span className="font-mono">₹{selectedBooking.fare.total}</span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() =>
                    pushToast({
                      type: 'success',
                      title: `Invoice ${selectedBooking.bookingCode}.pdf prepared`,
                      description: 'Simulated invoice download triggered locally.',
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold"
                >
                  <Download className="w-4 h-4" /> Download Invoice
                </button>
                <Link
                  to="/support"
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
                >
                  Contact Support
                </Link>
              </div>
            </div>
          )}
        </Modal>

        {/* Cancel Dialog */}
        <Modal
          open={Boolean(cancelTarget)}
          onClose={() => setCancelTarget(null)}
          title={`Cancel Booking ${cancelTarget?.bookingCode || ''}?`}
          subtitle="Online pre-payments are refunded to your Tatito Wallet immediately."
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Reason for Cancellation
              </label>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              >
                <option>Change in travel schedule</option>
                <option>Booked wrong pickup / destination</option>
                <option>Flight delayed or rescheduled</option>
                <option>Found alternate transport</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </Modal>

        {/* Review Modal */}
        <Modal
          open={Boolean(reviewTarget)}
          onClose={() => setReviewTarget(null)}
          title={`Rate Completed Ride ${reviewTarget?.bookingCode || ''}`}
          maxWidth="max-w-md"
        >
          <form onSubmit={handleReviewSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-2">Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    className={`px-3 py-2 rounded-lg border text-sm font-bold inline-flex items-center gap-1 ${
                      rating >= n
                        ? 'bg-amber-50 border-amber-300 text-amber-700'
                        : 'bg-white border-slate-200 text-slate-400'
                    }`}
                  >
                    <Star className="w-4 h-4 fill-current" />
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Written Feedback
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share feedback on punctuality, vehicle cleanliness, and driving..."
                className="w-full p-3 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-brand-900 text-white text-sm font-semibold"
            >
              Submit Rating
            </button>
          </form>
        </Modal>
      </div>
    </CustomerLayout>
  );
};

export const TrackingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const {
    bookings,
    captains,
    vehicles,
    currentCustomer,
    updateBookingStatus,
    updateBookingDetails,
    updateCustomerProfile,
    pushToast,
  } = useTatito();

  const booking = bookings.find((b) => b.id === id) || bookings[0];
  const captain = captains.find((c) => c.id === booking.captainId) || captains[0];
  const vehicle = vehicles.find((v) => v.id === booking.vehicleId) || vehicles[0];

  const [pickupNote, setPickupNote] = useState(booking.pickupInstructions || '');
  const [showTipOptions, setShowTipOptions] = useState(false);
  const [selectedTip, setSelectedTip] = useState<number>(0);
  const [editingField, setEditingField] = useState<'pickup' | 'drop' | null>(null);
  const [locationDraft, setLocationDraft] = useState('');
  const [showPaymentSwitch, setShowPaymentSwitch] = useState(false);

  const nextAction = getNextCaptainAction(booking.bookingStatus);
  const etaMinutes =
    booking.bookingStatus === 'completed'
      ? 0
      : booking.bookingStatus === 'in_progress'
      ? Math.max(1, booking.estimatedDurationMin)
      : booking.bookingStatus === 'arrived'
      ? 0
      : 1;

  const isPickupFav = currentCustomer.savedAddresses.some(
    (a) => a.address.toLowerCase() === booking.pickup.address.toLowerCase()
  );
  const isDropFav = currentCustomer.savedAddresses.some(
    (a) => a.address.toLowerCase() === booking.destination.address.toLowerCase()
  );

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    updateBookingDetails(booking.id, { pickupInstructions: pickupNote.trim() });
    pushToast({
      type: 'success',
      title: 'Pickup note shared with Captain',
      description: pickupNote.trim() || 'Cleared pickup instructions.',
    });
  };

  const handleToggleFavorite = (label: string, address: string, city: string) => {
    const exists = currentCustomer.savedAddresses.some(
      (a) => a.address.toLowerCase() === address.toLowerCase()
    );
    if (exists) {
      updateCustomerProfile(currentCustomer.id, {
        savedAddresses: currentCustomer.savedAddresses.filter(
          (a) => a.address.toLowerCase() !== address.toLowerCase()
        ),
      });
      pushToast({ type: 'info', title: 'Removed from Favorites' });
    } else {
      updateCustomerProfile(currentCustomer.id, {
        savedAddresses: [
          ...currentCustomer.savedAddresses,
          { id: `addr_${Date.now()}`, label, address, city },
        ],
      });
      pushToast({ type: 'success', title: 'Added to Favorites' });
    }
  };

  const handleSaveLocation = (type: 'pickup' | 'drop') => {
    const clean = locationDraft.trim();
    if (!clean) return;
    if (type === 'pickup') {
      updateBookingDetails(booking.id, {
        pickup: { ...booking.pickup, address: clean },
      });
    } else {
      updateBookingDetails(booking.id, {
        destination: { ...booking.destination, address: clean },
      });
    }
    setEditingField(null);
    pushToast({
      type: 'success',
      title: `${type === 'pickup' ? 'Pickup' : 'Drop'} location updated`,
    });
  };

  const handleSwitchPayment = (method: PaymentMethod) => {
    updateBookingDetails(booking.id, {
      paymentMethod: method,
      paymentStatus: method === 'Cash' ? 'Pending' : 'Successful',
    });
    setShowPaymentSwitch(false);
    pushToast({ type: 'success', title: `Payment method changed to ${method}` });
  };

  const handleAdvanceSimulation = () => {
    if (!nextAction) return;
    const res = updateBookingStatus(
      booking.id,
      nextAction.nextStatus,
      nextAction.nextStatus === 'in_progress' ? booking.rideOtp : undefined
    );
    if (!res.ok) {
      pushToast({ type: 'error', title: 'Transition Error', description: res.error });
    }
  };

  const originalHigherFare = Math.round(booking.fare.total * 1.12);
  const totalWithTip = booking.fare.total + selectedTip;

  return (
    <CustomerLayout hideFooter>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-4">
        {/* Top Ride Status & Simulation Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <StatusLabel status={booking.bookingStatus} />
            <span className="text-xs font-mono text-[#D0D1D3]">
              {booking.bookingCode}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                pushToast({
                  type: 'info',
                  title: `Calling ${captain.name}`,
                  description: `${captain.phone} (Demo simulation)`,
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#4EB3F8]/35 bg-[#05294F]/60 hover:bg-[#036AB2]/60 text-xs font-semibold text-[#FDFDFD] cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5 text-[#FDF0B1]" />
              Call Captain
            </button>
            {nextAction && (
              <button
                type="button"
                onClick={handleAdvanceSimulation}
                className="px-3 py-1.5 rounded-xl bg-[#FDF0B1] hover:bg-[#fde68a] text-[#0B0B0B] text-xs font-bold cursor-pointer"
              >
                {nextAction.label}
              </button>
            )}
          </div>
        </div>

        {/* Card 1: PIN, Arriving ETA, Captain Details, Pickup Notes & Tip */}
        <div className="tatito-bento-card rounded-2xl border border-[#4EB3F8]/35 shadow-[0_18px_45px_-15px_rgba(4,28,54,0.75)] p-4 sm:p-5 space-y-4">
          {/* PIN & Arriving In Bar */}
          <div className="grid grid-cols-2 items-center bg-[#0B0B0B]/35 border border-[#4EB3F8]/25 rounded-xl py-2.5 px-3">
            <div className="flex items-center justify-center gap-2.5 pr-2 border-r border-[#4EB3F8]/20">
              <span className="text-xs sm:text-sm font-medium text-[#D0D1D3]">PIN</span>
              <span className="font-mono text-base sm:text-lg font-extrabold tracking-[0.2em] text-[#FDFDFD]">
                {booking.rideOtp.split('').join(' ')}
              </span>
            </div>
            <div className="flex items-center justify-center gap-2 pl-2">
              <span className="text-xs sm:text-sm font-medium text-[#D0D1D3]">
                {booking.bookingStatus === 'completed' ? 'Status' : 'Arriving in'}
              </span>
              <span className="inline-flex items-center px-3 py-0.5 rounded-lg bg-[#16A34A] text-[#FFFFFF] text-xs sm:text-sm font-bold tabular-nums">
                {booking.bookingStatus === 'completed' ? 'Done' : `${etaMinutes} min`}
              </span>
            </div>
          </div>

          {/* Captain Row */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-full bg-[#036AB2] border-2 border-[#4EB3F8]/55 text-[#FDFDFD] text-base font-bold flex items-center justify-center shrink-0">
                {captain.avatarInitials}
              </div>
              <div className="min-w-0">
                <div className="text-[16px] sm:text-[17px] font-bold text-[#FDFDFD] truncate">
                  {captain.name}
                </div>
                <div className="inline-flex items-center gap-1 text-sm font-semibold text-[#FDFDFD] mt-0.5">
                  <span>{captain.rating.toFixed(1)}</span>
                  <Star className="w-4 h-4 text-[#FACC15] fill-[#FACC15]" />
                </div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="inline-block px-2.5 py-1 rounded-md border border-[#4EB3F8]/35 bg-[#0B0B0B]/35 font-mono text-xs sm:text-[13px] font-semibold text-[#FDFDFD]">
                {captain.vehicleNumber}
              </div>
              <div className="text-xs sm:text-sm text-[#D0D1D3] mt-1">
                {vehicle.name}
              </div>
            </div>
          </div>

          {/* Share Pickup Notes Input */}
          <form
            onSubmit={handleSaveNote}
            className="flex items-center gap-2.5 h-11 px-3.5 rounded-xl bg-[#0B0B0B]/35 border border-[#4EB3F8]/30 focus-within:border-[#FDF0B1] transition-colors"
          >
            <MessageSquare className="w-4 h-4 text-[#D0D1D3] shrink-0" />
            <input
              type="text"
              value={pickupNote}
              onChange={(e) => setPickupNote(e.target.value)}
              placeholder="Share pickup notes with Captain"
              aria-label="Share pickup notes with Captain"
              className="w-full border-0 bg-transparent p-0 text-sm text-[#FDFDFD] placeholder:text-[#D0D1D3]/55 focus:outline-none"
            />
            {pickupNote.trim() && (
              <button
                type="submit"
                className="text-xs font-semibold text-[#FDF0B1] hover:underline shrink-0 cursor-pointer"
              >
                Send
              </button>
            )}
          </form>

          {/* Enjoying Ride / Add Tip Row */}
          <div className="pt-2 border-t border-[#4EB3F8]/20 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-sm">
              <div className="flex items-center gap-2.5">
                <span className="text-[#D0D1D3]">Enjoying ride?</span>
                <button
                  type="button"
                  onClick={() => setShowTipOptions((v) => !v)}
                  className="font-semibold text-[#4EB3F8] hover:text-[#FDF0B1] transition-colors cursor-pointer"
                >
                  {selectedTip > 0 ? `Tip added: ₹${selectedTip}` : 'Add tip to captain'}
                </button>
              </div>
            </div>

            {showTipOptions && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {[10, 20, 30, 50].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      setSelectedTip(amt);
                      setShowTipOptions(false);
                      pushToast({
                        type: 'success',
                        title: `₹${amt} tip added for ${captain.name}`,
                      });
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      selectedTip === amt
                        ? 'bg-[#FDF0B1] text-[#0B0B0B] border-[#FDF0B1]'
                        : 'bg-[#05294F]/60 text-[#FDFDFD] border-[#4EB3F8]/35 hover:border-[#4EB3F8]'
                    }`}
                  >
                    + ₹{amt}
                  </button>
                ))}
                {selectedTip > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTip(0);
                      setShowTipOptions(false);
                    }}
                    className="px-2.5 py-1.5 text-xs text-[#D0D1D3] hover:text-[#FDFDFD] cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Card 2: Pickup Details */}
        <div className="tatito-bento-card rounded-2xl border border-[#4EB3F8]/35 shadow-[0_14px_34px_-15px_rgba(4,28,54,0.7)] p-4 sm:p-5 space-y-3">
          <div className="text-sm font-bold text-[#FDFDFD]">Pickup details</div>
          {editingField === 'pickup' ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={locationDraft}
                onChange={(e) => setLocationDraft(e.target.value)}
                className="flex-1 h-10 px-3 rounded-xl border border-[#4EB3F8]/35 text-sm"
                placeholder="Enter pickup address"
              />
              <button
                type="button"
                onClick={() => handleSaveLocation('pickup')}
                className="px-3.5 h-10 rounded-xl bg-[#FDF0B1] text-[#0B0B0B] text-xs font-bold cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditingField(null)}
                className="px-3 h-10 rounded-xl border border-[#4EB3F8]/30 text-xs text-[#D0D1D3] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <p className="text-sm sm:text-[15px] text-[#D0D1D3] leading-relaxed">
              {booking.pickup.address}
            </p>
          )}
          <div className="grid grid-cols-2 pt-1 text-xs sm:text-sm font-semibold">
            <button
              type="button"
              onClick={() => {
                setEditingField('pickup');
                setLocationDraft(booking.pickup.address);
              }}
              className="inline-flex items-center gap-1.5 text-[#4EB3F8] hover:text-[#FDF0B1] transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit location</span>
            </button>
            <button
              type="button"
              onClick={() =>
                handleToggleFavorite('Pickup Spot', booking.pickup.address, booking.pickup.city)
              }
              className="inline-flex items-center gap-1.5 text-[#4EB3F8] hover:text-[#FDF0B1] transition-colors cursor-pointer"
            >
              <Heart className={`w-3.5 h-3.5 ${isPickupFav ? 'fill-current text-[#FDF0B1]' : ''}`} />
              <span>{isPickupFav ? 'Saved Favorite' : 'Add as Favorite'}</span>
            </button>
          </div>
        </div>

        {/* Card 3: Drop Details */}
        <div className="tatito-bento-card rounded-2xl border border-[#4EB3F8]/35 shadow-[0_14px_34px_-15px_rgba(4,28,54,0.7)] p-4 sm:p-5 space-y-3">
          <div className="text-sm font-bold text-[#FDFDFD]">Drop details</div>
          {editingField === 'drop' ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={locationDraft}
                onChange={(e) => setLocationDraft(e.target.value)}
                className="flex-1 h-10 px-3 rounded-xl border border-[#4EB3F8]/35 text-sm"
                placeholder="Enter drop address"
              />
              <button
                type="button"
                onClick={() => handleSaveLocation('drop')}
                className="px-3.5 h-10 rounded-xl bg-[#FDF0B1] text-[#0B0B0B] text-xs font-bold cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditingField(null)}
                className="px-3 h-10 rounded-xl border border-[#4EB3F8]/30 text-xs text-[#D0D1D3] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <p className="text-sm sm:text-[15px] text-[#D0D1D3] leading-relaxed">
              {booking.destination.address}
            </p>
          )}
          <div className="grid grid-cols-2 pt-1 text-xs sm:text-sm font-semibold">
            <button
              type="button"
              onClick={() => {
                setEditingField('drop');
                setLocationDraft(booking.destination.address);
              }}
              className="inline-flex items-center gap-1.5 text-[#4EB3F8] hover:text-[#FDF0B1] transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit location</span>
            </button>
            <button
              type="button"
              onClick={() =>
                handleToggleFavorite('Drop Spot', booking.destination.address, booking.destination.city)
              }
              className="inline-flex items-center gap-1.5 text-[#4EB3F8] hover:text-[#FDF0B1] transition-colors cursor-pointer"
            >
              <Heart className={`w-3.5 h-3.5 ${isDropFav ? 'fill-current text-[#FDF0B1]' : ''}`} />
              <span>{isDropFav ? 'Saved Favorite' : 'Add as Favorite'}</span>
            </button>
          </div>
        </div>

        {/* Card 4: Payment */}
        <div className="tatito-bento-card rounded-2xl border border-[#4EB3F8]/35 shadow-[0_14px_34px_-15px_rgba(4,28,54,0.7)] p-4 sm:p-5 space-y-3">
          <div className="text-sm font-bold text-[#FDFDFD]">Payment</div>
          <div className="flex items-center justify-between gap-3 py-1">
            <span className="text-sm sm:text-[15px] text-[#D0D1D3]">Ride Fare</span>
            <div className="flex items-center gap-2 font-mono">
              <span className="text-xs sm:text-sm text-[#D0D1D3]/60 line-through">
                ₹{originalHigherFare}
              </span>
              <span className="text-base sm:text-lg font-extrabold text-[#FDFDFD]">
                ₹{totalWithTip}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1 border-t border-[#4EB3F8]/20">
            <img
              src={
                booking.paymentMethod === 'Cash'
                  ? '/assets/aistudio/cash-payment_8e3618b8.png'
                  : '/assets/aistudio/upi-icon_9d28b8c6.png'
              }
              alt={booking.paymentMethod}
              className={`w-10 h-7 object-contain shrink-0 ${
                booking.paymentMethod === 'UPI' ? 'brightness-[1.35]' : ''
              }`}
            />
            <span className="text-sm sm:text-[15px] font-medium text-[#FDFDFD]">
              {booking.paymentMethod === 'UPI' ? 'UPI' : booking.paymentMethod}
            </span>
          </div>

          {showPaymentSwitch ? (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {(['UPI', 'Cash'] as const).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => handleSwitchPayment(method)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    booking.paymentMethod === method
                      ? 'bg-[#FDF0B1] text-[#0B0B0B] border-[#FDF0B1]'
                      : 'bg-[#05294F]/60 text-[#FDFDFD] border-[#4EB3F8]/35 hover:border-[#4EB3F8]'
                  }`}
                >
                  {method}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowPaymentSwitch(false)}
                className="px-2.5 py-1.5 text-xs text-[#D0D1D3] hover:text-[#FDFDFD] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowPaymentSwitch(true)}
              className="text-xs sm:text-sm font-semibold text-[#4EB3F8] hover:text-[#FDF0B1] transition-colors cursor-pointer"
            >
              Change Payment method
            </button>
          )}
        </div>
      </div>
    </CustomerLayout>
  );
};

export const WalletPage: React.FC = () => {
  const { currentCustomer, transactions, addWalletFunds, pushToast } = useTatito();
  const [amount, setAmount] = useState(500);
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [filterType, setFilterType] = useState<'all' | 'credit' | 'debit' | 'refund'>('all');

  const myTxns = transactions
    .filter((t) => t.customerId === currentCustomer.id)
    .filter((t) => (filterType === 'all' ? true : t.type === filterType));

  const handleAddMoney = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addWalletFunds(amount, `${method} Simulated`);
    if (!res.ok) {
      pushToast({ type: 'error', title: 'Invalid amount', description: res.error });
    }
  };

  return (
    <CustomerLayout>
      <DashboardNavStrip active="wallet" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-brand-900 text-white rounded-xl p-6">
            <div className="text-xs uppercase tracking-wider text-slate-300">
              Available Wallet Balance
            </div>
            <div className="text-4xl font-extrabold font-mono tabular-nums mt-2">
              ₹{currentCustomer.walletBalance.toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-slate-300 mt-2">
              Usable directly during Step 6 of Tatito Ride checkout.
            </div>
          </div>

          <form
            onSubmit={handleAddMoney}
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
          >
            <h2 className="text-base font-bold text-slate-900 font-display">
              Add Money (Simulated)
            </h2>
            <div className="flex gap-2">
              {[250, 500, 1000, 2000].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setAmount(v)}
                  className={`flex-1 py-1.5 rounded-lg border text-xs font-mono font-semibold ${
                    amount === v
                      ? 'bg-brand-900 text-white border-brand-900'
                      : 'border-slate-200 text-slate-700'
                  }`}
                >
                  ₹{v}
                </button>
              ))}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Custom Amount (₹)</label>
              <input
                type="number"
                min={50}
                max={50000}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Simulated Source</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              >
                <option value="UPI">Simulated UPI</option>
                <option value="Card">Simulated Card</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold"
            >
              Credit ₹{amount} to Wallet
            </button>
          </form>
        </div>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-base font-bold text-slate-900 font-display">
              Transaction Ledger ({myTxns.length})
            </h2>
            <div className="flex gap-1.5">
              {(['all', 'credit', 'debit', 'refund'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilterType(f)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize ${
                    filterType === f
                      ? 'bg-brand-900 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {myTxns.length === 0 ? (
            <EmptyState
              icon={<Wallet className="w-6 h-6" />}
              title="No transactions found"
              description="Top up your wallet or complete a wallet ride payment to view entries here."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {myTxns.map((t) => (
                <div key={t.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{t.title}</div>
                    <div className="text-xs text-slate-500">
                      {t.description} · <span className="font-mono">{t.reference}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className={`text-sm font-bold font-mono tabular-nums ${
                        t.type === 'debit' ? 'text-rose-600' : 'text-emerald-700'
                      }`}
                    >
                      {t.type === 'debit' ? '-' : '+'}₹{t.amount}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      {new Date(t.createdAt).toLocaleDateString()}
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

export const ProfilePage: React.FC = () => {
  const { currentCustomer, updateCustomerProfile, logout } = useTatito();
  const navigate = useNavigate();
  const [name, setName] = useState(currentCustomer.name);
  const [phone, setPhone] = useState(currentCustomer.phone);
  const [city, setCity] = useState(currentCustomer.city);
  const [emergencyName, setEmergencyName] = useState(currentCustomer.emergencyContact.name);
  const [emergencyPhone, setEmergencyPhone] = useState(currentCustomer.emergencyContact.phone);
  const [acPreferred, setAcPreferred] = useState(currentCustomer.preferences.acPreferred);
  const [rideAlerts, setRideAlerts] = useState(currentCustomer.preferences.rideAlerts);
  const [newLabel, setNewLabel] = useState('');
  const [newAddr, setNewAddr] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCustomerProfile(currentCustomer.id, {
      name: name.trim(),
      phone: phone.trim(),
      city: city.trim(),
      emergencyContact: { name: emergencyName.trim(), phone: emergencyPhone.trim() },
      preferences: { ...currentCustomer.preferences, acPreferred, rideAlerts },
    });
  };

  const handleAddAddress = () => {
    if (!newLabel.trim() || !newAddr.trim()) return;
    updateCustomerProfile(currentCustomer.id, {
      savedAddresses: [
        ...currentCustomer.savedAddresses,
        { id: `addr_${Date.now()}`, label: newLabel.trim(), address: newAddr.trim(), city },
      ],
    });
    setNewLabel('');
    setNewAddr('');
  };

  const handleRemoveAddress = (id: string) => {
    updateCustomerProfile(currentCustomer.id, {
      savedAddresses: currentCustomer.savedAddresses.filter((a) => a.id !== id),
    });
  };

  return (
    <CustomerLayout>
      <DashboardNavStrip active="profile" />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-xl font-extrabold font-display text-slate-900">
              Personal Profile &amp; Preferences
            </h1>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
              <input
                value={currentCustomer.email}
                disabled
                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Home City</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Emergency Contact Name</label>
              <input
                value={emergencyName}
                onChange={(e) => setEmergencyName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Emergency Contact Phone</label>
              <input
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
              />
            </div>
          </div>

          <div className="pt-2 space-y-2 border-t border-slate-100">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={acPreferred}
                onChange={(e) => setAcPreferred(e.target.checked)}
              />
              Prefer AC vehicles by default
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={rideAlerts}
                onChange={(e) => setRideAlerts(e.target.checked)}
              />
              Enable booking &amp; arrival notifications
            </label>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-brand-900 hover:bg-brand-800 text-white text-sm font-semibold"
          >
            Save Profile Changes
          </button>
        </form>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 font-display">Saved Addresses</h2>
          <div className="space-y-2.5">
            {currentCustomer.savedAddresses.map((a) => (
              <div
                key={a.id}
                className="p-3 rounded-lg border border-slate-200 flex items-start justify-between gap-2"
              >
                <div>
                  <div className="text-xs font-bold uppercase text-brand-700">{a.label}</div>
                  <div className="text-sm text-slate-800">{a.address}</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveAddress(a.id)}
                  className="text-slate-400 hover:text-rose-600 p-1"
                  aria-label="Remove address"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-2">
            <input
              placeholder="Label (e.g. Parents House)"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-slate-300 text-sm"
            />
            <input
              placeholder="Full street address"
              value={newAddr}
              onChange={(e) => setNewAddr(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-slate-300 text-sm"
            />
            <button
              type="button"
              onClick={handleAddAddress}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" /> Add Address
            </button>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

export const NotificationsPage: React.FC = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useTatito();
  const list = notifications.filter((n) => n.role === 'customer');

  return (
    <CustomerLayout>
      <DashboardNavStrip active="notifications" />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-5">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold font-display text-slate-900">Notifications</h1>
          <button
            type="button"
            onClick={() => markAllNotificationsRead('customer')}
            className="text-xs font-semibold text-brand-700 hover:underline"
          >
            Mark all as read
          </button>
        </div>
        {list.length === 0 ? (
          <EmptyState
            icon={<Bell className="w-6 h-6" />}
            title="No notifications"
            description="Booking confirmations, offers, and refund updates appear here."
          />
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            {list.map((n) => (
              <div
                key={n.id}
                className={`p-4 flex items-start justify-between gap-4 ${
                  n.isRead ? 'bg-white' : 'bg-brand-50/40'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">{n.title}</span>
                    {!n.isRead && (
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                    )}
                  </div>
                  <p className="text-sm text-slate-600 mt-0.5">{n.message}</p>
                  <div className="text-xs text-slate-400 mt-1 font-mono">
                    {new Date(n.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {n.linkTo && (
                    <Link
                      to={n.linkTo}
                      onClick={() => markNotificationRead(n.id)}
                      className="text-xs font-semibold text-brand-700 hover:underline"
                    >
                      Open
                    </Link>
                  )}
                  {!n.isRead && (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(n.id)}
                      className="text-xs text-slate-500 hover:text-slate-900"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </CustomerLayout>
  );
};

export const SupportPage: React.FC = () => {
  const {
    currentCustomer,
    tickets,
    createSupportTicket,
    replySupportTicket,
    cms,
  } = useTatito();
  const myTickets = tickets.filter((t) => t.userId === currentCustomer.id || t.userRole === 'customer');
  const [selectedId, setSelectedId] = useState(myTickets[0]?.id || '');
  const selected = myTickets.find((t) => t.id === selectedId) || myTickets[0];

  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<'Booking' | 'Payment' | 'Driver' | 'Account'>('Booking');
  const [message, setMessage] = useState('');
  const [chatReply, setChatReply] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createSupportTicket({
      userRole: 'customer',
      subject,
      category,
      priority: 'Medium',
      message,
    });
    if (res.ok && res.data) {
      setSelectedId(res.data.id);
      setSubject('');
      setMessage('');
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !chatReply.trim()) return;
    replySupportTicket(selected.id, 'customer', currentCustomer.name, chatReply);
    setChatReply('');
  };

  return (
    <CustomerLayout>
      <DashboardNavStrip active="support" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-5">
          <form
            onSubmit={handleCreate}
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
          >
            <h1 className="text-lg font-extrabold font-display text-slate-900">
              Raise a Support Ticket
            </h1>
            <input
              required
              placeholder="Issue summary..."
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as 'Booking' | 'Payment' | 'Driver' | 'Account')}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
            >
              <option value="Booking">Booking &amp; Fare Query</option>
              <option value="Payment">Payment / Wallet Refund</option>
              <option value="Driver">Captain Experience</option>
              <option value="Account">Account &amp; Profile</option>
            </select>
            <textarea
              required
              rows={3}
              placeholder="Describe how our operations team can assist..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 text-sm"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-brand-900 text-white text-sm font-semibold"
            >
              Submit Support Ticket
            </button>
          </form>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Your Ticket History ({myTickets.length})
            </div>
            {myTickets.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedId(t.id)}
                className={`w-full text-left p-3 rounded-lg border transition-colors ${
                  selected?.id === t.id
                    ? 'border-brand-700 bg-brand-50/50'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-slate-900">{t.ticketCode}</span>
                  <GenericStatusBadge
                    label={t.status}
                    tone={t.status === 'Resolved' ? 'green' : t.status === 'Open' ? 'amber' : 'blue'}
                  />
                </div>
                <div className="text-sm font-medium text-slate-800 mt-1 truncate">{t.subject}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between min-h-[460px]">
          {selected ? (
            <>
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                  <div>
                    <div className="text-xs font-mono text-slate-500">
                      {selected.ticketCode} · {selected.category}
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 font-display">
                      {selected.subject}
                    </h2>
                  </div>
                  <GenericStatusBadge
                    label={selected.status}
                    tone={selected.status === 'Resolved' ? 'green' : 'blue'}
                  />
                </div>
                <div className="py-4 space-y-3 max-h-80 overflow-y-auto">
                  {selected.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`p-3.5 rounded-xl text-sm max-w-[85%] ${
                        m.senderRole === 'customer'
                          ? 'bg-brand-900 text-white ml-auto'
                          : 'bg-slate-100 text-slate-900'
                      }`}
                    >
                      <div className="text-[11px] opacity-75 mb-1 font-medium">
                        {m.senderName} · {new Date(m.sentAt).toLocaleTimeString()}
                      </div>
                      <div>{m.message}</div>
                    </div>
                  ))}
                </div>
              </div>
              <form onSubmit={handleSendChat} className="pt-4 border-t border-slate-200 flex gap-2">
                <input
                  value={chatReply}
                  onChange={(e) => setChatReply(e.target.value)}
                  placeholder="Write a simulated support chat reply..."
                  className="flex-1 h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
                />
                <button
                  type="submit"
                  className="px-4 h-11 rounded-lg bg-amber-500 text-white text-sm font-semibold inline-flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4" /> Send
                </button>
              </form>
            </>
          ) : (
            <EmptyState
              icon={<MessageSquare className="w-6 h-6" />}
              title="No active support thread"
              description={`Contact ${cms.supportPhone} or create a ticket on the left.`}
            />
          )}
        </div>
      </div>
    </CustomerLayout>
  );
};
