/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { TatitoProvider, useTatito } from './store/TatitoContext';
import { ToastContainer } from './components/ui/Primitives';
import { UserRole } from './types/tatito';

// Customer & Public Pages
import { HomePage } from './pages/customer/HomePage';
import { RidesPage } from './pages/customer/RidesPage';
import { SearchResultsPage } from './pages/customer/SearchResultsPage';
import { VehicleDetailsPage } from './pages/customer/VehicleDetailsPage';
import { BookingCheckoutPage } from './pages/customer/BookingCheckoutPage';
import {
  CustomerDashboardPage,
  MyBookingsPage,
  NotificationsPage,
  ProfilePage,
  SupportPage,
  TrackingPage,
  WalletPage,
} from './pages/customer/CustomerPortalPages';
import {
  HelpPage,
  InfoPage,
  LoginPage,
  OffersPage,
  ServicesPage,
} from './pages/public/PublicPages';

// Captain Portal Pages
import {
  CaptainActiveRidePage,
  CaptainDashboardPage,
  CaptainDocumentsPage,
  CaptainEarningsPage,
  CaptainLandingPage,
  CaptainProfilePage,
  CaptainRegisterPage,
  CaptainRidesPage,
  CaptainSupportPage,
} from './pages/captain/CaptainPortalPages';

// Admin Console Pages
import {
  AdminCaptainsPage,
  AdminCustomersPage,
  AdminOverviewPage,
  AdminRidesPage,
  AdminServicesPage,
  AdminVehiclesPage,
} from './pages/admin/AdminCorePages';
import {
  AdminCmsPage,
  AdminCouponsPage,
  AdminPaymentsPage,
  AdminPayoutsPage,
  AdminPricingPage,
  AdminRevenuePage,
  AdminSettingsPage,
  AdminSupportPage,
  AdminZonesPage,
} from './pages/admin/AdminOpsPages';

// Mobile App Experiences
import {
  CaptainMobileAppPage,
  CustomerMobileAppPage,
} from './pages/mobile/MobileAppExperience';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const ToastBridge: React.FC = () => {
  const { toasts, dismissToast } = useTatito();
  return <ToastContainer toasts={toasts} onDismiss={dismissToast} />;
};

const ROLE_META: Record<
  UserRole,
  { title: string; subtitle: string; email: string; buttonLabel: string }
> = {
  customer: {
    title: 'Customer Account Required',
    subtitle: 'Sign in with the demo customer profile to manage rides, wallet balance, and notifications.',
    email: 'customer@tatito.demo',
    buttonLabel: 'Continue as Demo Customer',
  },
  captain: {
    title: 'Captain Portal Access',
    subtitle: 'Sign in with the demo captain account to manage ride requests, active trip workflow, and payouts.',
    email: 'captain@tatito.demo',
    buttonLabel: 'Continue as Demo Captain',
  },
  admin: {
    title: 'Admin Operations Access',
    subtitle: 'Sign in as Operations Admin to manage captains, pricing rules, coupons, zones, and payouts.',
    email: 'admin@tatito.demo',
    buttonLabel: 'Continue as Demo Admin',
  },
};

const ProtectedRoleRoute: React.FC<{
  role: UserRole;
  children: React.ReactNode;
}> = ({ role, children }) => {
  const { session, loginDemoRole, loginWithCredentials } = useTatito();
  const meta = ROLE_META[role];
  const [email, setEmail] = useState(meta.email);
  const [password, setPassword] = useState('demo123');
  const [error, setError] = useState('');

  if (session?.role === role) {
    return <>{children}</>;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginWithCredentials(email, password, role);
    if (!res.ok) {
      setError(res.error || 'Authentication failed');
    } else {
      setError('');
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-slate-900 [color-scheme:light] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between">
          <div className="w-10 h-10 rounded-xl bg-brand-900 text-white flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </Link>
        </div>

        <div>
          <h1 className="text-xl font-extrabold font-display text-slate-900">{meta.title}</h1>
          <p className="text-sm text-slate-600 mt-1">{meta.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => loginDemoRole(role)}
          className="w-full h-11 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold transition-colors"
        >
          {meta.buttonLabel} (1-Click)
        </button>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-slate-200" />
          <span className="shrink mx-3 text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
            or sign in manually
          </span>
          <div className="flex-grow border-t border-slate-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Demo Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          {error && <div className="text-xs font-medium text-rose-600">{error}</div>}
          <button
            type="submit"
            className="w-full h-10 rounded-lg bg-brand-900 hover:bg-brand-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Lock className="w-3.5 h-3.5" /> Sign In to {role.toUpperCase()}
          </button>
        </form>

        <div className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-3">
          Demo credentials: <span className="font-mono">{meta.email}</span> /{' '}
          <span className="font-mono">demo123</span>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <TatitoProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Public & Customer Discovery / Booking Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/rides" element={<RidesPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/offers" element={<OffersPage />} />
          <Route path="/search" element={<SearchResultsPage />} />
          <Route path="/vehicles/:id" element={<VehicleDetailsPage />} />
          <Route path="/book" element={<BookingCheckoutPage />} />
          <Route path="/about" element={<InfoPage page="about" />} />
          <Route path="/contact" element={<InfoPage page="contact" />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="/terms" element={<InfoPage page="terms" />} />
          <Route path="/privacy" element={<InfoPage page="privacy" />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Customer Portal Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoleRoute role="customer">
                <CustomerDashboardPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/bookings"
            element={
              <ProtectedRoleRoute role="customer">
                <MyBookingsPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/track/:id"
            element={
              <ProtectedRoleRoute role="customer">
                <TrackingPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/wallet"
            element={
              <ProtectedRoleRoute role="customer">
                <WalletPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoleRoute role="customer">
                <ProfilePage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoleRoute role="customer">
                <NotificationsPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/support"
            element={
              <ProtectedRoleRoute role="customer">
                <SupportPage />
              </ProtectedRoleRoute>
            }
          />

          {/* Captain Web Portal Routes */}
          <Route path="/captain" element={<CaptainLandingPage />} />
          <Route path="/captain/register" element={<CaptainRegisterPage />} />
          <Route
            path="/captain/dashboard"
            element={
              <ProtectedRoleRoute role="captain">
                <CaptainDashboardPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/captain/rides"
            element={
              <ProtectedRoleRoute role="captain">
                <CaptainRidesPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/captain/active"
            element={
              <ProtectedRoleRoute role="captain">
                <CaptainActiveRidePage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/captain/earnings"
            element={
              <ProtectedRoleRoute role="captain">
                <CaptainEarningsPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/captain/payouts"
            element={
              <ProtectedRoleRoute role="captain">
                <CaptainEarningsPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/captain/documents"
            element={
              <ProtectedRoleRoute role="captain">
                <CaptainDocumentsPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/captain/profile"
            element={
              <ProtectedRoleRoute role="captain">
                <CaptainProfilePage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/captain/support"
            element={
              <ProtectedRoleRoute role="captain">
                <CaptainSupportPage />
              </ProtectedRoleRoute>
            }
          />

          {/* Admin Console Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoleRoute role="admin">
                <AdminOverviewPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/admin/customers"
            element={
              <ProtectedRoleRoute role="admin">
                <AdminCustomersPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/admin/captains"
            element={
              <ProtectedRoleRoute role="admin">
                <AdminCaptainsPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/admin/rides"
            element={
              <ProtectedRoleRoute role="admin">
                <AdminRidesPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/admin/services"
            element={
              <ProtectedRoleRoute role="admin">
                <AdminServicesPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/admin/vehicles"
            element={
              <ProtectedRoleRoute role="admin">
                <AdminVehiclesPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/admin/zones"
            element={
              <ProtectedRoleRoute role="admin">
                <AdminZonesPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/admin/pricing"
            element={
              <ProtectedRoleRoute role="admin">
                <AdminPricingPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/admin/coupons"
            element={
              <ProtectedRoleRoute role="admin">
                <AdminCouponsPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/admin/payments"
            element={
              <ProtectedRoleRoute role="admin">
                <AdminPaymentsPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/admin/revenue"
            element={
              <ProtectedRoleRoute role="admin">
                <AdminRevenuePage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/admin/payouts"
            element={
              <ProtectedRoleRoute role="admin">
                <AdminPayoutsPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/admin/support"
            element={
              <ProtectedRoleRoute role="admin">
                <AdminSupportPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/admin/cms"
            element={
              <ProtectedRoleRoute role="admin">
                <AdminCmsPage />
              </ProtectedRoleRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <ProtectedRoleRoute role="admin">
                <AdminSettingsPage />
              </ProtectedRoleRoute>
            }
          />

          {/* Mobile Prototype Experiences */}
          <Route path="/mobile/customer" element={<CustomerMobileAppPage />} />
          <Route path="/mobile/captain" element={<CaptainMobileAppPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastBridge />
      </BrowserRouter>
    </TatitoProvider>
  );
}
