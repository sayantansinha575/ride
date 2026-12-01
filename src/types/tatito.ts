export type UserRole = 'customer' | 'captain' | 'admin';

export type ServiceType = 'local' | 'outstation' | 'airport' | 'rental';

export type VehicleCategory =
  | 'Bike'
  | 'Auto'
  | 'Hatchback'
  | 'Sedan'
  | 'SUV'
  | 'Executive';

export type BookingStatus =
  | 'draft'
  | 'pending_payment'
  | 'confirmed'
  | 'captain_assigned'
  | 'captain_arriving'
  | 'arrived'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'payment_failed';

export type PaymentMethod = 'Cash' | 'UPI' | 'Card' | 'Wallet';

export type PaymentStatus =
  | 'Pending'
  | 'Processing'
  | 'Successful'
  | 'Failed'
  | 'Refunded';

export type DocumentStatus = 'Pending' | 'Approved' | 'Rejected' | 'Expired';

export interface SavedAddress {
  id: string;
  label: string;
  address: string;
  city: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarInitials: string;
  walletBalance: number;
  status: 'Active' | 'Inactive';
  city: string;
  emergencyContact: {
    name: string;
    phone: string;
  };
  preferences: {
    acPreferred: boolean;
    rideAlerts: boolean;
    promoAlerts: boolean;
  };
  savedAddresses: SavedAddress[];
  joinedAt: string;
}

export interface CaptainDocument {
  id: string;
  type: 'Driving Licence' | 'Vehicle Registration (RC)' | 'Insurance' | 'Identity Verification';
  documentNumber: string;
  fileName: string;
  expiryDate: string;
  status: DocumentStatus;
  rejectionReason?: string;
  uploadedAt: string;
}

export interface Captain {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  avatarInitials: string;
  verificationStatus: 'Pending' | 'Approved' | 'Rejected';
  accountStatus: 'Active' | 'Suspended';
  isOnline: boolean;
  rating: number;
  totalRides: number;
  acceptanceRate: number;
  onTimeRate: number;
  vehicleId: string;
  vehicleNumber: string;
  vehicleModel: string;
  bankAccount: {
    holderName: string;
    accountNumber: string;
    ifscCode: string;
    bankName: string;
  };
  preferences: {
    maxPickupKm: number;
    preferredServices: ServiceType[];
  };
  documents: CaptainDocument[];
  joinedAt: string;
}

export interface Vehicle {
  id: string;
  name: string;
  category: VehicleCategory;
  serviceTypes: ServiceType[];
  seats: number;
  luggage: number;
  ac: boolean;
  transmission: 'Manual' | 'Automatic';
  fuelType: 'Petrol' | 'Electric' | 'CNG' | 'Diesel';
  rating: number;
  reviewCount: number;
  etaMinutes: number;
  includedKm: number;
  extraKmRate: number;
  imageUrl: string;
  features: string[];
  cancellationPolicy: string;
  terms: string[];
  isAvailable: boolean;
  isActive: boolean;
}

export interface ServiceConfig {
  id: ServiceType;
  name: string;
  shortTag: string;
  description: string;
  highlights: string[];
  isActive: boolean;
  availableVehicleCategories: VehicleCategory[];
}

export interface LocationItem {
  id: string;
  name: string;
  area: string;
  city: string;
  category: 'landmark' | 'airport' | 'hub' | 'outstation';
  zoneId: string;
  latitude: number;
  longitude: number;
  isPopular?: boolean;
}

export interface Zone {
  id: string;
  name: string;
  city: string;
  areas: string[];
  pickupAvailable: boolean;
  dropAvailable: boolean;
  surchargeMultiplier: number;
  isActive: boolean;
}

export interface PricingRule {
  id: string;
  serviceType: ServiceType;
  vehicleCategory: VehicleCategory;
  baseFare: number;
  perKmRate: number;
  perHourRate: number;
  minimumFare: number;
  waitingCharge: number;
  nightCharge: number;
  airportCharge: number;
  taxPercentage: number;
  commissionPercentage: number;
}

export interface FareBreakdown {
  baseFare: number;
  distanceCharge: number;
  timeCharge: number;
  additionalCharges: number;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  commissionAmount: number;
  captainNetEarnings: number;
  appliedRuleId: string;
}

export interface Coupon {
  id: string;
  code: string;
  title: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minBookingAmount: number;
  maxDiscount: number;
  validFrom: string;
  validUntil: string;
  usageLimit: number;
  usedCount: number;
  eligibleServices: ServiceType[];
  isActive: boolean;
}

export interface Booking {
  id: string;
  bookingCode: string;
  customerId: string;
  captainId?: string;
  vehicleId: string;
  serviceType: ServiceType;
  tripMode?: 'one_way' | 'round_trip';
  airportDirection?: 'pickup' | 'drop';
  flightNumber?: string;
  rentalHours?: number;
  passengerCount: number;
  pickup: {
    address: string;
    city: string;
    zoneId?: string;
    latitude: number;
    longitude: number;
  };
  destination: {
    address: string;
    city: string;
    zoneId?: string;
    latitude: number;
    longitude: number;
  };
  pickupDate: string;
  pickupTime: string;
  returnDate?: string;
  distanceKm: number;
  estimatedDurationMin: number;
  passengerName: string;
  passengerPhone: string;
  passengerEmail: string;
  pickupInstructions?: string;
  notes?: string;
  couponCode?: string;
  fare: FareBreakdown;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  bookingStatus: BookingStatus;
  cancellationReason?: string;
  rideOtp: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  bookingId: string;
  bookingCode: string;
  customerId: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  transactionRef: string;
  createdAt: string;
}

export interface WalletTransaction {
  id: string;
  customerId: string;
  bookingId?: string;
  type: 'credit' | 'debit' | 'refund';
  amount: number;
  title: string;
  description: string;
  reference: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  role: UserRole;
  category: 'booking' | 'ride' | 'payment' | 'offer' | 'refund' | 'support';
  title: string;
  message: string;
  isRead: boolean;
  linkTo?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  bookingId: string;
  customerId: string;
  captainId: string;
  vehicleId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface PayoutRecord {
  id: string;
  captainId: string;
  grossEarnings: number;
  commissionDeducted: number;
  bonuses: number;
  deductions: number;
  netPayable: number;
  requestedAmount: number;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Paid';
  periodLabel: string;
  requestedAt: string;
  processedAt?: string;
}

export interface TicketMessage {
  id: string;
  senderRole: UserRole;
  senderName: string;
  message: string;
  sentAt: string;
}

export interface SupportTicket {
  id: string;
  ticketCode: string;
  userId: string;
  userRole: 'customer' | 'captain';
  userName: string;
  subject: string;
  category: 'Booking' | 'Payment' | 'Driver' | 'Account' | 'Vehicle' | 'Payout';
  priority: 'Low' | 'Medium' | 'High';
  status: 'Open' | 'In Progress' | 'Resolved';
  assignedTo: string;
  bookingCode?: string;
  messages: TicketMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface CmsFaq {
  id: string;
  question: string;
  answer: string;
  audience: 'customer' | 'captain';
}

export interface CmsContent {
  heroTitle: string;
  heroSubtitle: string;
  promoBannerTitle: string;
  promoBannerSubtitle: string;
  aboutSummary: string;
  safetyStatement: string;
  termsSummary: string;
  privacySummary: string;
  cancellationPolicySummary: string;
  supportPhone: string;
  supportEmail: string;
  officeAddress: string;
  faqs: CmsFaq[];
}

export interface PlatformSettings {
  platformName: string;
  currencySymbol: string;
  currencyCode: string;
  timezone: string;
  allowCashBookings: boolean;
  allowWalletCheckout: boolean;
  autoAssignCaptain: boolean;
  defaultTaxPercentage: number;
  defaultCommissionPercentage: number;
  emailAlertsEnabled: boolean;
  smsAlertsEnabled: boolean;
}

export interface SearchCriteria {
  serviceType: ServiceType;
  pickup: string;
  destination: string;
  pickupDate: string;
  pickupTime: string;
  returnDate?: string;
  tripMode: 'one_way' | 'round_trip';
  airportDirection: 'pickup' | 'drop';
  flightNumber: string;
  rentalHours: number;
  passengerCount: number;
  preferredCategory?: VehicleCategory | 'All';
}

export interface AuthSession {
  role: UserRole;
  userId: string;
  email: string;
  name: string;
}
