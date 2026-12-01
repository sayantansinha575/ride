// useServices.js
// Place at: C:\vegam\vegam\website\src\hooks\useServices.js
// Fetches live service rates from backend (admin-configured)
// Falls back to defaults if backend unavailable

import { useState, useEffect } from 'react';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Fallback defaults (used only if API fails)
const DEFAULT_SERVICES = [
  { id: 'bike_taxi',     _id: 'bike_taxi',     name: 'Bike',      label: 'Bike',      icon: '🏍️', baseFare: 15,  perKmRate: 8,  minFare: 25,   desc: 'Fast & affordable', active: true },
  { id: 'auto',          _id: 'auto',          name: 'Auto',      label: 'Auto',      icon: '🛺', baseFare: 20,  perKmRate: 12, minFare: 30,   desc: 'Comfortable ride',  active: true },
  { id: 'cab',           _id: 'cab',           name: 'Cab',       label: 'Cab',       icon: '🚕', baseFare: 40,  perKmRate: 14, minFare: 60,   desc: 'AC car',            active: true },
  { id: 'home_shifting', _id: 'home_shifting', name: 'Shifting',  label: 'Shifting',  icon: '🏠', baseFare: 800, perKmRate: 25, minFare: 1000, desc: 'Home/office move',  active: true },
  { id: 'parcel',        _id: 'parcel',        name: 'Parcel',    label: 'Parcel',    icon: '📦', baseFare: 30,  perKmRate: 9,  minFare: 40,   desc: 'Send packages',     active: true },
  { id: 'labour',        _id: 'labour',        name: 'Labour',    label: 'Labour',    icon: '🔧', baseFare: 200, perKmRate: 0,  minFare: 200,  desc: 'Loading help',      active: true },
];

const ICON_MAP = {
  bike_taxi: '🏍️', bike: '🏍️',
  auto: '🛺', auto_rickshaw: '🛺',
  cab: '🚕', cab_economy: '🚕', car: '🚕',
  home_shifting: '🏠', shifting: '🏠',
  parcel: '📦', parcel_delivery: '📦',
  labour: '🔧', labour_help: '🔧',
  e_rickshaw: '🛵', cycle_taxi: '🚲',
  cab_premium: '🚙', mini_truck: '🚛', tempo: '🚐',
  airport_transfer: '✈️',
};

// Cache duration: 5 minutes
const CACHE_KEY = 'vegam_services_cache';
const CACHE_TIME_KEY = 'vegam_services_cache_time';
const CACHE_DURATION = 5 * 60 * 1000;

export default function useServices() {
  const [services, setServices] = useState(DEFAULT_SERVICES);
  const [loading, setLoading]    = useState(true);
  const [error, setError]        = useState(null);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async (forceRefresh = false) => {
    // Check cache first
    if (!forceRefresh) {
      const cached = localStorage.getItem(CACHE_KEY);
      const cacheTime = localStorage.getItem(CACHE_TIME_KEY);
      if (cached && cacheTime && (Date.now() - parseInt(cacheTime)) < CACHE_DURATION) {
        try {
          setServices(JSON.parse(cached));
          setLoading(false);
          return;
        } catch {}
      }
    }

    try {
      const res = await axios.get(`${API}/services`);
      const raw = res.data.services || res.data.data || res.data || [];

      if (Array.isArray(raw) && raw.length > 0) {
        const formatted = raw
          .filter(s => s.active !== false)
          .map(s => ({
            ...s,
            id: s.serviceId || s.id || s._id,
            label: s.name || s.label,
            icon: ICON_MAP[s.serviceId || s.id] || s.icon || '🚗',
            baseFare: s.baseFare ?? s.base ?? 0,
            perKmRate: s.perKmRate ?? s.perKm ?? 0,
            minFare: s.minFare ?? s.min ?? 0,
          }));

        if (formatted.length > 0) {
          setServices(formatted);
          localStorage.setItem(CACHE_KEY, JSON.stringify(formatted));
          localStorage.setItem(CACHE_TIME_KEY, Date.now().toString());
        }
      }
    } catch (err) {
      console.log('[useServices] API unavailable, using defaults:', err.message);
      setError(err.message);
      // Keep using DEFAULT_SERVICES (already set as initial state)
    } finally {
      setLoading(false);
    }
  };

  const refresh = () => fetchServices(true);

  return { services, loading, error, refresh };
}

// ── Fare calculation helper (used outside hook too) ─────────
export function calculateFare(service, distanceKm) {
  if (!service || !distanceKm) return null;

  const base = service.baseFare ?? 0;
  const perKm = service.perKmRate ?? 0;
  const min = service.minFare ?? 0;

  const distCharge = Math.round(perKm * distanceKm);
  const raw = base + distCharge;
  const total = Math.max(Math.round(raw), min);

  return {
    base,
    perKm,
    distance: distanceKm.toFixed(1),
    distCharge,
    total,
    minApplied: total === min && raw < min,
  };
}
