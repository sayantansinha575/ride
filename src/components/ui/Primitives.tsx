import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Info,
  MapPin,
  Navigation,
  X,
} from 'lucide-react';
import { BookingStatus } from '../../types/tatito';
import { formatStatusLabel, getStatusTone } from '../../services/bookingStateMachine';
import { ToastMessage } from '../../store/TatitoContext';

export const StatusLabel: React.FC<{ status: BookingStatus }> = ({ status }) => {
  const tone = getStatusTone(status);
  const toneClass = {
    green: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    amber: 'text-amber-700 bg-amber-50 border-amber-200',
    blue: 'text-blue-800 bg-blue-50 border-blue-200',
    red: 'text-rose-700 bg-rose-50 border-rose-200',
    slate: 'text-slate-700 bg-slate-100 border-slate-200',
  }[tone];

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md border text-xs font-medium whitespace-nowrap ${toneClass}`}>
      {formatStatusLabel(status)}
    </span>
  );
};

export const GenericStatusBadge: React.FC<{
  label: string;
  tone?: 'green' | 'amber' | 'red' | 'blue' | 'slate';
}> = ({ label, tone = 'slate' }) => {
  const toneClass = {
    green: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    amber: 'text-amber-700 bg-amber-50 border-amber-200',
    blue: 'text-blue-800 bg-blue-50 border-blue-200',
    red: 'text-rose-700 bg-rose-50 border-rose-200',
    slate: 'text-slate-700 bg-slate-100 border-slate-200',
  }[tone];

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md border text-xs font-medium whitespace-nowrap ${toneClass}`}>
      {label}
    </span>
  );
};

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, maxWidth = 'max-w-xl', children }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
      <div className={`w-full ${maxWidth} bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col`}>
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-200">
          <div>
            <h3 className="text-lg font-bold text-slate-900 font-display">{title}</h3>
            {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="bg-white border border-slate-200 rounded-xl p-10 text-center flex flex-col items-center">
    <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mb-3">
      {icon}
    </div>
    <h4 className="text-base font-semibold text-slate-900 font-display">{title}</h4>
    <p className="text-sm text-slate-500 max-w-md mt-1">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const ToastContainer: React.FC<{
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((t) => {
        const icon =
          t.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : t.type === 'error' ? (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          ) : (
            <Info className="w-5 h-5 text-blue-700 shrink-0" />
          );
        return (
          <div
            key={t.id}
            className="pointer-events-auto bg-white border border-slate-200 rounded-xl shadow-lg p-3.5 flex items-start gap-3"
          >
            {icon}
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-slate-900">{t.title}</div>
              {t.description && <div className="text-xs text-slate-600 mt-0.5">{t.description}</div>}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              className="text-slate-400 hover:text-slate-700 p-0.5"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export const MiniBarChart: React.FC<{
  data: { label: string; value: number }[];
  valuePrefix?: string;
  barColorClass?: string;
}> = ({ data, valuePrefix = '₹', barColorClass = 'bg-brand-700' }) => {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="flex items-end gap-2 sm:gap-3 h-44 pt-6">
      {data.map((item) => {
        const heightPct = Math.max(8, Math.round((item.value / max) * 100));
        return (
          <div key={item.label} className="flex-1 flex flex-col items-center h-full justify-end group">
            <div className="text-[11px] font-mono tabular-nums text-slate-600 mb-1.5 opacity-90">
              {valuePrefix}
              {item.value.toLocaleString('en-IN')}
            </div>
            <div className="w-full max-w-[44px] bg-slate-100 rounded-t-md h-full flex items-end overflow-hidden">
              <div
                className={`w-full rounded-t-md transition-all duration-300 ${barColorClass}`}
                style={{ height: `${heightPct}%` }}
              />
            </div>
            <div className="text-xs text-slate-500 mt-2 font-medium truncate max-w-full">{item.label}</div>
          </div>
        );
      })}
    </div>
  );
};

export const SimulatedRouteMap: React.FC<{
  pickup: string;
  destination: string;
  status: BookingStatus;
  distanceKm: number;
  durationMin: number;
}> = ({ pickup, destination, status, distanceKm, durationMin }) => {
  const progressMap: Record<BookingStatus, number> = {
    draft: 0,
    pending_payment: 0,
    payment_failed: 0,
    confirmed: 10,
    captain_assigned: 25,
    captain_arriving: 42,
    arrived: 52,
    in_progress: 76,
    completed: 100,
    cancelled: 0,
  };
  const pct = progressMap[status] ?? 20;

  return (
    <div className="bg-slate-900 text-white rounded-xl border border-slate-800 overflow-hidden">
      <div className="px-4 py-2.5 bg-slate-950/70 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium text-amber-400">
          <Navigation className="w-3.5 h-3.5" />
          Simulated Route Visualization (Frontend Mock Map — Not Live GPS)
        </span>
        <span className="font-mono tabular-nums text-slate-300">
          {distanceKm} km · Est. {durationMin} min
        </span>
      </div>
      <div className="relative p-5 bg-gradient-to-br from-slate-900 via-brand-950 to-slate-900">
        <svg viewBox="0 0 600 180" className="w-full h-40" role="img" aria-label="Simulated travel route">
          <defs>
            <pattern id="gridPattern" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="600" height="180" fill="url(#gridPattern)" rx="8" />
          <path
            d="M 60 128 C 160 128, 200 48, 310 68 C 410 86, 460 46, 540 52"
            fill="none"
            stroke="rgba(148,163,184,0.3)"
            strokeWidth="5"
            strokeDasharray="8 6"
            strokeLinecap="round"
          />
          <path
            d="M 60 128 C 160 128, 200 48, 310 68 C 410 86, 460 46, 540 52"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="5"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={`${pct} 100`}
          />
          <circle cx="60" cy="128" r="9" fill="#10b981" stroke="#0f172a" strokeWidth="3" />
          <circle cx="540" cy="52" r="9" fill="#ef4444" stroke="#0f172a" strokeWidth="3" />
          {pct > 0 && pct < 100 && (
            <g transform={`translate(${60 + (480 * pct) / 100}, ${128 - (76 * pct) / 100})`}>
              <circle r="13" fill="#ffffff" stroke="#1b3664" strokeWidth="3" />
              <circle r="4" fill="#e07a00" />
            </g>
          )}
        </svg>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 pt-3 border-t border-slate-800/80 text-xs">
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-slate-400 uppercase tracking-wider text-[10px]">Pickup Point</div>
              <div className="text-slate-100 font-medium">{pickup}</div>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-slate-400 uppercase tracking-wider text-[10px]">Drop Destination</div>
              <div className="text-slate-100 font-medium">{destination}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
