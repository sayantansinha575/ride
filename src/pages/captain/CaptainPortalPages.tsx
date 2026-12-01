import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileCheck,
  Navigation,
  Send,
  Star,
  Upload,
  Wallet,
} from 'lucide-react';
import { CaptainLayout } from '../../components/layout/PortalLayouts';
import {
  EmptyState,
  GenericStatusBadge,
  MiniBarChart,
  SimulatedRouteMap,
  StatusLabel,
} from '../../components/ui/Primitives';
import { useTatito } from '../../store/TatitoContext';
import { getNextCaptainAction } from '../../services/bookingStateMachine';
import { CaptainDocument } from '../../types/tatito';

export const CaptainLandingPage: React.FC = () => {
  const { loginDemoRole } = useTatito();
  const navigate = useNavigate();

  return (
    <CaptainLayout title="Captain Portal">
      <div className="bg-brand-950 text-white rounded-2xl p-8 sm:p-10 space-y-6">
        <div className="max-w-2xl space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Tatito Ride Fleet Partner Portal
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-display">
            Accept rides, manage documents, and track weekly earnings.
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Test the full Captain operational lifecycle with persistent mock data — from onboarding submission and document verification to active ride state transitions and payout requests.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              loginDemoRole('captain');
              navigate('/captain/dashboard');
            }}
            className="px-5 py-3 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold"
          >
            Enter Demo Captain Dashboard
          </button>
          <Link
            to="/captain/register"
            className="px-5 py-3 rounded-lg bg-white/10 hover:bg-white/15 text-white text-sm font-semibold"
          >
            Start Multi-Step Registration
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        {[
          {
            title: 'Multi-Step Onboarding',
            desc: 'Submit personal details, vehicle category, RC, insurance, and driving licence.',
            to: '/captain/register',
          },
          {
            title: 'Validated Active Ride Flow',
            desc: 'Progress rides cleanly from Accepted -> Arriving -> Arrived -> OTP Start -> Completed.',
            to: '/captain/active',
          },
          {
            title: 'Transparent Payout Ledger',
            desc: 'Track gross fares, platform commission, bonuses, and simulate payout withdrawals.',
            to: '/captain/earnings',
          },
        ].map((card) => (
          <Link
            key={card.title}
            to={card.to}
            className="bg-white border border-slate-200 hover:border-brand-700 rounded-xl p-5 transition-colors"
          >
            <h3 className="text-base font-bold text-slate-900 font-display">{card.title}</h3>
            <p className="text-sm text-slate-600 mt-1">{card.desc}</p>
          </Link>
        ))}
      </div>
    </CaptainLayout>
  );
};

export const CaptainRegisterPage: React.FC = () => {
  const { vehicles, registerCaptainOnboarding } = useTatito();
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Hyderabad');
  const [address, setAddress] = useState('');

  const [vehicleCategoryId, setVehicleCategoryId] = useState(vehicles[1]?.id || vehicles[0].id);
  const [vehicleModel, setVehicleModel] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');

  const [licenseNumber, setLicenseNumber] = useState('');
  const [rcNumber, setRcNumber] = useState('');
  const [insuranceNumber, setInsuranceNumber] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = registerCaptainOnboarding({
      name,
      email,
      phone,
      city,
      address,
      vehicleCategoryId,
      vehicleModel,
      vehicleNumber,
      licenseNumber,
      rcNumber,
      insuranceNumber,
    });
    if (!res.ok) {
      setError(res.error || 'Please check required fields.');
      return;
    }
    navigate('/captain/documents');
  };

  return (
    <CaptainLayout title="Captain Registration & Onboarding">
      <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          {[
            { s: 1, l: '1. Personal & Contact' },
            { s: 2, l: '2. Vehicle Details' },
            { s: 3, l: '3. Licence & Docs' },
          ].map((item) => (
            <button
              key={item.s}
              type="button"
              onClick={() => setStep(item.s as 1 | 2 | 3)}
              className={`text-xs sm:text-sm font-semibold px-3 py-1.5 rounded-lg ${
                step === item.s
                  ? 'bg-brand-900 text-white'
                  : step > item.s
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-500'
              }`}
            >
              {item.l}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {step === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rajeshwar Nair"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rajeshwar@tatito.demo"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number</label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98480 11223"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Operating City</label>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Residential Address</label>
                <input
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, locality, PIN code"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (!name.trim() || !email.includes('@')) {
                      setError('Enter name and email to continue.');
                      return;
                    }
                    setError('');
                    setStep(2);
                  }}
                  className="px-5 py-2.5 rounded-lg bg-brand-900 text-white text-sm font-semibold"
                >
                  Next: Vehicle Details →
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Fleet Class</label>
                <select
                  value={vehicleCategoryId}
                  onChange={(e) => setVehicleCategoryId(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.category})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Vehicle Model &amp; Color</label>
                  <input
                    required
                    value={vehicleModel}
                    onChange={(e) => setVehicleModel(e.target.value)}
                    placeholder="e.g. Honda Amaze Silver"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Registration Plate</label>
                  <input
                    required
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                    placeholder="TS 09 AB 1234"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono uppercase"
                  />
                </div>
              </div>
              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-5 py-2.5 rounded-lg bg-brand-900 text-white text-sm font-semibold"
                >
                  Next: Documents →
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Driving Licence Number</label>
                <input
                  required
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  placeholder="TS09-2020-0019283"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">RC Certificate No.</label>
                  <input
                    required
                    value={rcNumber}
                    onChange={(e) => setRcNumber(e.target.value)}
                    placeholder="TS09AB1234"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Commercial Insurance Policy</label>
                  <input
                    required
                    value={insuranceNumber}
                    onChange={(e) => setInsuranceNumber(e.target.value)}
                    placeholder="POL-9910293"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
              </div>
              {error && <div className="text-xs font-medium text-rose-600">{error}</div>}
              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold"
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold"
                >
                  Submit Mock Application
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </CaptainLayout>
  );
};

export const CaptainDashboardPage: React.FC = () => {
  const {
    currentCaptain,
    bookings,
    payouts,
    rejectedRideIds,
    toggleCaptainOnline,
    acceptRideAsCaptain,
    rejectRideAsCaptain,
    pushToast,
  } = useTatito();
  const navigate = useNavigate();

  const myBookings = bookings.filter((b) => b.captainId === currentCaptain.id);
  const completedRides = myBookings.filter((b) => b.bookingStatus === 'completed');
  const activeRide = myBookings.find((b) =>
    ['captain_assigned', 'captain_arriving', 'arrived', 'in_progress'].includes(b.bookingStatus)
  );
  const openRequests = bookings.filter(
    (b) =>
      b.bookingStatus === 'confirmed' &&
      !b.captainId &&
      !rejectedRideIds.includes(b.id)
  );

  const totalNet = completedRides.reduce((s, b) => s + b.fare.captainNetEarnings, 0);
  const pendingPayoutTotal = payouts
    .filter((p) => p.captainId === currentCaptain.id && p.status === 'Pending')
    .reduce((s, p) => s + p.netPayable, 0);

  return (
    <CaptainLayout title="Captain Dashboard">
      <div className="space-y-6">
        {currentCaptain.verificationStatus !== 'Approved' && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-sm text-amber-900">
              <strong>Verification Status: {currentCaptain.verificationStatus}.</strong> Approve this captain in the Admin Console to enable Online availability and ride acceptance.
            </div>
          </div>
        )}

        {/* Availability Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Dispatch Availability
            </div>
            <div className="text-xl font-bold font-display text-slate-900 mt-0.5">
              {currentCaptain.isOnline
                ? 'You are Online — Receiving Ride Requests'
                : 'You are Offline — Switch Online to Accept Trips'}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Preferred Services: {currentCaptain.preferences.preferredServices.join(', ')} · Max Pickup Radius: {currentCaptain.preferences.maxPickupKm} km
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (currentCaptain.verificationStatus !== 'Approved') {
                pushToast({ type: 'error', title: 'Account not approved yet' });
                return;
              }
              toggleCaptainOnline(currentCaptain.id);
            }}
            className={`px-5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap ${
              currentCaptain.isOnline
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-slate-900 hover:bg-slate-800 text-white'
            }`}
          >
            {currentCaptain.isOnline ? 'Go Offline' : 'Go Online'}
          </button>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Net Earnings', value: `₹${(totalNet + 9526).toLocaleString('en-IN')}` },
            { label: 'Pending Payouts', value: `₹${pendingPayoutTotal.toLocaleString('en-IN')}` },
            { label: 'Completed Rides', value: currentCaptain.totalRides },
            {
              label: 'Captain Rating',
              value: `${currentCaptain.rating}★ (${currentCaptain.onTimeRate}% On-Time)`,
            },
          ].map((m) => (
            <div key={m.label} className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-xs text-slate-500">{m.label}</div>
              <div className="text-xl font-extrabold font-mono tabular-nums text-slate-900 mt-1">
                {m.value}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Active Ride Preview */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 font-display">
                Current Active Ride
              </h2>
              <Link to="/captain/active" className="text-xs font-semibold text-brand-700 hover:underline">
                Open Full Workflow →
              </Link>
            </div>
            {activeRide ? (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold">{activeRide.bookingCode}</span>
                  <StatusLabel status={activeRide.bookingStatus} />
                </div>
                <div className="text-sm font-semibold text-slate-900">
                  {activeRide.pickup.address} → {activeRide.destination.address}
                </div>
                <div className="text-xs text-slate-500 font-mono">
                  Passenger: {activeRide.passengerName} · Net Payout: ₹{activeRide.fare.captainNetEarnings}
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/captain/active')}
                  className="w-full py-2 rounded-lg bg-brand-900 text-white text-xs font-semibold"
                >
                  Manage Active Trip Steps
                </button>
              </div>
            ) : (
              <EmptyState
                icon={<Navigation className="w-6 h-6" />}
                title="No active trip right now"
                description="Accept an available ride request to begin the 7-step trip workflow."
              />
            )}
          </div>

          {/* Open Ride Requests */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 font-display">
                Incoming Ride Requests ({openRequests.length})
              </h2>
              <Link to="/captain/rides" className="text-xs font-semibold text-brand-700 hover:underline">
                View All
              </Link>
            </div>
            {openRequests.length === 0 ? (
              <EmptyState
                icon={<Clock className="w-6 h-6" />}
                title="Queue clear"
                description="Create a new booking on the Customer Website to see it appear here immediately."
              />
            ) : (
              <div className="space-y-3">
                {openRequests.slice(0, 3).map((req) => (
                  <div
                    key={req.id}
                    className="p-4 rounded-xl border border-slate-200 space-y-2.5"
                  >
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="font-bold text-slate-900">{req.bookingCode}</span>
                      <span className="font-bold text-emerald-700">
                        Est. Net ₹{req.fare.captainNetEarnings}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900">
                      {req.pickup.address} → {req.destination.address}
                    </div>
                    <div className="text-xs text-slate-500">
                      {req.distanceKm} km · {req.pickupDate} {req.pickupTime} · {req.passengerName}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          const r = acceptRideAsCaptain(req.id, currentCaptain.id);
                          if (!r.ok) pushToast({ type: 'error', title: 'Cannot accept', description: r.error });
                          else navigate('/captain/active');
                        }}
                        className="flex-1 py-2 rounded-lg bg-brand-900 text-white text-xs font-semibold"
                      >
                        Accept Ride
                      </button>
                      <button
                        type="button"
                        onClick={() => rejectRideAsCaptain(req.id)}
                        className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 text-xs font-semibold"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </CaptainLayout>
  );
};

export const CaptainRidesPage: React.FC = () => {
  const {
    currentCaptain,
    bookings,
    rejectedRideIds,
    acceptRideAsCaptain,
    rejectRideAsCaptain,
    pushToast,
  } = useTatito();
  const navigate = useNavigate();

  const available = bookings.filter(
    (b) => b.bookingStatus === 'confirmed' && !b.captainId && !rejectedRideIds.includes(b.id)
  );
  const myHistory = bookings.filter((b) => b.captainId === currentCaptain.id);

  return (
    <CaptainLayout title="Ride Requests & History">
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 font-display">
            Available Dispatch Queue ({available.length})
          </h2>
          {available.length === 0 ? (
            <p className="text-sm text-slate-500">No unassigned confirmed bookings at the moment.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {available.map((b) => (
                <div key={b.id} className="p-4 rounded-xl border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-bold">{b.bookingCode}</span>
                    <span className="uppercase text-brand-700 font-semibold">{b.serviceType}</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900">
                    {b.pickup.address} → {b.destination.address}
                  </div>
                  <div className="text-xs text-slate-500">
                    {b.passengerName} · {b.distanceKm} km (~{b.estimatedDurationMin} min) · Net ₹{b.fare.captainNetEarnings}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const r = acceptRideAsCaptain(b.id, currentCaptain.id);
                        if (!r.ok) pushToast({ type: 'error', title: 'Action blocked', description: r.error });
                        else navigate('/captain/active');
                      }}
                      className="flex-1 py-2 rounded-lg bg-brand-900 text-white text-xs font-semibold"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => rejectRideAsCaptain(b.id)}
                      className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-base font-bold text-slate-900 font-display mb-4">
            Assigned &amp; Past Captain Rides ({myHistory.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2.5 pr-4">Booking</th>
                  <th className="py-2.5 pr-4">Route</th>
                  <th className="py-2.5 pr-4">Schedule</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Net Payout</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myHistory.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 pr-4 font-mono font-semibold text-slate-900">{b.bookingCode}</td>
                    <td className="py-3 pr-4 text-slate-700">
                      {b.pickup.address} → {b.destination.address}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-slate-500">
                      {b.pickupDate} {b.pickupTime}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusLabel status={b.bookingStatus} />
                    </td>
                    <td className="py-3 text-right font-mono font-bold text-slate-900">
                      ₹{b.fare.captainNetEarnings}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </CaptainLayout>
  );
};

export const CaptainActiveRidePage: React.FC = () => {
  const { currentCaptain, bookings, updateBookingStatus, pushToast } = useTatito();
  const activeRide = bookings.find(
    (b) =>
      b.captainId === currentCaptain.id &&
      ['captain_assigned', 'captain_arriving', 'arrived', 'in_progress'].includes(b.bookingStatus)
  );
  const [otpInput, setOtpInput] = useState('');

  if (!activeRide) {
    return (
      <CaptainLayout title="Active Ride Workflow">
        <EmptyState
          icon={<Navigation className="w-6 h-6" />}
          title="No active ride assigned"
          description="Accept a confirmed ride request from the Ride Requests queue to start."
          action={
            <Link
              to="/captain/rides"
              className="px-4 py-2 rounded-lg bg-brand-900 text-white text-xs font-semibold"
            >
              Browse Ride Requests
            </Link>
          }
        />
      </CaptainLayout>
    );
  }

  const nextAction = getNextCaptainAction(activeRide.bookingStatus);

  const handleAdvance = () => {
    if (!nextAction) return;
    const res = updateBookingStatus(
      activeRide.id,
      nextAction.nextStatus,
      activeRide.bookingStatus === 'arrived' ? otpInput : undefined
    );
    if (!res.ok) {
      pushToast({ type: 'error', title: 'Transition Error', description: res.error });
    } else {
      setOtpInput('');
    }
  };

  const workflowSteps = [
    { key: 'captain_assigned', label: '1. Ride Accepted' },
    { key: 'captain_arriving', label: '2. Navigate to Pickup' },
    { key: 'arrived', label: '3. Arrived at Pickup' },
    { key: 'in_progress', label: '4. Ride In Progress' },
    { key: 'completed', label: '5. Reached & Complete' },
  ];
  const currentStepIdx = workflowSteps.findIndex((s) => s.key === activeRide.bookingStatus);

  return (
    <CaptainLayout title={`Active Ride · ${activeRide.bookingCode}`}>
      <div className="space-y-6">
        <SimulatedRouteMap
          pickup={activeRide.pickup.address}
          destination={activeRide.destination.address}
          status={activeRide.bookingStatus}
          distanceKm={activeRide.distanceKm}
          durationMin={activeRide.estimatedDurationMin}
        />

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-mono text-slate-500">
                Passenger: {activeRide.passengerName} ({activeRide.passengerPhone})
              </div>
              <h2 className="text-lg font-bold text-slate-900 font-display mt-0.5">
                Validated Ride State Progression
              </h2>
            </div>
            <StatusLabel status={activeRide.bookingStatus} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {workflowSteps.map((ws, idx) => (
              <div
                key={ws.key}
                className={`p-3 rounded-lg border text-xs font-semibold ${
                  idx <= currentStepIdx
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-slate-50 border-slate-200 text-slate-400'
                }`}
              >
                {ws.label}
              </div>
            ))}
          </div>

          {activeRide.bookingStatus === 'arrived' && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
              <div className="text-xs font-semibold text-amber-900">
                Verify 4-Digit Customer OTP before starting ride (Demo OTP: <span className="font-mono font-bold">{activeRide.rideOtp}</span>)
              </div>
              <input
                type="text"
                maxLength={4}
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
                placeholder="Enter 4-digit OTP"
                className="w-48 h-10 px-3 rounded-lg border border-amber-300 bg-white font-mono text-base tracking-widest"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
            {nextAction && (
              <button
                type="button"
                onClick={handleAdvance}
                className="px-5 py-2.5 rounded-lg bg-brand-900 hover:bg-brand-800 text-white text-sm font-semibold"
              >
                {nextAction.label}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                const invalid = updateBookingStatus(activeRide.id, 'completed');
                if (!invalid.ok && activeRide.bookingStatus !== 'in_progress') {
                  pushToast({ type: 'error', title: 'Guardrail Enforced', description: invalid.error });
                }
              }}
              className="px-4 py-2.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-500"
            >
              Test Skip Validation
            </button>
          </div>
        </div>
      </div>
    </CaptainLayout>
  );
};

export const CaptainEarningsPage: React.FC = () => {
  const { currentCaptain, payouts, requestCaptainPayout, pushToast } = useTatito();
  const [reqAmount, setReqAmount] = useState(1500);
  const myPayouts = payouts.filter((p) => p.captainId === currentCaptain.id);

  const chartData = [
    { label: 'Mon', value: 1120 },
    { label: 'Tue', value: 1450 },
    { label: 'Wed', value: 980 },
    { label: 'Thu', value: 1680 },
    { label: 'Fri', value: 1890 },
    { label: 'Sat', value: 2240 },
    { label: 'Sun', value: 1610 },
  ];

  const handleRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const res = requestCaptainPayout(currentCaptain.id, reqAmount);
    if (!res.ok) pushToast({ type: 'error', title: 'Request error', description: res.error });
  };

  return (
    <CaptainLayout title="Earnings & Payouts">
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Today's Earnings", value: '₹1,610' },
            { label: 'Weekly Gross', value: '₹10,970' },
            { label: 'Platform Commission', value: '₹2,194' },
            { label: 'Net Take-Home + Bonuses', value: '₹9,526' },
          ].map((k) => (
            <div key={k.label} className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="text-xs text-slate-500">{k.label}</div>
              <div className="text-xl font-extrabold font-mono text-slate-900 mt-1">{k.value}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-bold text-slate-900 font-display mb-2">
              7-Day Captain Net Earnings (Simulated)
            </h2>
            <MiniBarChart data={chartData} barColorClass="bg-brand-800" />
          </div>

          <form
            onSubmit={handleRequest}
            className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <h2 className="text-base font-bold text-slate-900 font-display">
              Request Simulated Payout
            </h2>
            <div className="text-xs text-slate-500">
              Bank: {currentCaptain.bankAccount.bankName} ({currentCaptain.bankAccount.accountNumber})
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Amount (₹)</label>
              <input
                type="number"
                min={500}
                value={reqAmount}
                onChange={(e) => setReqAmount(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold"
            >
              Submit Payout Request
            </button>
          </form>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-base font-bold text-slate-900 font-display mb-4">Payout History</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2 pr-4">Period</th>
                  <th className="py-2 pr-4">Gross</th>
                  <th className="py-2 pr-4">Commission</th>
                  <th className="py-2 pr-4">Net Payable</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myPayouts.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-4 font-medium">{p.periodLabel}</td>
                    <td className="py-3 pr-4 font-mono">₹{p.grossEarnings}</td>
                    <td className="py-3 pr-4 font-mono text-slate-500">₹{p.commissionDeducted}</td>
                    <td className="py-3 pr-4 font-mono font-bold">₹{p.netPayable}</td>
                    <td className="py-3">
                      <GenericStatusBadge
                        label={p.status}
                        tone={p.status === 'Paid' ? 'green' : p.status === 'Rejected' ? 'red' : 'amber'}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </CaptainLayout>
  );
};

export const CaptainDocumentsPage: React.FC = () => {
  const { currentCaptain, uploadCaptainDocument } = useTatito();
  const [docType, setDocType] = useState<CaptainDocument['type']>('Insurance');
  const [docNum, setDocNum] = useState('');
  const [fileName, setFileName] = useState('updated_doc_scan.pdf');
  const [expiry, setExpiry] = useState('2028-12-31');

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    uploadCaptainDocument(currentCaptain.id, docType, docNum, fileName, expiry);
    setDocNum('');
  };

  return (
    <CaptainLayout title="Documents & Verification">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h2 className="text-base font-bold text-slate-900 font-display mb-2">
            Submitted Compliance Documents
          </h2>
          {currentCaptain.documents.map((doc) => (
            <div key={doc.id} className="p-4 rounded-xl border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="font-semibold text-slate-900 flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-brand-700" />
                  {doc.type}
                </div>
                <GenericStatusBadge
                  label={doc.status}
                  tone={
                    doc.status === 'Approved'
                      ? 'green'
                      : doc.status === 'Rejected' || doc.status === 'Expired'
                      ? 'red'
                      : 'amber'
                  }
                />
              </div>
              <div className="text-xs text-slate-500 font-mono">
                No: {doc.documentNumber} · File: {doc.fileName} · Exp: {doc.expiryDate}
              </div>
              {doc.rejectionReason && (
                <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2 mt-1">
                  Reason: {doc.rejectionReason}
                </div>
              )}
            </div>
          ))}
        </div>

        <form
          onSubmit={handleUpload}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit"
        >
          <h2 className="text-base font-bold text-slate-900 font-display">
            Upload / Replace Document (Mock)
          </h2>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Document Type</label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value as CaptainDocument['type'])}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
            >
              <option value="Driving Licence">Driving Licence</option>
              <option value="Vehicle Registration (RC)">Vehicle Registration (RC)</option>
              <option value="Insurance">Insurance</option>
              <option value="Identity Verification">Identity Verification</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Document Number</label>
            <input
              required
              value={docNum}
              onChange={(e) => setDocNum(e.target.value)}
              placeholder="Enter document ID"
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Simulated File Name</label>
            <input
              required
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Expiry Date</label>
            <input
              type="date"
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-brand-900 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Upload className="w-4 h-4" /> Submit Document for Review
          </button>
        </form>
      </div>
    </CaptainLayout>
  );
};

export const CaptainProfilePage: React.FC = () => {
  const { currentCaptain, updateCaptainProfile } = useTatito();
  const [phone, setPhone] = useState(currentCaptain.phone);
  const [city, setCity] = useState(currentCaptain.city);
  const [bankName, setBankName] = useState(currentCaptain.bankAccount.bankName);
  const [ifsc, setIfsc] = useState(currentCaptain.bankAccount.ifscCode);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCaptainProfile(currentCaptain.id, {
      phone,
      city,
      bankAccount: { ...currentCaptain.bankAccount, bankName, ifscCode: ifsc },
    });
  };

  return (
    <CaptainLayout title="Captain Profile & Bank Details">
      <form
        onSubmit={handleSave}
        className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Name</label>
            <input disabled value={currentCaptain.name} className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Phone</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">City</label>
            <input value={city} onChange={(e) => setCity(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Assigned Vehicle</label>
            <input disabled value={`${currentCaptain.vehicleModel} (${currentCaptain.vehicleNumber})`} className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Bank Name</label>
            <input value={bankName} onChange={(e) => setBankName(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">IFSC Code</label>
            <input value={ifsc} onChange={(e) => setIfsc(e.target.value.toUpperCase())} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono uppercase" />
          </div>
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-lg bg-brand-900 text-white text-sm font-semibold">
          Save Captain Profile
        </button>
      </form>
    </CaptainLayout>
  );
};

export const CaptainSupportPage: React.FC = () => {
  const { currentCaptain, tickets, createSupportTicket, replySupportTicket } = useTatito();
  const capTickets = tickets.filter((t) => t.userRole === 'captain');
  const [selectedId, setSelectedId] = useState(capTickets[0]?.id || '');
  const selected = capTickets.find((t) => t.id === selectedId) || capTickets[0];
  const [subject, setSubject] = useState('');
  const [msg, setMsg] = useState('');
  const [reply, setReply] = useState('');

  return (
    <CaptainLayout title="Captain Partner Support">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const r = createSupportTicket({
              userRole: 'captain',
              subject,
              category: 'Payout',
              priority: 'Medium',
              message: msg,
            });
            if (r.ok && r.data) {
              setSelectedId(r.data.id);
              setSubject('');
              setMsg('');
            }
          }}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-3 h-fit"
        >
          <h2 className="text-base font-bold text-slate-900 font-display">Open Partner Ticket</h2>
          <input
            required
            placeholder="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
          />
          <textarea
            required
            rows={3}
            placeholder="Describe issue..."
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            className="w-full p-3 rounded-lg border border-slate-300 text-sm"
          />
          <button type="submit" className="w-full py-2.5 rounded-lg bg-brand-900 text-white text-sm font-semibold">
            Submit Ticket
          </button>
        </form>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          {selected ? (
            <>
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <div className="text-xs font-mono text-slate-500">{selected.ticketCode}</div>
                  <div className="font-bold text-slate-900">{selected.subject}</div>
                </div>
                <GenericStatusBadge label={selected.status} tone="blue" />
              </div>
              <div className="space-y-3 max-h-72 overflow-y-auto">
                {selected.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-3 rounded-xl text-sm max-w-[85%] ${
                      m.senderRole === 'captain'
                        ? 'bg-brand-900 text-white ml-auto'
                        : 'bg-slate-100 text-slate-900'
                    }`}
                  >
                    <div className="text-[11px] opacity-75 mb-1">{m.senderName}</div>
                    <div>{m.message}</div>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!reply.trim()) return;
                  replySupportTicket(selected.id, 'captain', currentCaptain.name, reply);
                  setReply('');
                }}
                className="flex gap-2 pt-3 border-t border-slate-200"
              >
                <input
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Write a message..."
                  className="flex-1 h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
                <button type="submit" className="px-4 h-10 rounded-lg bg-amber-500 text-white text-sm font-semibold inline-flex items-center gap-1">
                  <Send className="w-4 h-4" /> Send
                </button>
              </form>
            </>
          ) : (
            <EmptyState
              icon={<CheckCircle2 className="w-6 h-6" />}
              title="No partner tickets"
              description="Raise a ticket for payout, toll, or document support."
            />
          )}
        </div>
      </div>
    </CaptainLayout>
  );
};
