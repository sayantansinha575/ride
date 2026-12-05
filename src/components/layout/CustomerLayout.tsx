import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Car,
  ChevronDown,
  ChevronRight,
  CircleUserRound,
  Globe,
  LifeBuoy,
  LogOut,
  Megaphone,
  Menu,
  Package,
  Phone,
  RotateCcw,
  Settings,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { useTatito } from '../../store/TatitoContext';
import { InfiniteSlider } from '../ui/InfiniteSlider';
import { BOOKING_TABS, BookingTabId } from '../booking/bookingTabs';

export const CustomerLayout: React.FC<{
  children: React.ReactNode;
  hideFooter?: boolean;
}> = ({ children, hideFooter = false }) => {
  const {
    session,
    coupons,
    activeBookingTab,
    selectBookingTab,
    logout,
    resetDemoData,
    cms,
    settings,
  } = useTatito();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [portalMenuOpen, setPortalMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [fontScale, setFontScale] = useState<'sm' | 'md' | 'lg'>('md');
  const [language, setLanguage] = useState<'English' | 'Hindi' | 'Telugu'>('English');

  useEffect(() => {
    setProfileMenuOpen(false);
    setPortalMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setProfileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [profileMenuOpen]);

  useEffect(() => {
    const scaleMap = { sm: '93%', md: '100%', lg: '107%' };
    document.documentElement.style.fontSize = scaleMap[fontScale];
    return () => {
      document.documentElement.style.fontSize = '100%';
    };
  }, [fontScale]);

  const activeCoupons = coupons.filter((c) => c.isActive);
  const tickerItems = [
    {
      badge: `Welcome to ${settings.platformName}`,
      text: 'Book rides, travel, buses and parcel delivery in one place.',
      to: '/services',
    },
    ...(activeCoupons[0]
      ? [
          {
            badge: `Offer: ${activeCoupons[0].code}`,
            text: `${activeCoupons[0].title} — ${activeCoupons[0].description}`,
            to: '/offers',
          },
        ]
      : []),
    {
      badge: 'Airport Transfers',
      text: 'Flight-tracked pickups & punctual drops with transparent upfront fare breakdown.',
      to: '/search?service=airport',
    },
    {
      badge: 'Live Tracking',
      text: 'Verified captains, instant dispatch & real-time ride and parcel updates.',
      to: '/bookings',
    },
  ];

  const handleNavTabSelect = (tabId: BookingTabId) => {
    selectBookingTab(tabId);
    setMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen flex flex-col tatito-blue-canvas text-[#FDFDFD]">
      {/* Top Utility Bar — seamlessly tinted into the unified gradient */}
      <div className="hidden lg:block bg-[#05294F]/35 text-[#D0D1D3] border-b border-[#FDFDFD]/10 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 truncate">
            <span className="inline-flex items-center gap-1.5 text-[#FDFDFD]">
              <Phone className="w-3.5 h-3.5 text-[#4EB3F8]" />
              <span>24/7 Ride Support</span>
            </span>
            <span className="text-[#FDFDFD]/25">•</span>
            <span className="inline-flex items-center gap-1.5 text-[#D0D1D3]">
              <Car className="w-3.5 h-3.5 text-[#4EB3F8]" />
              <span>Local &amp; Intercity</span>
            </span>
            <span className="text-[#FDFDFD]/25">•</span>
            <span className="inline-flex items-center gap-1.5 text-[#D0D1D3]">
              <Package className="w-3.5 h-3.5 text-[#FDF0B1]" />
              <span>Fast Parcel Delivery</span>
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-[11px] text-[#D0D1D3]/80 hidden xl:inline">
              Secure Payments • Verified Partners • Live Tracking
            </span>

            {/* Portals Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setPortalMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1 bg-[#0B0B0B]/35 border border-[#FDFDFD]/15 hover:border-[#4EB3F8]/50 rounded-md px-2.5 py-0.5 text-xs font-medium text-[#FDFDFD] transition-colors"
              >
                <span>Portals</span>
                <ChevronDown className="w-3 h-3 text-[#FDF0B1]" />
              </button>
              {portalMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setPortalMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-60 bg-[#05294F]/95 backdrop-blur-xl border border-[#4EB3F8]/30 rounded-xl shadow-2xl py-2 z-50 text-[#FDFDFD]">
                    <div className="px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#D0D1D3]/70">
                      Switch Tatito App View
                    </div>
                    <Link
                      to="/captain"
                      onClick={() => setPortalMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-[#FDFDFD] hover:bg-[#036AB2]/45"
                    >
                      <Car className="w-4 h-4 text-[#FDF0B1]" />
                      Captain Web Portal
                    </Link>
                    <Link
                      to="/admin"
                      onClick={() => setPortalMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-[#FDFDFD] hover:bg-[#036AB2]/45"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#4EB3F8]" />
                      Admin Operations Console
                    </Link>
                    <Link
                      to="/mobile/customer"
                      onClick={() => setPortalMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-[#FDFDFD] hover:bg-[#036AB2]/45"
                    >
                      <Smartphone className="w-4 h-4 text-[#FDF0B1]" />
                      Customer Mobile App
                    </Link>
                    <Link
                      to="/mobile/captain"
                      onClick={() => setPortalMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-[#FDFDFD] hover:bg-[#036AB2]/45"
                    >
                      <Smartphone className="w-4 h-4 text-[#4EB3F8]" />
                      Captain Mobile App
                    </Link>
                    <div className="border-t border-[#FDFDFD]/12 my-1" />
                    <button
                      type="button"
                      onClick={() => {
                        setPortalMenuOpen(false);
                        resetDemoData();
                      }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-[#FDF0B1] hover:bg-[#036AB2]/45 text-left"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Reset Demo Data
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Language Selector */}
            <div className="inline-flex items-center gap-1 bg-[#0B0B0B]/35 border border-[#FDFDFD]/15 rounded-md px-2 py-0.5">
              <Globe className="w-3 h-3 text-[#4EB3F8]" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'English' | 'Hindi' | 'Telugu')}
                aria-label="Display language"
                className="bg-transparent text-xs text-[#FDFDFD] focus:outline-none cursor-pointer"
              >
                <option value="English" className="bg-[#05294F] text-[#FDFDFD]">English</option>
                <option value="Hindi" className="bg-[#05294F] text-[#FDFDFD]">Hindi</option>
                <option value="Telugu" className="bg-[#05294F] text-[#FDFDFD]">Telugu</option>
              </select>
            </div>

            {/* Text Size Controls */}
            <div className="inline-flex items-center rounded-md border border-[#FDFDFD]/15 overflow-hidden bg-[#0B0B0B]/35">
              {(
                [
                  { id: 'sm', label: 'A-' },
                  { id: 'md', label: 'A' },
                  { id: 'lg', label: 'A+' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFontScale(item.id)}
                  className={`px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                    fontScale === item.id
                      ? 'bg-[#036AB2]/75 text-[#FDFDFD]'
                      : 'text-[#D0D1D3] hover:text-[#FDFDFD] hover:bg-[#FDFDFD]/10'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Sticky Header — Translucent glass flowing over the single unified gradient */}
      <header className="sticky top-0 z-30 bg-[#05294F]/30 backdrop-blur-md border-b border-[#FDFDFD]/12 [transform:translateZ(0)] will-change-transform">
        <div className="max-w-[1640px] mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-3 xl:gap-5">
          {/* Left: Tatito Orange Wordmark Badge */}
          <Link to="/" aria-label={settings.platformName} className="inline-flex items-center shrink-0 group">
            <span className="inline-flex items-center justify-center px-4 sm:px-5 h-11 sm:h-12 xl:h-[52px] rounded-[10px] bg-[#EB5C23] group-hover:brightness-105 text-[#FFFFFF] font-display font-bold text-[26px] sm:text-[30px] xl:text-[32px] tracking-[-0.03em] leading-none shadow-sm transition-all lowercase">
              tatito
            </span>
          </Link>

          {/* Desktop Single-Row 7 Travel Mode Tabs + Auth */}
          <div className="hidden lg:flex items-center justify-between flex-1 min-w-0 gap-2 xl:gap-4">
            <nav aria-label="Travel booking modes" className="flex items-center gap-0.5 xl:gap-1 2xl:gap-1.5 min-w-0 overflow-x-auto">
              {BOOKING_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeBookingTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleNavTabSelect(tab.id)}
                    className={`inline-flex items-center gap-1.5 2xl:gap-2 h-[64px] xl:h-[68px] 2xl:h-[76px] px-1.5 xl:px-2 2xl:px-3 rounded-xl text-[13.5px] xl:text-[15px] 2xl:text-[17px] tracking-[-0.015em] whitespace-nowrap transition-all shrink-0 ${
                      active
                        ? 'bg-[#FDFDFD]/12 text-[#FDFDFD] font-semibold border border-[#4EB3F8]/45 border-b-2 border-b-[#FDF0B1] shadow-sm'
                        : 'text-[#FDFDFD]/85 hover:text-[#FDFDFD] hover:bg-[#FDFDFD]/10 border border-transparent font-medium'
                    }`}
                  >
                    <Icon className="w-11 h-11 xl:w-12 xl:h-12 2xl:w-[68px] 2xl:h-[68px] shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Auth Actions */}
            <div className="flex items-center gap-2 shrink-0">
              {session?.role === 'customer' ? (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setProfileMenuOpen((v) => !v)}
                    aria-label="User Profile"
                    aria-expanded={profileMenuOpen}
                    aria-haspopup="menu"
                    className="w-10 h-10 rounded-full bg-[#FDFDFD]/15 hover:bg-[#FDFDFD]/25 border border-[#FDFDFD]/35 flex items-center justify-center text-[#FDFDFD] transition-colors cursor-pointer"
                  >
                    <CircleUserRound className="w-6 h-6" />
                  </button>

                  {profileMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setProfileMenuOpen(false)}
                      />
                      <div
                        role="menu"
                        aria-label="Profile options"
                        className="absolute right-0 mt-2.5 w-56 bg-[#FFFFFF] text-[#0B0B0B] border border-slate-200 rounded-2xl shadow-2xl py-2 z-50"
                      >
                        <Link
                          to="/profile"
                          role="menuitem"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-[15px] font-medium text-[#0B0B0B] hover:bg-slate-100 transition-colors"
                        >
                          <CircleUserRound className="w-5 h-5 text-slate-700 shrink-0" />
                          <span>Profile</span>
                        </Link>
                        <Link
                          to="/profile"
                          role="menuitem"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-[15px] font-medium text-[#0B0B0B] hover:bg-slate-100 transition-colors"
                        >
                          <Settings className="w-5 h-5 text-slate-700 shrink-0" />
                          <span>Settings</span>
                        </Link>

                        <div className="border-t border-slate-200 my-1.5 mx-3" />

                        <Link
                          to="/help"
                          role="menuitem"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center justify-between gap-3 px-4 py-2.5 text-[15px] font-medium text-[#0B0B0B] hover:bg-slate-100 transition-colors"
                        >
                          <span className="flex items-center gap-3">
                            <LifeBuoy className="w-5 h-5 text-slate-700 shrink-0" />
                            <span>Help</span>
                          </span>
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        </Link>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setProfileMenuOpen(false);
                            logout();
                            navigate('/');
                          }}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-[15px] font-medium text-[#0B0B0B] hover:bg-slate-100 transition-colors text-left cursor-pointer"
                        >
                          <LogOut className="w-5 h-5 text-slate-700 shrink-0" />
                          <span>Log out</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2.5 text-[#FDFDFD] hover:text-[#FDF0B1] text-[14.5px] xl:text-[15.5px] font-medium whitespace-nowrap transition-colors"
                >
                  <span className="w-10 h-10 rounded-full bg-[#FDFDFD]/15 border border-[#FDFDFD]/35 flex items-center justify-center shrink-0">
                    <CircleUserRound className="w-6 h-6" />
                  </span>
                  <span>Log in/Sign up</span>
                </Link>
              )}
            </div>
          </div>

          {/* Mobile / Tablet Right Actions */}
          <div className="flex lg:hidden items-center gap-2 ml-auto">
            {session?.role === 'customer' ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  aria-label="User Profile"
                  aria-expanded={profileMenuOpen}
                  aria-haspopup="menu"
                  className="w-9 h-9 rounded-full bg-[#FDFDFD]/15 hover:bg-[#FDFDFD]/25 border border-[#FDFDFD]/35 flex items-center justify-center text-[#FDFDFD] transition-colors cursor-pointer"
                >
                  <CircleUserRound className="w-5 h-5" />
                </button>

                {profileMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setProfileMenuOpen(false)}
                    />
                    <div
                      role="menu"
                      aria-label="Profile options"
                      className="absolute right-0 mt-2 w-56 bg-[#FFFFFF] text-[#0B0B0B] border border-slate-200 rounded-2xl shadow-2xl py-2 z-50"
                    >
                      <Link
                        to="/profile"
                        role="menuitem"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-[15px] font-medium text-[#0B0B0B] hover:bg-slate-100 transition-colors"
                      >
                        <CircleUserRound className="w-5 h-5 text-slate-700 shrink-0" />
                        <span>Profile</span>
                      </Link>
                      <Link
                        to="/profile"
                        role="menuitem"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-[15px] font-medium text-[#0B0B0B] hover:bg-slate-100 transition-colors"
                      >
                        <Settings className="w-5 h-5 text-slate-700 shrink-0" />
                        <span>Settings</span>
                      </Link>

                      <div className="border-t border-slate-200 my-1.5 mx-3" />

                      <Link
                        to="/help"
                        role="menuitem"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 text-[15px] font-medium text-[#0B0B0B] hover:bg-slate-100 transition-colors"
                      >
                        <span className="flex items-center gap-3">
                          <LifeBuoy className="w-5 h-5 text-slate-700 shrink-0" />
                          <span>Help</span>
                        </span>
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </Link>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          logout();
                          navigate('/');
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-[15px] font-medium text-[#0B0B0B] hover:bg-slate-100 transition-colors text-left cursor-pointer"
                      >
                        <LogOut className="w-5 h-5 text-slate-700 shrink-0" />
                        <span>Log out</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-[#FDFDFD] hover:text-[#FDF0B1] text-xs font-medium whitespace-nowrap transition-colors"
              >
                <span className="w-8 h-8 rounded-full bg-[#FDFDFD]/15 border border-[#FDFDFD]/35 flex items-center justify-center shrink-0">
                  <CircleUserRound className="w-4.5 h-4.5" />
                </span>
                <span>Log in/Sign up</span>
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="p-2 rounded-xl text-[#FDFDFD] hover:bg-[#FDFDFD]/10 border border-[#FDFDFD]/20"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#4F4E50]/45 bg-[#0B0B0B] px-4 py-4 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-1.5">
              {BOOKING_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeBookingTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleNavTabSelect(tab.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium border ${
                      active
                        ? 'bg-[#036AB2]/55 text-[#FDFDFD] border-[#4EB3F8]/40 border-b-2 border-b-[#FDF0B1]'
                        : 'bg-[#05294F]/45 text-[#D0D1D3] border-[#4F4E50]/45'
                    }`}
                  >
                    <Icon className="w-14 h-14 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-[#4F4E50]/45 pt-2 space-y-1">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#D0D1D3]/60 mb-1">
                Switch Portals
              </div>
              <Link to="/captain" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#D0D1D3]">
                <Car className="w-4 h-4 text-[#FDF0B1]" /> Captain Web Portal
              </Link>
              <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#D0D1D3]">
                <ShieldCheck className="w-4 h-4 text-[#4EB3F8]" /> Admin Console
              </Link>
              <Link to="/mobile/customer" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#D0D1D3]">
                <Smartphone className="w-4 h-4 text-[#FDF0B1]" /> Customer Mobile App
              </Link>
              <Link to="/mobile/captain" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#D0D1D3]">
                <Smartphone className="w-4 h-4 text-[#4EB3F8]" /> Captain Mobile App
              </Link>
            </div>

            <div className="pt-2 flex gap-2">
              {session?.role === 'customer' ? (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                    navigate('/');
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#4F4E50]/70 text-xs font-semibold text-[#FDF0B1]"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 text-center px-4 py-2.5 rounded-xl border border-[#4EB3F8]/35 text-[#FDFDFD] text-xs font-semibold"
                  >
                    Login
                  </Link>
                  <Link
                    to="/login?mode=register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 text-center px-4 py-2.5 rounded-xl bg-[#FDF0B1] text-[#0B0B0B] text-xs font-semibold"
                  >
                    Register
                  </Link>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setMobileMenuOpen(false);
                }}
                className="px-3 py-2.5 rounded-xl border border-[#4F4E50]/70 text-xs text-[#D0D1D3]"
              >
                Reset
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Bottom Latest Updates Text-Only Infinite Slider (#FDF0B1 Warm Gold + #0B0B0B Ink) */}
      <div className="bg-[#FDF0B1] text-[#0B0B0B] border-b border-[#05294F]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-8 flex items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold shrink-0 pr-3 border-r border-[#0B0B0B]/20">
            <Megaphone className="w-3.5 h-3.5 text-[#05294F]" />
            <span>Latest Updates:</span>
          </span>
          <InfiniteSlider
            speed={50}
            speedOnHover={12}
            gap={44}
            className="flex-1 min-w-0 [contain:layout_style_paint] [transform:translateZ(0)] [mask-image:linear-gradient(to_right,transparent,black_16px,black_calc(100%-16px),transparent)]"
          >
            {tickerItems.map((item, idx) => (
              <Link
                key={idx}
                to={item.to}
                className="inline-flex items-center gap-1.5 whitespace-nowrap hover:underline shrink-0"
              >
                <strong className="font-semibold text-[#05294F]">{item.badge}</strong>
                <span className="font-medium text-[#0B0B0B]">{item.text}</span>
                <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#05294F]/80" />
              </Link>
            ))}
          </InfiniteSlider>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 tatito-dark-main">{children}</main>

      {/* Grounded Translucent Footer blending from the bottom deep navy gradient */}
      {!hideFooter && (
      <footer className="bg-[#0B0B0B]/60 backdrop-blur-md text-[#D0D1D3] border-t border-[#4EB3F8]/18 mt-14 [contain:layout_style]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <Link to="/" aria-label={settings.platformName} className="inline-flex items-center">
              <span className="inline-flex items-center justify-center px-3.5 h-10 rounded-[9px] bg-[#EB5C23] text-[#FFFFFF] font-display font-bold text-[24px] tracking-[-0.03em] leading-none shadow-sm lowercase">
                tatito
              </span>
            </Link>
            <p className="text-sm text-[#D0D1D3] mt-3 leading-relaxed">
              {cms.aboutSummary}
            </p>
            <div className="mt-4 text-xs text-[#D0D1D3]/70 space-y-1">
              <div>Support: {cms.supportPhone}</div>
              <div>Email: {cms.supportEmail}</div>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#FDFDFD] mb-3">Travel Services</h4>
            <ul className="space-y-2 text-sm text-[#D0D1D3]">
              <li><Link to="/services" className="hover:text-[#FDFDFD] transition-colors">Local City Rides</Link></li>
              <li><Link to="/services" className="hover:text-[#FDFDFD] transition-colors">Outstation One-Way &amp; Round Trip</Link></li>
              <li><Link to="/services" className="hover:text-[#FDFDFD] transition-colors">Airport Transfers</Link></li>
              <li><Link to="/services" className="hover:text-[#FDFDFD] transition-colors">Hourly Car Rentals</Link></li>
              <li><Link to="/offers" className="hover:text-[#FDFDFD] transition-colors">Offers &amp; Coupons</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#FDFDFD] mb-3">Platform Portals</h4>
            <ul className="space-y-2 text-sm text-[#D0D1D3]">
              <li><Link to="/dashboard" className="hover:text-[#FDFDFD] transition-colors">Customer Dashboard</Link></li>
              <li><Link to="/captain" className="hover:text-[#FDFDFD] transition-colors">Captain Web Portal</Link></li>
              <li><Link to="/admin" className="hover:text-[#FDFDFD] transition-colors">Admin Console</Link></li>
              <li><Link to="/mobile/customer" className="hover:text-[#FDFDFD] transition-colors">Customer Mobile Experience</Link></li>
              <li><Link to="/mobile/captain" className="hover:text-[#FDFDFD] transition-colors">Captain Mobile Experience</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#FDFDFD] mb-3">Company &amp; Policies</h4>
            <ul className="space-y-2 text-sm text-[#D0D1D3]">
              <li><Link to="/about" className="hover:text-[#FDFDFD] transition-colors">About Tatito Ride</Link></li>
              <li><Link to="/help" className="hover:text-[#FDFDFD] transition-colors">Help &amp; FAQs</Link></li>
              <li><Link to="/contact" className="hover:text-[#FDFDFD] transition-colors">Contact Us</Link></li>
              <li><Link to="/terms" className="hover:text-[#FDFDFD] transition-colors">Terms &amp; Cancellation</Link></li>
              <li><Link to="/privacy" className="hover:text-[#FDFDFD] transition-colors">Privacy Notice</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#4EB3F8]/15">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#D0D1D3]/70">
            <div>© 2026 {settings.platformName}. Interactive Frontend Prototype (Mock Data Mode).</div>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 text-[#FDF0B1] hover:text-[#FDFDFD] font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset All Demo Data
            </button>
          </div>
        </div>
      </footer>
      )}
    </div>
  );
};
