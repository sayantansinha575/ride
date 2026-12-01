import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Car,
  CreditCard,
  FileCheck,
  FileText,
  Globe,
  HelpCircle,
  IndianRupee,
  LayoutDashboard,
  Map,
  Menu,
  MessageSquare,
  Navigation,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sliders,
  Smartphone,
  Tag,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useTatito } from '../../store/TatitoContext';

export const CaptainLayout: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => {
  const { currentCaptain, toggleCaptainOnline, resetDemoData } = useTatito();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navLinks = [
    { label: 'Dashboard', to: '/captain/dashboard', icon: LayoutDashboard },
    { label: 'Ride Requests & History', to: '/captain/rides', icon: Navigation },
    { label: 'Active Ride Workflow', to: '/captain/active', icon: Car },
    { label: 'Earnings & Payouts', to: '/captain/earnings', icon: Wallet },
    { label: 'Documents', to: '/captain/documents', icon: FileCheck },
    { label: 'Profile & Bank', to: '/captain/profile', icon: User },
    { label: 'Onboarding Form', to: '/captain/register', icon: FileText },
    { label: 'Support', to: '/captain/support', icon: HelpCircle },
  ];

  const SidebarBody = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 flex items-center justify-between">
        <Link to="/captain/dashboard" className="flex items-center gap-2 font-display font-bold text-slate-900">
          <span className="w-8 h-8 rounded-lg bg-brand-900 text-white flex items-center justify-center">
            <Car className="w-4 h-4" />
          </span>
          <span>Tatito Captain</span>
        </Link>
      </div>

      <div className="p-3 border-b border-slate-100 bg-slate-50/70">
        <div className="text-xs font-bold text-slate-900 truncate">{currentCaptain.name}</div>
        <div className="text-[11px] text-slate-500 truncate">{currentCaptain.vehicleModel}</div>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-[11px] font-medium text-slate-600">
            Status: {currentCaptain.verificationStatus}
          </span>
          <button
            type="button"
            onClick={() => toggleCaptainOnline(currentCaptain.id)}
            disabled={currentCaptain.verificationStatus !== 'Approved'}
            className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold border transition-colors ${
              currentCaptain.isOnline
                ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                : 'bg-slate-100 border-slate-300 text-slate-600'
            }`}
          >
            {currentCaptain.isOnline ? 'Online' : 'Offline'}
          </button>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navLinks.map((item) => {
          const active = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-brand-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200 space-y-1 text-xs">
        <Link
          to="/"
          className="block px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-medium"
        >
          ← Customer Website
        </Link>
        <Link
          to="/mobile/captain"
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-amber-700 hover:bg-amber-50 font-semibold"
        >
          <Smartphone className="w-3.5 h-3.5" /> Captain Mobile View
        </Link>
        <Link
          to="/admin"
          className="block px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-medium"
        >
          Admin Console
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-slate-900 [color-scheme:light] flex">
      <aside className="hidden lg:block w-64 bg-white border-r border-slate-200 shrink-0 sticky top-0 h-screen">
        <SidebarBody />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 bg-white h-full border-r border-slate-200 shadow-xl">
            <SidebarBody />
          </div>
          <div className="flex-1 bg-slate-950/40" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold font-display text-slate-900 truncate">{title}</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Demo
            </button>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};

export const AdminLayout: React.FC<{
  title: string;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  children: React.ReactNode;
}> = ({ title, searchQuery, onSearchChange, children }) => {
  const { notifications, resetDemoData } = useTatito();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const unreadAdmin = notifications.filter((n) => n.role === 'admin' && !n.isRead).length;

  const adminNav = [
    { label: 'Overview', to: '/admin', icon: LayoutDashboard },
    { label: 'Customers', to: '/admin/customers', icon: Users },
    { label: 'Captains', to: '/admin/captains', icon: ShieldCheck },
    { label: 'Rides', to: '/admin/rides', icon: Navigation },
    { label: 'Services', to: '/admin/services', icon: Sliders },
    { label: 'Vehicles', to: '/admin/vehicles', icon: Car },
    { label: 'Zones', to: '/admin/zones', icon: Map },
    { label: 'Pricing Rules', to: '/admin/pricing', icon: IndianRupee },
    { label: 'Coupons & Offers', to: '/admin/coupons', icon: Tag },
    { label: 'Payments', to: '/admin/payments', icon: CreditCard },
    { label: 'Revenue & Reports', to: '/admin/revenue', icon: BarChart3 },
    { label: 'Payouts', to: '/admin/payouts', icon: Wallet },
    { label: 'Support Tickets', to: '/admin/support', icon: MessageSquare },
    { label: 'CMS Content', to: '/admin/cms', icon: Globe },
    { label: 'Settings', to: '/admin/settings', icon: Settings },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="h-16 px-4 border-b border-slate-200 flex items-center justify-between">
        <Link to="/admin" className="flex items-center gap-2 font-display font-bold text-slate-900">
          <span className="w-8 h-8 rounded-lg bg-brand-900 text-white flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </span>
          <span>Tatito Admin</span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1 text-slate-500"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {adminNav.map((item) => {
          const active = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-brand-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200 space-y-1 text-xs">
        <Link
          to="/"
          className="block px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-medium"
        >
          ← Customer Website
        </Link>
        <Link
          to="/captain/dashboard"
          className="block px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-medium"
        >
          Captain Web Portal
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-slate-900 [color-scheme:light] flex">
      <aside className="hidden lg:block w-64 bg-white border-r border-slate-200 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 bg-white h-full border-r border-slate-200 shadow-xl">
            <SidebarContent />
          </div>
          <div className="flex-1 bg-slate-950/40" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open admin sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-[11px] text-slate-400 font-medium">
                Admin Operations / {title}
              </div>
              <h1 className="text-base sm:text-lg font-bold font-display text-slate-900 truncate">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {onSearchChange && (
              <input
                type="search"
                value={searchQuery || ''}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search table..."
                className="hidden sm:block w-52 h-9 px-3 rounded-lg border border-slate-300 text-xs bg-slate-50 focus:bg-white focus:outline-none focus:border-brand-700"
              />
            )}
            <Link
              to="/admin/captains"
              className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Admin alerts"
            >
              <Bell className="w-4 h-4" />
              {unreadAdmin > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500" />
              )}
            </Link>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Demo
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
