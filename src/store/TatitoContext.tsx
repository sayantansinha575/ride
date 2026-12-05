import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AuthSession,
  Booking,
  BookingStatus,
  Captain,
  CaptainDocument,
  CmsContent,
  Coupon,
  Customer,
  DocumentStatus,
  LocationItem,
  NotificationItem,
  PaymentMethod,
  PaymentRecord,
  PayoutRecord,
  PlatformSettings,
  PricingRule,
  Review,
  SearchCriteria,
  ServiceConfig,
  SupportTicket,
  UserRole,
  Vehicle,
  WalletTransaction,
  Zone,
} from '../types/tatito';
import {
  MOCK_BOOKINGS,
  MOCK_CAPTAINS,
  MOCK_CMS,
  MOCK_COUPONS,
  MOCK_CUSTOMERS,
  MOCK_LOCATIONS,
  MOCK_NOTIFICATIONS,
  MOCK_PAYMENTS,
  MOCK_PAYOUTS,
  MOCK_PRICING_RULES,
  MOCK_REVIEWS,
  MOCK_SERVICES,
  MOCK_SETTINGS,
  MOCK_TICKETS,
  MOCK_TRANSACTIONS,
  MOCK_VEHICLES,
  MOCK_ZONES,
} from '../mock/data';
import {
  canAcceptRide,
  canCancelBooking,
  canReviewBooking,
  formatStatusLabel,
  validateBookingTransition,
} from '../services/bookingStateMachine';
import { BOOKING_TABS, BookingTabId } from '../components/booking/bookingTabs';

const STORAGE_KEY = 'tatito_ride_state_v1';
const SESSION_KEY = 'tatito_ride_session_v1';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

export interface TatitoPersistedState {
  customers: Customer[];
  captains: Captain[];
  vehicles: Vehicle[];
  services: ServiceConfig[];
  locations: LocationItem[];
  zones: Zone[];
  pricingRules: PricingRule[];
  coupons: Coupon[];
  bookings: Booking[];
  payments: PaymentRecord[];
  transactions: WalletTransaction[];
  notifications: NotificationItem[];
  reviews: Review[];
  payouts: PayoutRecord[];
  tickets: SupportTicket[];
  cms: CmsContent;
  settings: PlatformSettings;
}

const DEFAULT_SEARCH: SearchCriteria = {
  serviceType: 'local',
  pickup: '',
  destination: '',
  pickupDate: new Date().toISOString().slice(0, 10),
  pickupTime: '10:30',
  returnDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
  tripMode: 'one_way',
  airportDirection: 'drop',
  flightNumber: '',
  rentalHours: 4,
  passengerCount: 2,
  preferredCategory: 'All',
};

function buildInitialState(): TatitoPersistedState {
  return {
    customers: structuredClone(MOCK_CUSTOMERS),
    captains: structuredClone(MOCK_CAPTAINS),
    vehicles: structuredClone(MOCK_VEHICLES),
    services: structuredClone(MOCK_SERVICES),
    locations: structuredClone(MOCK_LOCATIONS),
    zones: structuredClone(MOCK_ZONES),
    pricingRules: structuredClone(MOCK_PRICING_RULES),
    coupons: structuredClone(MOCK_COUPONS),
    bookings: structuredClone(MOCK_BOOKINGS),
    payments: structuredClone(MOCK_PAYMENTS),
    transactions: structuredClone(MOCK_TRANSACTIONS),
    notifications: structuredClone(MOCK_NOTIFICATIONS),
    reviews: structuredClone(MOCK_REVIEWS),
    payouts: structuredClone(MOCK_PAYOUTS),
    tickets: structuredClone(MOCK_TICKETS),
    cms: structuredClone(MOCK_CMS),
    settings: structuredClone(MOCK_SETTINGS),
  };
}

function loadStateFromStorage(): TatitoPersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialState();
    const parsed = JSON.parse(raw) as Partial<TatitoPersistedState>;
    const fallback = buildInitialState();
    return { ...fallback, ...parsed };
  } catch {
    return buildInitialState();
  }
}

const SEARCH_SESSION_KEY = 'tatito_ride_search_v1';

function loadSearchFromSession(): SearchCriteria {
  try {
    const raw = sessionStorage.getItem(SEARCH_SESSION_KEY);
    return raw ? { ...DEFAULT_SEARCH, ...(JSON.parse(raw) as Partial<SearchCriteria>) } : DEFAULT_SEARCH;
  } catch {
    return DEFAULT_SEARCH;
  }
}

function loadSessionFromStorage(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

interface ActionResult<T = void> {
  ok: boolean;
  error?: string;
  data?: T;
}

interface TatitoContextValue extends TatitoPersistedState {
  session: AuthSession | null;
  currentCustomer: Customer;
  currentCaptain: Captain;
  searchCriteria: SearchCriteria;
  activeBookingTab: BookingTabId;
  toasts: ToastMessage[];
  rejectedRideIds: string[];
  setSearchCriteria: React.Dispatch<React.SetStateAction<SearchCriteria>>;
  selectBookingTab: (tabId: BookingTabId) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;

  // Auth
  loginDemoRole: (role: UserRole) => AuthSession;
  loginWithCredentials: (email: string, password: string, expectedRole?: UserRole) => ActionResult<AuthSession>;
  loginWithPhone: (phoneDigits: string) => ActionResult<AuthSession>;
  registerCustomer: (payload: { name: string; email: string; phone: string; city: string }) => ActionResult<AuthSession>;
  registerCaptainOnboarding: (payload: {
    name: string;
    email: string;
    phone: string;
    city: string;
    address: string;
    vehicleCategoryId: string;
    vehicleModel: string;
    vehicleNumber: string;
    licenseNumber: string;
    insuranceNumber: string;
    rcNumber: string;
  }) => ActionResult<AuthSession>;
  logout: () => void;

  // Bookings & Payments
  createBooking: (
    payload: Omit<Booking, 'id' | 'bookingCode' | 'rideOtp' | 'createdAt' | 'updatedAt'>,
    simulateFailure?: boolean
  ) => ActionResult<Booking>;
  retryFailedPayment: (bookingId: string, method: PaymentMethod) => ActionResult;
  cancelBooking: (bookingId: string, reason: string) => ActionResult;
  updateBookingStatus: (bookingId: string, nextStatus: BookingStatus, otpInput?: string) => ActionResult;
  updateBookingDetails: (
    bookingId: string,
    updates: Partial<Pick<Booking, 'pickup' | 'destination' | 'pickupInstructions' | 'paymentMethod' | 'paymentStatus' | 'notes'>>
  ) => ActionResult;

  // Customer
  addWalletFunds: (amount: number, methodLabel: string) => ActionResult;
  updateCustomerProfile: (customerId: string, updates: Partial<Customer>) => ActionResult;
  submitRideReview: (payload: { bookingId: string; rating: number; comment: string }) => ActionResult;

  // Captain
  toggleCaptainOnline: (captainId: string) => void;
  acceptRideAsCaptain: (bookingId: string, captainId: string) => ActionResult;
  rejectRideAsCaptain: (bookingId: string) => void;
  uploadCaptainDocument: (
    captainId: string,
    docType: CaptainDocument['type'],
    docNumber: string,
    fileName: string,
    expiryDate: string
  ) => ActionResult;
  updateCaptainProfile: (captainId: string, updates: Partial<Captain>) => ActionResult;
  requestCaptainPayout: (captainId: string, amount: number) => ActionResult;

  // Notifications & Support
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: (role: UserRole) => void;
  createSupportTicket: (payload: {
    userRole: 'customer' | 'captain';
    subject: string;
    category: SupportTicket['category'];
    priority: SupportTicket['priority'];
    message: string;
    bookingCode?: string;
  }) => ActionResult<SupportTicket>;
  replySupportTicket: (ticketId: string, senderRole: UserRole, senderName: string, message: string) => ActionResult;
  updateTicketStatus: (ticketId: string, status: SupportTicket['status']) => void;

  // Admin
  toggleCustomerAccountStatus: (customerId: string) => void;
  updateCaptainStatusAdmin: (captainId: string, verificationStatus: Captain['verificationStatus'], accountStatus?: Captain['accountStatus']) => void;
  reviewCaptainDocumentAdmin: (captainId: string, docId: string, status: DocumentStatus, rejectionReason?: string) => void;
  upsertServiceAdmin: (service: ServiceConfig) => void;
  upsertVehicleAdmin: (vehicle: Vehicle) => void;
  upsertZoneAdmin: (zone: Zone) => void;
  updatePricingRuleAdmin: (rule: PricingRule) => void;
  upsertCouponAdmin: (coupon: Coupon) => void;
  deleteCouponAdmin: (couponId: string) => void;
  processPayoutAdmin: (payoutId: string, decision: 'Paid' | 'Rejected') => void;
  updateCmsAdmin: (cms: CmsContent) => void;
  updateSettingsAdmin: (settings: PlatformSettings) => void;
}

const TatitoContext = createContext<TatitoContextValue | null>(null);

export const TatitoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<TatitoPersistedState>(() => loadStateFromStorage());
  const [session, setSession] = useState<AuthSession | null>(() => loadSessionFromStorage());
  const [searchCriteria, setSearchCriteria] = useState<SearchCriteria>(() => loadSearchFromSession());
  const [activeBookingTab, setActiveBookingTab] = useState<BookingTabId>('rides');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [rejectedRideIds, setRejectedRideIds] = useState<string[]>([]);

  const selectBookingTab = (tabId: BookingTabId) => {
    const tab = BOOKING_TABS.find((t) => t.id === tabId);
    if (!tab) return;
    setActiveBookingTab(tab.id);
    setSearchCriteria((prev) => ({
      ...prev,
      serviceType: tab.mappedService,
      pickup: tab.defaultPickup,
      destination: tab.defaultDest,
      preferredCategory: 'All',
    }));
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota issues in constrained preview browsers
    }
  }, [state]);

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [session]);

  useEffect(() => {
    try {
      sessionStorage.setItem(SEARCH_SESSION_KEY, JSON.stringify(searchCriteria));
    } catch {
      // Ignore storage errors
    }
  }, [searchCriteria]);

  const pushToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = `tst_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const resetDemoData = () => {
    const fresh = buildInitialState();
    setState(fresh);
    setRejectedRideIds([]);
    setSearchCriteria(DEFAULT_SEARCH);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    pushToast({ type: 'info', title: 'Demo data restored', description: 'All bookings, wallet balances, pricing rules, and profiles reset to initial defaults.' });
  };

  const currentCustomer =
    state.customers.find((c) => c.id === session?.userId && session?.role === 'customer') || state.customers[0];

  const currentCaptain =
    state.captains.find((c) => c.id === session?.userId && session?.role === 'captain') || state.captains[0];

  const loginDemoRole = (role: UserRole): AuthSession => {
    let nextSession: AuthSession;
    if (role === 'customer') {
      const cust = state.customers[0];
      nextSession = { role: 'customer', userId: cust.id, email: cust.email, name: cust.name };
    } else if (role === 'captain') {
      const cap = state.captains[0];
      nextSession = { role: 'captain', userId: cap.id, email: cap.email, name: cap.name };
    } else {
      nextSession = { role: 'admin', userId: 'admin_01', email: 'admin@tatito.demo', name: 'Tatito Operations Admin' };
    }
    setSession(nextSession);
    pushToast({ type: 'success', title: `Signed in as ${nextSession.name}`, description: `Role: ${role.toUpperCase()} (Demo Session)` });
    return nextSession;
  };

  const loginWithCredentials = (
    email: string,
    password: string,
    expectedRole?: UserRole
  ): ActionResult<AuthSession> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password.trim()) {
      return { ok: false, error: 'Email and password are required.' };
    }
    if (password.trim() !== 'demo123') {
      return { ok: false, error: 'Invalid credentials. For demo access, use password "demo123".' };
    }

    if (cleanEmail === 'admin@tatito.demo' && (!expectedRole || expectedRole === 'admin')) {
      const s: AuthSession = { role: 'admin', userId: 'admin_01', email: 'admin@tatito.demo', name: 'Tatito Operations Admin' };
      setSession(s);
      pushToast({ type: 'success', title: 'Admin console unlocked' });
      return { ok: true, data: s };
    }

    const cap = state.captains.find((c) => c.email.toLowerCase() === cleanEmail);
    if (cap && (!expectedRole || expectedRole === 'captain')) {
      if (cap.accountStatus === 'Suspended') {
        return { ok: false, error: 'This captain account is suspended. Contact Admin support.' };
      }
      const s: AuthSession = { role: 'captain', userId: cap.id, email: cap.email, name: cap.name };
      setSession(s);
      pushToast({ type: 'success', title: `Welcome back, Captain ${cap.name}` });
      return { ok: true, data: s };
    }

    const cust = state.customers.find((c) => c.email.toLowerCase() === cleanEmail);
    if (cust && (!expectedRole || expectedRole === 'customer')) {
      if (cust.status === 'Inactive') {
        return { ok: false, error: 'This customer account is deactivated. Please contact support.' };
      }
      const s: AuthSession = { role: 'customer', userId: cust.id, email: cust.email, name: cust.name };
      setSession(s);
      pushToast({ type: 'success', title: `Welcome back, ${cust.name}` });
      return { ok: true, data: s };
    }

    return { ok: false, error: 'No matching demo account found for that email and role.' };
  };

  const registerCustomer = (payload: { name: string; email: string; phone: string; city: string }): ActionResult<AuthSession> => {
    if (!payload.name.trim() || !payload.email.includes('@') || payload.phone.trim().length < 8) {
      return { ok: false, error: 'Enter a valid full name, email address, and phone number.' };
    }
    const exists = state.customers.some((c) => c.email.toLowerCase() === payload.email.trim().toLowerCase());
    if (exists) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const initials = payload.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('');
    const newCust: Customer = {
      id: `cust_${Date.now()}`,
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      phone: payload.phone.trim(),
      avatarInitials: initials || 'TR',
      walletBalance: 500,
      status: 'Active',
      city: payload.city || 'Hyderabad',
      emergencyContact: { name: '', phone: '' },
      preferences: { acPreferred: true, rideAlerts: true, promoAlerts: true },
      savedAddresses: [],
      joinedAt: new Date().toISOString(),
    };

    const welcomeTxn: WalletTransaction = {
      id: `txn_${Date.now()}`,
      customerId: newCust.id,
      type: 'credit',
      amount: 500,
      title: 'Welcome Demo Wallet Bonus',
      description: 'Complimentary frontend demo credit',
      reference: `TXN-WLC-${Date.now().toString().slice(-4)}`,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      customers: [newCust, ...prev.customers],
      transactions: [welcomeTxn, ...prev.transactions],
    }));

    const s: AuthSession = { role: 'customer', userId: newCust.id, email: newCust.email, name: newCust.name };
    setSession(s);
    pushToast({ type: 'success', title: 'Customer account created', description: '₹500 simulated wallet bonus credited.' });
    return { ok: true, data: s };
  };

  const loginWithPhone = (phoneDigits: string): ActionResult<AuthSession> => {
    const cleanDigits = phoneDigits.replace(/\D/g, '').slice(-10);
    if (cleanDigits.length !== 10) {
      return { ok: false, error: 'Please enter a valid 10-digit mobile number.' };
    }

    const existing = state.customers.find(
      (c) => c.phone.replace(/\D/g, '').slice(-10) === cleanDigits
    );
    if (existing) {
      if (existing.status === 'Inactive') {
        return { ok: false, error: 'This account is inactive. Please contact support.' };
      }
      const s: AuthSession = {
        role: 'customer',
        userId: existing.id,
        email: existing.email,
        name: existing.name,
      };
      setSession(s);
      pushToast({ type: 'success', title: `Signed in as ${existing.name}` });
      return { ok: true, data: s };
    }

    const formattedPhone = `+91 ${cleanDigits.slice(0, 5)} ${cleanDigits.slice(5)}`;
    const suffix = cleanDigits.slice(-4);
    const newCust: Customer = {
      id: `cust_${Date.now()}`,
      name: `User ${suffix}`,
      email: `user${suffix}@tatito.demo`,
      phone: formattedPhone,
      avatarInitials: 'TU',
      walletBalance: 500,
      status: 'Active',
      city: 'Hyderabad',
      emergencyContact: { name: '', phone: '' },
      preferences: { acPreferred: true, rideAlerts: true, promoAlerts: true },
      savedAddresses: [],
      joinedAt: new Date().toISOString(),
    };

    const welcomeTxn: WalletTransaction = {
      id: `txn_${Date.now()}`,
      customerId: newCust.id,
      type: 'credit',
      amount: 500,
      title: 'Welcome Demo Wallet Bonus',
      description: 'Complimentary frontend demo credit',
      reference: `TXN-PHN-${suffix}`,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      customers: [newCust, ...prev.customers],
      transactions: [welcomeTxn, ...prev.transactions],
    }));

    const s: AuthSession = {
      role: 'customer',
      userId: newCust.id,
      email: newCust.email,
      name: newCust.name,
    };
    setSession(s);
    pushToast({
      type: 'success',
      title: 'Mobile number verified',
      description: `Signed in with ${formattedPhone}`,
    });
    return { ok: true, data: s };
  };

  const registerCaptainOnboarding: TatitoContextValue['registerCaptainOnboarding'] = (payload) => {
    if (!payload.name.trim() || !payload.email.includes('@') || !payload.vehicleNumber.trim() || !payload.licenseNumber.trim()) {
      return { ok: false, error: 'Please complete all required personal, vehicle, and licence fields.' };
    }
    const initials = payload.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('');
    const now = new Date().toISOString();
    const newCaptain: Captain = {
      id: `cap_${Date.now()}`,
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      phone: payload.phone.trim(),
      city: payload.city.trim() || 'Hyderabad',
      address: payload.address.trim(),
      avatarInitials: initials || 'CP',
      verificationStatus: 'Pending',
      accountStatus: 'Active',
      isOnline: false,
      rating: 5.0,
      totalRides: 0,
      acceptanceRate: 100,
      onTimeRate: 100,
      vehicleId: payload.vehicleCategoryId,
      vehicleNumber: payload.vehicleNumber.toUpperCase(),
      vehicleModel: payload.vehicleModel.trim(),
      bankAccount: {
        holderName: payload.name.trim(),
        accountNumber: 'XXXX XXXX 0000',
        ifscCode: 'HDFC0000001',
        bankName: 'Pending Verification',
      },
      preferences: { maxPickupKm: 6, preferredServices: ['local', 'airport'] },
      documents: [
        {
          id: `doc_${Date.now()}_1`,
          type: 'Driving Licence',
          documentNumber: payload.licenseNumber,
          fileName: 'driving_licence_scan.pdf',
          expiryDate: '2032-12-31',
          status: 'Pending',
          uploadedAt: now,
        },
        {
          id: `doc_${Date.now()}_2`,
          type: 'Vehicle Registration (RC)',
          documentNumber: payload.rcNumber || payload.vehicleNumber,
          fileName: 'vehicle_rc_scan.pdf',
          expiryDate: '2034-06-30',
          status: 'Pending',
          uploadedAt: now,
        },
        {
          id: `doc_${Date.now()}_3`,
          type: 'Insurance',
          documentNumber: payload.insuranceNumber || 'INS-NEW-2026',
          fileName: 'vehicle_insurance.pdf',
          expiryDate: '2027-11-30',
          status: 'Pending',
          uploadedAt: now,
        },
      ],
      joinedAt: now,
    };

    const adminNotice: NotificationItem = {
      id: `ntf_${Date.now()}`,
      userId: 'admin_01',
      role: 'admin',
      category: 'support',
      title: `New Captain Onboarding: ${newCaptain.name}`,
      message: `${newCaptain.vehicleModel} (${newCaptain.vehicleNumber}) awaiting document approval.`,
      isRead: false,
      linkTo: '/admin/captains',
      createdAt: now,
    };

    setState((prev) => ({
      ...prev,
      captains: [newCaptain, ...prev.captains],
      notifications: [adminNotice, ...prev.notifications],
    }));

    const s: AuthSession = { role: 'captain', userId: newCaptain.id, email: newCaptain.email, name: newCaptain.name };
    setSession(s);
    pushToast({
      type: 'success',
      title: 'Onboarding application submitted',
      description: 'Documents are pending Admin review in the Captain Management queue.',
    });
    return { ok: true, data: s };
  };

  const logout = () => {
    setSession(null);
    pushToast({ type: 'info', title: 'Signed out' });
  };

  const createBooking: TatitoContextValue['createBooking'] = (payload, simulateFailure = false) => {
    const cust = state.customers.find((c) => c.id === payload.customerId);
    if (!cust) {
      return { ok: false, error: 'Customer profile not found.' };
    }

    if (!simulateFailure && payload.paymentMethod === 'Wallet' && cust.walletBalance < payload.fare.total) {
      return {
        ok: false,
        error: `Insufficient wallet balance (₹${cust.walletBalance} available, ₹${payload.fare.total} required).`,
      };
    }

    const now = new Date().toISOString();
    const bookingCode = `TAT-${Math.floor(100000 + Math.random() * 900000)}`;
    const rideOtp = String(Math.floor(1000 + Math.random() * 9000));
    const bookingId = `bkg_${Date.now()}`;

    const paymentStatus = simulateFailure
      ? 'Failed'
      : payload.paymentMethod === 'Cash'
      ? 'Pending'
      : 'Successful';

    const bookingStatus: BookingStatus = simulateFailure
      ? 'payment_failed'
      : payload.captainId || state.settings.autoAssignCaptain
      ? 'captain_assigned'
      : 'confirmed';

    const assignedCaptain = payload.captainId
      ? state.captains.find((c) => c.id === payload.captainId)
      : state.settings.autoAssignCaptain
      ? state.captains.find((c) => c.verificationStatus === 'Approved' && c.isOnline)
      : undefined;

    const newBooking: Booking = {
      ...payload,
      id: bookingId,
      bookingCode,
      captainId: assignedCaptain?.id || payload.captainId,
      rideOtp,
      paymentStatus,
      bookingStatus,
      createdAt: now,
      updatedAt: now,
    };

    const paymentRec: PaymentRecord = {
      id: `pay_${Date.now()}`,
      bookingId,
      bookingCode,
      customerId: cust.id,
      amount: payload.fare.total,
      method: payload.paymentMethod,
      status: paymentStatus,
      transactionRef: `SIM-${payload.paymentMethod.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-6)}`,
      createdAt: now,
    };

    setState((prev) => {
      let nextCustomers = prev.customers;
      let nextTxns = prev.transactions;
      let nextCoupons = prev.coupons;

      if (!simulateFailure && payload.paymentMethod === 'Wallet') {
        nextCustomers = prev.customers.map((c) =>
          c.id === cust.id ? { ...c, walletBalance: Math.max(0, c.walletBalance - payload.fare.total) } : c
        );
        nextTxns = [
          {
            id: `txn_${Date.now()}`,
            customerId: cust.id,
            bookingId,
            type: 'debit',
            amount: payload.fare.total,
            title: `Ride Payment — ${bookingCode}`,
            description: `${payload.pickup.address} to ${payload.destination.address}`,
            reference: paymentRec.transactionRef,
            createdAt: now,
          },
          ...prev.transactions,
        ];
      }

      if (!simulateFailure && payload.couponCode) {
        nextCoupons = prev.coupons.map((cp) =>
          cp.code.toUpperCase() === payload.couponCode?.toUpperCase()
            ? { ...cp, usedCount: cp.usedCount + 1 }
            : cp
        );
      }

      const notif: NotificationItem = {
        id: `ntf_${Date.now()}`,
        userId: cust.id,
        role: 'customer',
        category: simulateFailure ? 'payment' : 'booking',
        title: simulateFailure ? `Payment Failed for ${bookingCode}` : `Booking ${bookingCode} Confirmed`,
        message: simulateFailure
          ? 'Simulated payment declined. Retry with another payment method.'
          : `${payload.pickup.address} -> ${payload.destination.address} scheduled for ${payload.pickupDate}.`,
        isRead: false,
        linkTo: simulateFailure ? '/bookings' : `/track/${bookingId}`,
        createdAt: now,
      };

      return {
        ...prev,
        customers: nextCustomers,
        transactions: nextTxns,
        coupons: nextCoupons,
        bookings: [newBooking, ...prev.bookings],
        payments: [paymentRec, ...prev.payments],
        notifications: [notif, ...prev.notifications],
      };
    });

    if (simulateFailure) {
      return { ok: false, error: 'Simulated payment failed. You can retry payment from Checkout or My Bookings.', data: newBooking };
    }

    pushToast({ type: 'success', title: `Booking ${bookingCode} Confirmed`, description: `Share OTP ${rideOtp} with your captain at pickup.` });
    return { ok: true, data: newBooking };
  };

  const retryFailedPayment = (bookingId: string, method: PaymentMethod): ActionResult => {
    const b = state.bookings.find((item) => item.id === bookingId);
    if (!b) return { ok: false, error: 'Booking not found.' };
    if (b.bookingStatus !== 'payment_failed' && b.bookingStatus !== 'pending_payment') {
      return { ok: false, error: 'Payment retry is only allowed for pending or failed payment bookings.' };
    }

    const cust = state.customers.find((c) => c.id === b.customerId);
    if (method === 'Wallet' && (!cust || cust.walletBalance < b.fare.total)) {
      return { ok: false, error: 'Insufficient wallet balance for this payment.' };
    }

    const now = new Date().toISOString();
    const txRef = `SIM-RTY-${Date.now().toString().slice(-6)}`;

    setState((prev) => ({
      ...prev,
      customers:
        method === 'Wallet'
          ? prev.customers.map((c) =>
              c.id === b.customerId ? { ...c, walletBalance: c.walletBalance - b.fare.total } : c
            )
          : prev.customers,
      transactions:
        method === 'Wallet'
          ? [
              {
                id: `txn_${Date.now()}`,
                customerId: b.customerId,
                bookingId: b.id,
                type: 'debit',
                amount: b.fare.total,
                title: `Retry Payment — ${b.bookingCode}`,
                description: `${b.pickup.address} to ${b.destination.address}`,
                reference: txRef,
                createdAt: now,
              },
              ...prev.transactions,
            ]
          : prev.transactions,
      bookings: prev.bookings.map((item) =>
        item.id === bookingId
          ? {
              ...item,
              paymentMethod: method,
              paymentStatus: method === 'Cash' ? 'Pending' : 'Successful',
              bookingStatus: 'confirmed',
              updatedAt: now,
            }
          : item
      ),
      payments: [
        {
          id: `pay_${Date.now()}`,
          bookingId: b.id,
          bookingCode: b.bookingCode,
          customerId: b.customerId,
          amount: b.fare.total,
          method,
          status: method === 'Cash' ? 'Pending' : 'Successful',
          transactionRef: txRef,
          createdAt: now,
        },
        ...prev.payments,
      ],
    }));

    pushToast({ type: 'success', title: `Payment succeeded for ${b.bookingCode}` });
    return { ok: true };
  };

  const updateBookingDetails: TatitoContextValue['updateBookingDetails'] = (bookingId, updates) => {
    const exists = state.bookings.some((b) => b.id === bookingId);
    if (!exists) return { ok: false, error: 'Booking not found.' };
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId ? { ...b, ...updates, updatedAt: now } : b
      ),
    }));
    return { ok: true };
  };

  const cancelBooking = (bookingId: string, reason: string): ActionResult => {
    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking) return { ok: false, error: 'Booking not found.' };

    const check = canCancelBooking(booking);
    if (!check.allowed) {
      return { ok: false, error: check.reason };
    }

    const now = new Date().toISOString();
    const wasPaidOnline = booking.paymentStatus === 'Successful';

    setState((prev) => {
      const nextCustomers = wasPaidOnline
        ? prev.customers.map((c) =>
            c.id === booking.customerId
              ? { ...c, walletBalance: c.walletBalance + booking.fare.total }
              : c
          )
        : prev.customers;

      const nextTransactions = wasPaidOnline
        ? [
            {
              id: `txn_${Date.now()}`,
              customerId: booking.customerId,
              bookingId: booking.id,
              type: 'refund' as const,
              amount: booking.fare.total,
              title: `Refund — ${booking.bookingCode}`,
              description: reason || 'Booking cancelled by user',
              reference: `REF-${booking.bookingCode}`,
              createdAt: now,
            },
            ...prev.transactions,
          ]
        : prev.transactions;

      const notif: NotificationItem = {
        id: `ntf_${Date.now()}`,
        userId: booking.customerId,
        role: 'customer',
        category: wasPaidOnline ? 'refund' : 'booking',
        title: `Booking ${booking.bookingCode} Cancelled`,
        message: wasPaidOnline
          ? `₹${booking.fare.total} has been refunded to your Tatito Wallet.`
          : 'Your booking has been cancelled.',
        isRead: false,
        linkTo: '/wallet',
        createdAt: now,
      };

      return {
        ...prev,
        customers: nextCustomers,
        transactions: nextTransactions,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                bookingStatus: 'cancelled',
                paymentStatus: wasPaidOnline ? 'Refunded' : b.paymentStatus,
                cancellationReason: reason || 'Cancelled by customer',
                updatedAt: now,
              }
            : b
        ),
        payments: prev.payments.map((p) =>
          p.bookingId === bookingId && p.status === 'Successful' ? { ...p, status: 'Refunded' } : p
        ),
        notifications: [notif, ...prev.notifications],
      };
    });

    pushToast({
      type: 'info',
      title: `Booking ${booking.bookingCode} cancelled`,
      description: wasPaidOnline ? `₹${booking.fare.total} refunded to Tatito Wallet.` : undefined,
    });
    return { ok: true };
  };

  const updateBookingStatus = (
    bookingId: string,
    nextStatus: BookingStatus,
    otpInput?: string
  ): ActionResult => {
    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking) return { ok: false, error: 'Booking not found.' };

    const transition = validateBookingTransition(booking.bookingStatus, nextStatus);
    if (!transition.valid) {
      return { ok: false, error: transition.reason };
    }

    if (booking.bookingStatus === 'arrived' && nextStatus === 'in_progress' && otpInput !== undefined) {
      if (otpInput.trim() !== booking.rideOtp) {
        return { ok: false, error: `Invalid Ride OTP. Use customer OTP "${booking.rideOtp}".` };
      }
    }

    const now = new Date().toISOString();
    setState((prev) => {
      const nextBookings = prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              bookingStatus: nextStatus,
              paymentStatus: nextStatus === 'completed' ? 'Successful' : b.paymentStatus,
              updatedAt: now,
            }
          : b
      );

      const nextCaptains =
        nextStatus === 'completed' && booking.captainId
          ? prev.captains.map((c) =>
              c.id === booking.captainId ? { ...c, totalRides: c.totalRides + 1 } : c
            )
          : prev.captains;

      const notif: NotificationItem = {
        id: `ntf_${Date.now()}`,
        userId: booking.customerId,
        role: 'customer',
        category: 'ride',
        title: `${booking.bookingCode}: ${formatStatusLabel(nextStatus)}`,
        message:
          nextStatus === 'completed'
            ? 'Your ride is complete. View invoice or submit a rating in My Bookings.'
            : `Ride status updated to ${formatStatusLabel(nextStatus)}.`,
        isRead: false,
        linkTo: `/track/${booking.id}`,
        createdAt: now,
      };

      return {
        ...prev,
        bookings: nextBookings,
        captains: nextCaptains,
        notifications: [notif, ...prev.notifications],
      };
    });

    pushToast({ type: 'success', title: `Ride updated: ${formatStatusLabel(nextStatus)}` });
    return { ok: true };
  };

  const addWalletFunds = (amount: number, methodLabel: string): ActionResult => {
    if (!Number.isFinite(amount) || amount < 50 || amount > 50000) {
      return { ok: false, error: 'Enter an amount between ₹50 and ₹50,000.' };
    }
    const cust = currentCustomer;
    const now = new Date().toISOString();
    const txn: WalletTransaction = {
      id: `txn_${Date.now()}`,
      customerId: cust.id,
      type: 'credit',
      amount: Math.round(amount),
      title: `Wallet Top-up (${methodLabel})`,
      description: 'Simulated funds added to Tatito Wallet',
      reference: `SIM-WLT-${Date.now().toString().slice(-6)}`,
      createdAt: now,
    };

    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === cust.id ? { ...c, walletBalance: c.walletBalance + Math.round(amount) } : c
      ),
      transactions: [txn, ...prev.transactions],
    }));

    pushToast({ type: 'success', title: `₹${Math.round(amount)} added to wallet` });
    return { ok: true };
  };

  const updateCustomerProfile = (customerId: string, updates: Partial<Customer>): ActionResult => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => (c.id === customerId ? { ...c, ...updates } : c)),
    }));
    pushToast({ type: 'success', title: 'Profile changes saved locally' });
    return { ok: true };
  };

  const submitRideReview = (payload: { bookingId: string; rating: number; comment: string }): ActionResult => {
    const booking = state.bookings.find((b) => b.id === payload.bookingId);
    if (!booking) return { ok: false, error: 'Booking not found.' };

    const already = state.reviews.some((r) => r.bookingId === payload.bookingId);
    const check = canReviewBooking(booking, already);
    if (!check.allowed) {
      return { ok: false, error: check.reason };
    }

    const rev: Review = {
      id: `rev_${Date.now()}`,
      bookingId: booking.id,
      customerId: booking.customerId,
      captainId: booking.captainId || state.captains[0].id,
      vehicleId: booking.vehicleId,
      rating: payload.rating,
      comment: payload.comment.trim() || 'Great ride experience.',
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      reviews: [rev, ...prev.reviews],
    }));

    pushToast({ type: 'success', title: 'Thank you for your review' });
    return { ok: true };
  };

  const toggleCaptainOnline = (captainId: string) => {
    setState((prev) => ({
      ...prev,
      captains: prev.captains.map((c) => (c.id === captainId ? { ...c, isOnline: !c.isOnline } : c)),
    }));
  };

  const acceptRideAsCaptain = (bookingId: string, captainId: string): ActionResult => {
    const captain = state.captains.find((c) => c.id === captainId);
    if (!captain) return { ok: false, error: 'Captain not found.' };
    if (captain.verificationStatus !== 'Approved') {
      return { ok: false, error: 'Your onboarding documents must be approved by Admin before accepting rides.' };
    }

    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking) return { ok: false, error: 'Ride request not found.' };

    const check = canAcceptRide(booking);
    if (!check.allowed) {
      return { ok: false, error: check.reason };
    }

    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? { ...b, captainId, bookingStatus: 'captain_assigned', updatedAt: now }
          : b
      ),
      notifications: [
        {
          id: `ntf_${Date.now()}`,
          userId: booking.customerId,
          role: 'customer',
          category: 'ride',
          title: `Captain ${captain.name} Assigned`,
          message: `${captain.vehicleModel} (${captain.vehicleNumber}) accepted booking ${booking.bookingCode}.`,
          isRead: false,
          linkTo: `/track/${booking.id}`,
          createdAt: now,
        },
        ...prev.notifications,
      ],
    }));

    pushToast({ type: 'success', title: `Accepted ride ${booking.bookingCode}` });
    return { ok: true };
  };

  const rejectRideAsCaptain = (bookingId: string) => {
    setRejectedRideIds((prev) => (prev.includes(bookingId) ? prev : [...prev, bookingId]));
    pushToast({ type: 'info', title: 'Ride request declined' });
  };

  const uploadCaptainDocument: TatitoContextValue['uploadCaptainDocument'] = (
    captainId,
    docType,
    docNumber,
    fileName,
    expiryDate
  ) => {
    if (!docNumber.trim() || !fileName.trim()) {
      return { ok: false, error: 'Document number and file name are required.' };
    }
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      captains: prev.captains.map((cap) => {
        if (cap.id !== captainId) return cap;
        const existing = cap.documents.find((d) => d.type === docType);
        const updatedDoc: CaptainDocument = {
          id: existing?.id || `doc_${Date.now()}`,
          type: docType,
          documentNumber: docNumber.trim(),
          fileName: fileName.trim(),
          expiryDate: expiryDate || '2030-12-31',
          status: 'Pending',
          uploadedAt: now,
        };
        const docs = existing
          ? cap.documents.map((d) => (d.type === docType ? updatedDoc : d))
          : [...cap.documents, updatedDoc];
        return { ...cap, documents: docs };
      }),
    }));

    pushToast({ type: 'success', title: `${docType} uploaded (Pending verification)` });
    return { ok: true };
  };

  const updateCaptainProfile = (captainId: string, updates: Partial<Captain>): ActionResult => {
    setState((prev) => ({
      ...prev,
      captains: prev.captains.map((c) => (c.id === captainId ? { ...c, ...updates } : c)),
    }));
    pushToast({ type: 'success', title: 'Captain profile saved' });
    return { ok: true };
  };

  const requestCaptainPayout = (captainId: string, amount: number): ActionResult => {
    if (!Number.isFinite(amount) || amount < 500) {
      return { ok: false, error: 'Minimum simulated payout request is ₹500.' };
    }
    const now = new Date().toISOString();
    const payout: PayoutRecord = {
      id: `payo_${Date.now()}`,
      captainId,
      grossEarnings: Math.round(amount * 1.25),
      commissionDeducted: Math.round(amount * 0.25),
      bonuses: 0,
      deductions: 0,
      netPayable: Math.round(amount),
      requestedAmount: Math.round(amount),
      status: 'Pending',
      periodLabel: 'On-Demand Request',
      requestedAt: now,
    };

    setState((prev) => ({
      ...prev,
      payouts: [payout, ...prev.payouts],
    }));

    pushToast({ type: 'success', title: `Payout request for ₹${Math.round(amount)} submitted` });
    return { ok: true };
  };

  const markNotificationRead = (notificationId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n)),
    }));
  };

  const markAllNotificationsRead = (role: UserRole) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.role === role ? { ...n, isRead: true } : n)),
    }));
  };

  const createSupportTicket: TatitoContextValue['createSupportTicket'] = (payload) => {
    if (!payload.subject.trim() || !payload.message.trim()) {
      return { ok: false, error: 'Subject and description are required.' };
    }
    const now = new Date().toISOString();
    const actor = payload.userRole === 'captain' ? currentCaptain : currentCustomer;
    const tkt: SupportTicket = {
      id: `tkt_${Date.now()}`,
      ticketCode: `SUP-${Math.floor(3100 + Math.random() * 6800)}`,
      userId: actor.id,
      userRole: payload.userRole,
      userName: actor.name,
      subject: payload.subject.trim(),
      category: payload.category,
      priority: payload.priority,
      status: 'Open',
      assignedTo: 'Operations Desk',
      bookingCode: payload.bookingCode,
      messages: [
        {
          id: `msg_${Date.now()}`,
          senderRole: payload.userRole,
          senderName: actor.name,
          message: payload.message.trim(),
          sentAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    setState((prev) => ({
      ...prev,
      tickets: [tkt, ...prev.tickets],
    }));

    pushToast({ type: 'success', title: `Ticket ${tkt.ticketCode} created` });
    return { ok: true, data: tkt };
  };

  const replySupportTicket = (
    ticketId: string,
    senderRole: UserRole,
    senderName: string,
    message: string
  ): ActionResult => {
    if (!message.trim()) return { ok: false, error: 'Message cannot be empty.' };
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: senderRole === 'admin' && t.status === 'Open' ? 'In Progress' : t.status,
              messages: [
                ...t.messages,
                {
                  id: `msg_${Date.now()}`,
                  senderRole,
                  senderName,
                  message: message.trim(),
                  sentAt: now,
                },
              ],
              updatedAt: now,
            }
          : t
      ),
    }));
    return { ok: true };
  };

  const updateTicketStatus = (ticketId: string, status: SupportTicket['status']) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId ? { ...t, status, updatedAt: new Date().toISOString() } : t
      ),
    }));
    pushToast({ type: 'info', title: `Ticket marked ${status}` });
  };

  const toggleCustomerAccountStatus = (customerId: string) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId ? { ...c, status: c.status === 'Active' ? 'Inactive' : 'Active' } : c
      ),
    }));
    pushToast({ type: 'info', title: 'Customer account status updated' });
  };

  const updateCaptainStatusAdmin = (
    captainId: string,
    verificationStatus: Captain['verificationStatus'],
    accountStatus?: Captain['accountStatus']
  ) => {
    setState((prev) => ({
      ...prev,
      captains: prev.captains.map((c) =>
        c.id === captainId
          ? {
              ...c,
              verificationStatus,
              accountStatus: accountStatus ?? c.accountStatus,
            }
          : c
      ),
    }));
    pushToast({ type: 'success', title: `Captain verification updated to ${verificationStatus}` });
  };

  const reviewCaptainDocumentAdmin = (
    captainId: string,
    docId: string,
    status: DocumentStatus,
    rejectionReason?: string
  ) => {
    setState((prev) => ({
      ...prev,
      captains: prev.captains.map((c) => {
        if (c.id !== captainId) return c;
        return {
          ...c,
          documents: c.documents.map((d) =>
            d.id === docId ? { ...d, status, rejectionReason: status === 'Rejected' ? rejectionReason : undefined } : d
          ),
        };
      }),
    }));
    pushToast({ type: 'info', title: `Document marked ${status}` });
  };

  const upsertServiceAdmin = (service: ServiceConfig) => {
    setState((prev) => {
      const exists = prev.services.some((s) => s.id === service.id);
      return {
        ...prev,
        services: exists
          ? prev.services.map((s) => (s.id === service.id ? service : s))
          : [...prev.services, service],
      };
    });
    pushToast({ type: 'success', title: `Service "${service.name}" updated` });
  };

  const upsertVehicleAdmin = (vehicle: Vehicle) => {
    setState((prev) => {
      const exists = prev.vehicles.some((v) => v.id === vehicle.id);
      return {
        ...prev,
        vehicles: exists
          ? prev.vehicles.map((v) => (v.id === vehicle.id ? vehicle : v))
          : [vehicle, ...prev.vehicles],
      };
    });
    pushToast({ type: 'success', title: `Vehicle "${vehicle.name}" saved` });
  };

  const upsertZoneAdmin = (zone: Zone) => {
    setState((prev) => {
      const exists = prev.zones.some((z) => z.id === zone.id);
      return {
        ...prev,
        zones: exists ? prev.zones.map((z) => (z.id === zone.id ? zone : z)) : [zone, ...prev.zones],
      };
    });
    pushToast({ type: 'success', title: `Zone "${zone.name}" saved` });
  };

  const updatePricingRuleAdmin = (rule: PricingRule) => {
    setState((prev) => ({
      ...prev,
      pricingRules: prev.pricingRules.map((r) => (r.id === rule.id ? rule : r)),
    }));
    pushToast({ type: 'success', title: `Pricing rule updated (${rule.serviceType} · ${rule.vehicleCategory})` });
  };

  const upsertCouponAdmin = (coupon: Coupon) => {
    setState((prev) => {
      const exists = prev.coupons.some((c) => c.id === coupon.id);
      return {
        ...prev,
        coupons: exists
          ? prev.coupons.map((c) => (c.id === coupon.id ? coupon : c))
          : [coupon, ...prev.coupons],
      };
    });
    pushToast({ type: 'success', title: `Coupon "${coupon.code}" saved` });
  };

  const deleteCouponAdmin = (couponId: string) => {
    setState((prev) => ({
      ...prev,
      coupons: prev.coupons.filter((c) => c.id !== couponId),
    }));
    pushToast({ type: 'info', title: 'Coupon removed' });
  };

  const processPayoutAdmin = (payoutId: string, decision: 'Paid' | 'Rejected') => {
    setState((prev) => ({
      ...prev,
      payouts: prev.payouts.map((p) =>
        p.id === payoutId
          ? { ...p, status: decision, processedAt: new Date().toISOString() }
          : p
      ),
    }));
    pushToast({ type: 'success', title: `Payout marked ${decision}` });
  };

  const updateCmsAdmin = (cms: CmsContent) => {
    setState((prev) => ({ ...prev, cms }));
    pushToast({ type: 'success', title: 'CMS content updated across platform' });
  };

  const updateSettingsAdmin = (settings: PlatformSettings) => {
    setState((prev) => ({ ...prev, settings }));
    pushToast({ type: 'success', title: 'Platform configuration saved' });
  };

  return (
    <TatitoContext.Provider
      value={{
        ...state,
        session,
        currentCustomer,
        currentCaptain,
        searchCriteria,
        activeBookingTab,
        toasts,
        rejectedRideIds,
        setSearchCriteria,
        selectBookingTab,
        pushToast,
        dismissToast,
        resetDemoData,
        loginDemoRole,
        loginWithCredentials,
        loginWithPhone,
        registerCustomer,
        registerCaptainOnboarding,
        logout,
        createBooking,
        retryFailedPayment,
        cancelBooking,
        updateBookingStatus,
        updateBookingDetails,
        addWalletFunds,
        updateCustomerProfile,
        submitRideReview,
        toggleCaptainOnline,
        acceptRideAsCaptain,
        rejectRideAsCaptain,
        uploadCaptainDocument,
        updateCaptainProfile,
        requestCaptainPayout,
        markNotificationRead,
        markAllNotificationsRead,
        createSupportTicket,
        replySupportTicket,
        updateTicketStatus,
        toggleCustomerAccountStatus,
        updateCaptainStatusAdmin,
        reviewCaptainDocumentAdmin,
        upsertServiceAdmin,
        upsertVehicleAdmin,
        upsertZoneAdmin,
        updatePricingRuleAdmin,
        upsertCouponAdmin,
        deleteCouponAdmin,
        processPayoutAdmin,
        updateCmsAdmin,
        updateSettingsAdmin,
      }}
    >
      {children}
    </TatitoContext.Provider>
  );
};

export function useTatito(): TatitoContextValue {
  const ctx = useContext(TatitoContext);
  if (!ctx) throw new Error('useTatito must be used inside TatitoProvider');
  return ctx;
}
