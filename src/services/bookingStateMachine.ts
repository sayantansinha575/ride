import { Booking, BookingStatus } from '../types/tatito';

export const ALLOWED_BOOKING_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  draft: ['pending_payment', 'confirmed', 'cancelled'],
  pending_payment: ['confirmed', 'payment_failed', 'cancelled'],
  payment_failed: ['pending_payment', 'confirmed', 'cancelled'],
  confirmed: ['captain_assigned', 'cancelled'],
  captain_assigned: ['captain_arriving', 'cancelled'],
  captain_arriving: ['arrived', 'cancelled'],
  arrived: ['in_progress', 'cancelled'],
  in_progress: ['completed'],
  completed: [],
  cancelled: [],
};

export function validateBookingTransition(
  currentStatus: BookingStatus,
  nextStatus: BookingStatus
): { valid: true } | { valid: false; reason: string } {
  if (currentStatus === nextStatus) {
    return { valid: false, reason: `Booking is already in "${formatStatusLabel(currentStatus)}" state.` };
  }
  if (currentStatus === 'completed') {
    return { valid: false, reason: 'A completed ride cannot be modified, restarted, or cancelled.' };
  }
  if (currentStatus === 'cancelled') {
    return { valid: false, reason: 'A cancelled booking cannot be restarted or completed.' };
  }

  const allowed = ALLOWED_BOOKING_TRANSITIONS[currentStatus] || [];
  if (!allowed.includes(nextStatus)) {
    return {
      valid: false,
      reason: `Invalid state transition from "${formatStatusLabel(currentStatus)}" to "${formatStatusLabel(nextStatus)}".`,
    };
  }

  return { valid: true };
}

export function canAcceptRide(booking: Booking): { allowed: boolean; reason?: string } {
  if (booking.captainId && booking.bookingStatus !== 'confirmed') {
    return { allowed: false, reason: 'This ride is already assigned to a captain.' };
  }
  const check = validateBookingTransition(booking.bookingStatus, 'captain_assigned');
  return check.valid ? { allowed: true } : { allowed: false, reason: check.reason };
}

export function canCancelBooking(booking: Booking): { allowed: boolean; reason?: string } {
  if (booking.bookingStatus === 'completed') {
    return { allowed: false, reason: 'Completed bookings cannot be cancelled.' };
  }
  if (booking.bookingStatus === 'in_progress') {
    return { allowed: false, reason: 'Rides currently in progress cannot be cancelled directly.' };
  }
  if (booking.bookingStatus === 'cancelled') {
    return { allowed: false, reason: 'This booking is already cancelled.' };
  }
  return { allowed: true };
}

export function canReviewBooking(booking: Booking, hasExistingReview: boolean): { allowed: boolean; reason?: string } {
  if (booking.bookingStatus !== 'completed') {
    return { allowed: false, reason: 'Reviews are enabled only after a ride is completed.' };
  }
  if (hasExistingReview) {
    return { allowed: false, reason: 'You have already submitted a review for this ride.' };
  }
  return { allowed: true };
}

export function formatStatusLabel(status: BookingStatus): string {
  const map: Record<BookingStatus, string> = {
    draft: 'Draft',
    pending_payment: 'Pending Payment',
    confirmed: 'Confirmed',
    captain_assigned: 'Captain Assigned',
    captain_arriving: 'Captain Arriving',
    arrived: 'Arrived at Pickup',
    in_progress: 'In Progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
    payment_failed: 'Payment Failed',
  };
  return map[status] || status;
}

export function getStatusTone(status: BookingStatus): 'blue' | 'amber' | 'green' | 'red' | 'slate' {
  switch (status) {
    case 'completed':
      return 'green';
    case 'cancelled':
    case 'payment_failed':
      return 'red';
    case 'in_progress':
    case 'arrived':
    case 'captain_arriving':
      return 'amber';
    case 'confirmed':
    case 'captain_assigned':
      return 'blue';
    default:
      return 'slate';
  }
}

export function getNextCaptainAction(status: BookingStatus): {
  nextStatus: BookingStatus;
  label: string;
} | null {
  switch (status) {
    case 'captain_assigned':
      return { nextStatus: 'captain_arriving', label: 'Start Navigation to Pickup' };
    case 'captain_arriving':
      return { nextStatus: 'arrived', label: 'Mark Arrived at Pickup' };
    case 'arrived':
      return { nextStatus: 'in_progress', label: 'Verify OTP & Start Ride' };
    case 'in_progress':
      return { nextStatus: 'completed', label: 'Reach Destination & Complete Ride' };
    default:
      return null;
  }
}
