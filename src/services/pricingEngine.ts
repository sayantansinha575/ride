import {
  Coupon,
  FareBreakdown,
  LocationItem,
  PricingRule,
  SearchCriteria,
  ServiceType,
  Vehicle,
  Zone,
} from '../types/tatito';

export function estimateDistanceAndDuration(
  pickupText: string,
  destinationText: string,
  serviceType: ServiceType,
  locations: LocationItem[],
  tripMode: 'one_way' | 'round_trip' = 'one_way',
  rentalHours = 4
): { distanceKm: number; estimatedDurationMin: number } {
  if (serviceType === 'rental') {
    const distanceKm = rentalHours * 10;
    return { distanceKm, estimatedDurationMin: rentalHours * 60 };
  }

  const pLoc = locations.find(
    (l) =>
      l.name.toLowerCase().includes(pickupText.toLowerCase()) ||
      pickupText.toLowerCase().includes(l.area.toLowerCase())
  );
  const dLoc = locations.find(
    (l) =>
      l.name.toLowerCase().includes(destinationText.toLowerCase()) ||
      destinationText.toLowerCase().includes(l.area.toLowerCase())
  );

  let baseKm = 12;
  if (serviceType === 'airport') baseKm = 32;
  if (serviceType === 'outstation') baseKm = 148;

  if (pLoc && dLoc && pLoc.id !== dLoc.id) {
    const dLat = (pLoc.latitude - dLoc.latitude) * 111;
    const dLon = (pLoc.longitude - dLoc.longitude) * 105;
    const raw = Math.round(Math.sqrt(dLat * dLat + dLon * dLon) * 1.25);
    baseKm = Math.max(serviceType === 'outstation' ? 95 : 5, raw);
  } else if (pickupText && destinationText) {
    const seed = (pickupText.length + destinationText.length) % 9;
    if (serviceType === 'local') baseKm = 6 + seed * 2;
    if (serviceType === 'airport') baseKm = 24 + seed * 2;
    if (serviceType === 'outstation') baseKm = 120 + seed * 18;
  }

  const finalDistance =
    serviceType === 'outstation' && tripMode === 'round_trip'
      ? baseKm * 2
      : baseKm;

  const avgSpeedKmh = serviceType === 'outstation' ? 54 : serviceType === 'airport' ? 40 : 24;
  const estimatedDurationMin = Math.max(12, Math.round((finalDistance / avgSpeedKmh) * 60));

  return { distanceKm: finalDistance, estimatedDurationMin };
}

export function findPricingRule(
  pricingRules: PricingRule[],
  serviceType: ServiceType,
  vehicle: Vehicle
): PricingRule {
  const exact = pricingRules.find(
    (r) => r.serviceType === serviceType && r.vehicleCategory === vehicle.category
  );
  if (exact) return exact;

  const fallbackCategory = pricingRules.find((r) => r.vehicleCategory === vehicle.category);
  if (fallbackCategory) return fallbackCategory;

  return (
    pricingRules[0] || {
      id: 'pr_fallback',
      serviceType,
      vehicleCategory: vehicle.category,
      baseFare: 60,
      perKmRate: 15,
      perHourRate: 200,
      minimumFare: 120,
      waitingCharge: 0,
      nightCharge: 0,
      airportCharge: 0,
      taxPercentage: 5,
      commissionPercentage: 20,
    }
  );
}

export function calculateFareBreakdown(params: {
  vehicle: Vehicle;
  criteria: SearchCriteria;
  distanceKm: number;
  pricingRules: PricingRule[];
  zones: Zone[];
  coupon?: Coupon | null;
  pickupZoneId?: string;
}): FareBreakdown {
  const { vehicle, criteria, distanceKm, pricingRules, zones, coupon, pickupZoneId } = params;
  const rule = findPricingRule(pricingRules, criteria.serviceType, vehicle);

  const pickupHour = Number((criteria.pickupTime || '10:00').split(':')[0] || 10);
  const isNight = pickupHour >= 23 || pickupHour < 5;

  const zone = zones.find((z) => z.id === pickupZoneId);
  const zoneMultiplier = zone ? zone.surchargeMultiplier : 1;

  const baseFare = Math.round(rule.baseFare * zoneMultiplier);
  const billableKm =
    criteria.serviceType === 'rental'
      ? Math.max(0, distanceKm - criteria.rentalHours * 10)
      : distanceKm;
  const distanceCharge = Math.round(billableKm * rule.perKmRate);
  const timeCharge =
    criteria.serviceType === 'rental'
      ? Math.round((criteria.rentalHours || 4) * (rule.perHourRate || 200))
      : 0;

  let additionalCharges = 0;
  if (criteria.serviceType === 'airport') {
    additionalCharges += rule.airportCharge || 0;
  }
  if (isNight || criteria.serviceType === 'outstation') {
    additionalCharges += rule.nightCharge || 0;
  }

  const rawSubtotal = baseFare + distanceCharge + timeCharge + additionalCharges;
  const subtotal = Math.max(rule.minimumFare, rawSubtotal);

  let discount = 0;
  if (coupon && coupon.isActive && subtotal >= coupon.minBookingAmount) {
    if (coupon.eligibleServices.includes(criteria.serviceType)) {
      if (coupon.discountType === 'fixed') {
        discount = Math.min(coupon.discountValue, subtotal);
      } else {
        const pct = Math.round((subtotal * coupon.discountValue) / 100);
        discount = Math.min(pct, coupon.maxDiscount || pct, subtotal);
      }
    }
  }

  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round((taxable * rule.taxPercentage) / 100);
  const total = Math.max(0, taxable + tax);
  const commissionAmount = Math.round((total * rule.commissionPercentage) / 100);
  const captainNetEarnings = Math.max(0, total - commissionAmount);

  return {
    baseFare,
    distanceCharge,
    timeCharge,
    additionalCharges,
    subtotal,
    discount,
    tax,
    total,
    commissionAmount,
    captainNetEarnings,
    appliedRuleId: rule.id,
  };
}

export function validateCouponForBooking(
  code: string,
  subtotal: number,
  serviceType: ServiceType,
  coupons: Coupon[]
): { valid: true; coupon: Coupon } | { valid: false; reason: string } {
  const clean = code.trim().toUpperCase();
  if (!clean) {
    return { valid: false, reason: 'Please enter a promo code.' };
  }

  const found = coupons.find((c) => c.code.toUpperCase() === clean);
  if (!found) {
    return { valid: false, reason: `Promo code "${clean}" was not found.` };
  }

  const today = new Date().toISOString().slice(0, 10);
  if (!found.isActive || found.validUntil < today) {
    return { valid: false, reason: `Promo code "${found.code}" has expired or is inactive.` };
  }

  if (found.usedCount >= found.usageLimit) {
    return { valid: false, reason: `Promo code "${found.code}" has reached its redemption limit.` };
  }

  if (!found.eligibleServices.includes(serviceType)) {
    return {
      valid: false,
      reason: `Code "${found.code}" applies to ${found.eligibleServices.join(', ')} bookings only.`,
    };
  }

  if (subtotal < found.minBookingAmount) {
    return {
      valid: false,
      reason: `Minimum fare of ₹${found.minBookingAmount} required for "${found.code}".`,
    };
  }

  return { valid: true, coupon: found };
}
