import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { CustomerLayout } from '../../components/layout/CustomerLayout';
import { useTatito } from '../../store/TatitoContext';

export const ServicesPage: React.FC = () => {
  const { services, vehicles, pricingRules, setSearchCriteria } = useTatito();
  const navigate = useNavigate();

  return (
    <CustomerLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold font-display text-slate-900">
            Tatito Ride Services &amp; Tariffs
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            All fares dynamically read Admin-configured base rates, distance tariffs, and applicable taxes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {services.map((svc) => {
            const matchingRules = pricingRules.filter((r) => r.serviceType === svc.id);
            const minBase = Math.min(...matchingRules.map((r) => r.minimumFare), 99);
            return (
              <div
                key={svc.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                      {svc.shortTag}
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-700">
                      From ₹{minBase}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold font-display text-slate-900 mt-1">
                    {svc.name}
                  </h2>
                  <p className="text-sm text-slate-600 mt-2">{svc.description}</p>
                  <ul className="mt-4 space-y-1.5 text-sm text-slate-700">
                    {svc.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 text-xs text-slate-500">
                    Eligible Categories: {svc.availableVehicleCategories.join(' · ')}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    {vehicles.filter((v) => v.serviceTypes.includes(svc.id)).length} fleet models
                  </span>
                  <button
                    type="button"
                    disabled={!svc.isActive}
                    onClick={() => {
                      setSearchCriteria((p) => ({ ...p, serviceType: svc.id }));
                      navigate('/search');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-900 hover:bg-brand-800 disabled:bg-slate-200 text-white text-xs font-semibold"
                  >
                    {svc.isActive ? 'Search Vehicles' : 'Temporarily Paused'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </CustomerLayout>
  );
};

export const OffersPage: React.FC = () => {
  const { coupons, pushToast } = useTatito();
  return (
    <CustomerLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold font-display text-slate-900">
            Offers &amp; Discount Coupons
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Apply active codes during Step 5 of checkout. Inactive or expired coupons demonstrate validation errors.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {coupons.map((c) => (
            <div key={c.id} className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-lg">
                  <Tag className="w-4 h-4" />
                  {c.code}
                </span>
                <span
                  className={`text-xs font-semibold ${
                    c.isActive ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {c.isActive ? `Valid until ${c.validUntil}` : 'Expired / Inactive'}
                </span>
              </div>
              <h2 className="text-lg font-bold text-slate-900">{c.title}</h2>
              <p className="text-sm text-slate-600">{c.description}</p>
              <div className="text-xs text-slate-500 pt-2 border-t border-slate-100 flex items-center justify-between">
                <span>
                  Min booking ₹{c.minBookingAmount} · {c.eligibleServices.join(', ')}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(c.code);
                    pushToast({ type: 'success', title: `Copied ${c.code}` });
                  }}
                  className="font-semibold text-brand-700 hover:underline"
                >
                  Copy Code
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </CustomerLayout>
  );
};

export const HelpPage: React.FC = () => {
  const { cms } = useTatito();
  return (
    <CustomerLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold font-display text-slate-900">
              Help Center &amp; FAQs
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Answers on fare calculation, booking transitions, and captain payouts.
            </p>
          </div>
          <Link
            to="/support"
            className="px-4 py-2 rounded-lg bg-brand-900 text-white text-sm font-semibold"
          >
            Open Support Chat &amp; Tickets
          </Link>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {cms.faqs.map((f) => (
            <div key={f.id} className="p-5">
              <div className="text-xs uppercase font-semibold text-brand-700 mb-1">
                {f.audience} Help
              </div>
              <h2 className="text-base font-bold text-slate-900">{f.question}</h2>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{f.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </CustomerLayout>
  );
};

export const InfoPage: React.FC<{ page: 'about' | 'contact' | 'terms' | 'privacy' }> = ({
  page,
}) => {
  const { cms, pushToast } = useTatito();
  const [contactMsg, setContactMsg] = useState('');
  const [contactEmail, setContactEmail] = useState('');

  return (
    <CustomerLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        {page === 'about' && (
          <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-4">
            <h1 className="text-3xl font-extrabold font-display text-slate-900">
              About Tatito Ride
            </h1>
            <p className="text-base text-slate-700 leading-relaxed">{cms.aboutSummary}</p>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <p className="text-sm text-slate-700">{cms.safetyStatement}</p>
            </div>
          </div>
        )}

        {page === 'contact' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h1 className="text-2xl font-extrabold font-display text-slate-900">Contact Us</h1>
              <div className="space-y-3 text-sm text-slate-700">
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-brand-700" />
                  <span>{cms.supportPhone}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-brand-700" />
                  <span>{cms.supportEmail}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-brand-700 shrink-0 mt-0.5" />
                  <span>{cms.officeAddress}</span>
                </div>
              </div>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                pushToast({
                  type: 'success',
                  title: 'Inquiry logged (Demo)',
                  description: 'No external email server connected during frontend phase.',
                });
                setContactMsg('');
                setContactEmail('');
              }}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-3"
            >
              <h2 className="text-base font-bold text-slate-900">Send a Message</h2>
              <input
                type="email"
                required
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="Your email"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
              />
              <textarea
                required
                rows={4}
                value={contactMsg}
                onChange={(e) => setContactMsg(e.target.value)}
                placeholder="How can we help?"
                className="w-full p-3 rounded-lg border border-slate-300 text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-brand-900 text-white text-sm font-semibold"
              >
                Send Inquiry
              </button>
            </form>
          </div>
        )}

        {page === 'terms' && (
          <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-4">
            <h1 className="text-2xl font-extrabold font-display text-slate-900">
              Terms &amp; Cancellation Policy
            </h1>
            <p className="text-sm text-slate-700 leading-relaxed">{cms.termsSummary}</p>
            <p className="text-sm text-slate-700 leading-relaxed">{cms.cancellationPolicySummary}</p>
          </div>
        )}

        {page === 'privacy' && (
          <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-4">
            <h1 className="text-2xl font-extrabold font-display text-slate-900">
              Privacy Notice (Frontend Prototype)
            </h1>
            <p className="text-sm text-slate-700 leading-relaxed">{cms.privacySummary}</p>
          </div>
        )}
      </div>
    </CustomerLayout>
  );
};

export const LoginPage: React.FC = () => {
  const { loginDemoRole, loginWithCredentials, registerCustomer } = useTatito();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [mode, setMode] = useState<'login' | 'register'>(() =>
    searchParams.get('mode') === 'register' ? 'register' : 'login'
  );
  const [email, setEmail] = useState('customer@tatito.demo');
  const [password, setPassword] = useState('demo123');
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCity, setRegCity] = useState('Hyderabad');
  const [error, setError] = useState('');

  useEffect(() => {
    const paramMode = searchParams.get('mode');
    if (paramMode === 'register') {
      setMode('register');
      setEmail('');
    } else if (paramMode === null) {
      setMode('login');
      setEmail((prev) => prev || 'customer@tatito.demo');
    }
  }, [searchParams]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginWithCredentials(email, password);
    if (!res.ok || !res.data) {
      setError(res.error || 'Login failed');
      return;
    }
    if (res.data.role === 'admin') navigate('/admin');
    else if (res.data.role === 'captain') navigate('/captain/dashboard');
    else navigate('/dashboard');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const res = registerCustomer({ name: regName, email, phone: regPhone, city: regCity });
    if (!res.ok) {
      setError(res.error || 'Registration failed');
      return;
    }
    navigate('/dashboard');
  };

  return (
    <CustomerLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <div className="flex gap-2 mb-6 border-b border-slate-200 pb-3">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold ${
                mode === 'login' ? 'bg-brand-900 text-white' : 'text-slate-600'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
                setEmail('');
              }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold ${
                mode === 'register' ? 'bg-brand-900 text-white' : 'text-slate-600'
              }`}
            >
              Create Account
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <h1 className="text-xl font-extrabold font-display text-slate-900">
                Sign In to Tatito Ride
              </h1>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              {error && <div className="text-xs font-medium text-rose-600">{error}</div>}
              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-brand-900 hover:bg-brand-800 text-white text-sm font-semibold"
              >
                Sign In (Demo Mode)
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <h1 className="text-xl font-extrabold font-display text-slate-900">
                Create Customer Account
              </h1>
              <input
                required
                placeholder="Full Name"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm"
              />
              <input
                type="email"
                required
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm"
              />
              <input
                required
                placeholder="Phone (+91 ...)"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm font-mono"
              />
              <input
                required
                placeholder="City"
                value={regCity}
                onChange={(e) => setRegCity(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm"
              />
              {error && <div className="text-xs font-medium text-rose-600">{error}</div>}
              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold"
              >
                Register &amp; Continue
              </button>
            </form>
          )}
        </div>

        {/* Demo Credentials Card */}
        <div className="md:col-span-5 bg-slate-900 text-white rounded-2xl p-6 space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Frontend Prototype Credentials
          </div>
          <h2 className="text-lg font-bold font-display">One-Click Role Sign-In</h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            These are simulated frontend-only demo accounts stored in localStorage — not real production security credentials.
          </p>

          <div className="space-y-2.5 pt-2">
            {[
              {
                role: 'customer' as const,
                email: 'customer@tatito.demo',
                label: 'Customer Portal',
                dest: '/dashboard',
              },
              {
                role: 'captain' as const,
                email: 'captain@tatito.demo',
                label: 'Captain Portal',
                dest: '/captain/dashboard',
              },
              {
                role: 'admin' as const,
                email: 'admin@tatito.demo',
                label: 'Admin Console',
                dest: '/admin',
              },
            ].map((acc) => (
              <button
                key={acc.role}
                type="button"
                onClick={() => {
                  loginDemoRole(acc.role);
                  navigate(acc.dest);
                }}
                className="w-full text-left p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 transition-colors"
              >
                <div className="text-sm font-bold text-white">{acc.label}</div>
                <div className="text-xs font-mono text-amber-300 mt-0.5">
                  {acc.email} / demo123
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};
