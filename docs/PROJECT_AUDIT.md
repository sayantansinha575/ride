# Tatito Ride — Phase 0 Project Audit (`docs/PROJECT_AUDIT.md`)

**Audit Scope:** Full inspection of the legacy **Vegam** multi-application archive (`/public/assets/aistudio/*`) and the target AI Studio React + Vite + TypeScript workspace (`/`).  
**Roadmap Phase:** Phase 0 Complete — Strictly Frontend-Only Phase (No Backend Integration).

---

## 1. Repository & Workspace Inventory

### 1.1 Legacy Archive (`/public/assets/aistudio/*`)
1. **Customer & Captain Website (`website/`)** — React + `react-router-dom` SPA (`App_50eaebe4.js`, `Header_8aceb6e0.js`, `Footer_1de571e4.js`, 19+ pages across public, auth, customer dashboard, and captain portals).
2. **Admin Dashboard (`admin/`)** — React + `react-router-dom` SPA (`App_0f008e75.js`, `AdminLayout_656a90ee.js`, `Dashboard_4e2a989f.js`, `AllAdminPages_9b7014dd.js`, plus individual page modules).
3. **Customer Mobile App (`app-customer/`)** — React Native + `@react-navigation/stack` & `bottom-tabs` (`AppNavigator_c3611b4d.js`, 11 screen files).
4. **Captain Mobile App (`app-captain/`)** — React Native + `@react-navigation/stack` & `bottom-tabs` (`CaptainNavigator_0312b47b.js`, 11 screen files).
5. **Backend (`backend/`)** — Express + Mongoose + Socket.IO + JWT + Firebase Admin + Razorpay/Stripe + Cloudinary + Brevo (`server_41a1962d.js`, 16 models, 13 controllers). **Excluded from execution during the Frontend-Only phase per Master Prompt Rule 3.**
6. **Documentation (`docs/`)** — `VEGAM_MASTER_PLAN_922bcaa2.md`, `LOCAL_SETUP_STEP_BY_STEP_c0455bcf.md`, `SETUP_AND_DEPLOY_1b559ac8.md`, and `MASTER_PROMT_d506826d.txt`.

### 1.2 Target AI Studio Workspace (`/`)
- React 19 (`^19.0.1`), Vite 8 (`^8.3.0`), Tailwind CSS v4 (`@tailwindcss/vite@^4.3.3`), TypeScript (`^7.0.2`), `lucide-react@^0.546.0`, `motion@^12.23.24`.
- `src/App.tsx` was an empty placeholder; `metadata.json` and `index.html` contained default AI Studio boilerplate.

---

## 2. Existing Features (Verified in Legacy Code)

- **Customer Website Routes:** `/`, `/services`, `/about`, `/contact`, `/terms`, `/privacy`, `/help`, `/login`, `/dashboard`, `/book`, `/track/:id`, `/history`, `/wallet`, `/profile`, `/support`.
- **Captain Website Routes:** `/captain`, `/captain/register`, `/captain/terms`, `/captain/login`, `/captain/dashboard`, `/captain/rides`, `/captain/earnings`, `/captain/documents`, `/captain/profile`, `/captain/support`.
- **Admin Dashboard Routes:** `/login`, `/`, `/customers`, `/customers/:id`, `/captains`, `/captains/:id`, `/rides`, `/services`, `/zones`, `/payments`, `/payments/revenue`, `/payments/payouts`, `/support`, `/support/:id`, `/cms`, `/settings`, `/settings/admins`.
- **Customer & Captain Auth Contexts:** Role separation (`user` vs `captain` vs `admin`) backed by local storage.
- **Core Concept & Service Catalogue:** Bike, Auto, Cab Economy/Premium/SUV, Airport Transfers, Outstation, Hourly Rentals, Parcel/Goods/Shifting referenced across `VEGAM_MASTER_PLAN.md` and controllers.

---

## 3. Partially Implemented Features

1. **Booking Flow (`BookingPage_3573ec88.js`):** Has a basic 4-step local flow (Service -> Pickup/Drop + distance slider -> Confirm -> Razorpay component), but lacks a MakeMyTrip-style homepage search widget, dedicated Search Results page with multi-facet filtering & sorting, Vehicle Details page, passenger/trip details form, dynamic service-specific fields (Local / Outstation / Airport / Hourly Rental), coupon application, transparent tax/fee breakdown, and Wallet/UPI/Card/Cash mock payment simulation.
2. **Captain Dashboard & Ride Workflow (`CaptainDashboard_fad06b5f.js`):** Displays stats, online toggle, and an incoming-ride popup, but the Active Ride action buttons (`Arrived`, `Start Ride`, `Complete`) have no click handlers or state-transition validation on the web portal, and Earnings charts/payout request simulation are incomplete.
3. **Admin Dashboard (`Dashboard_4e2a989f.js`, `AllAdminPages_9b7014dd.js`):** Basic grid listings exist for Customers, Rides, Services, Payments, Captain Detail, Revenue Report, Payouts, Settings, and Admin Users, but lack unified filtering/sorting/pagination, CSV export, Vehicle Management, Coupon Creation/Editing, live Pricing Rules linked to customer fare calculation, and functional Zone/Customer Detail management.
4. **Customer Dashboard Pages:** Wallet, History, Profile, Support, and Tracking exist as separate pages tied directly to live API calls; Notification center and post-ride Reviews restricted to completed bookings need unified implementation.

---

## 4. Missing Features (Required by Master Prompt)

1. **Unified Tatito Ride Design System & Light Editorial Travel UI:** Replace the `#0d0d0d` / `#FFD700` dark-only inline-styled UI and emoji iconography with a cohesive, responsive, MakeMyTrip-inspired transportation booking design system using proper icons (`lucide-react`), accessible contrast, and structured typography.
2. **Centralized Mock Data, Mock Services & State Persistence (`localStorage`):** Relational datasets (`customers`, `captains`, `vehicles`, `services`, `locations`, `zones`, `pricing`, `bookings`, `payments`, `transactions`, `coupons`, `notifications`, `reviews`, `support`, `payouts`, `cms`, `settings`) with a **Reset Demo Data** capability.
3. **Demo Authentication & Role Switcher:** Frictionless mock sign-in (`customer@tatito.demo`, `captain@tatito.demo`, `admin@tatito.demo` / `demo123`) plus interactive registration simulation and protected routes without backend calls.
4. **Validated Booking State Machine:** Enforced transitions across `draft` -> `pending_payment` -> `confirmed` -> `captain_assigned` -> `captain_arriving` -> `arrived` -> `in_progress` -> `completed` (plus `cancelled` / `payment_failed`) shared across Customer, Captain, Admin, and Mobile views.
5. **Configurable Pricing Engine:** Single source of truth (`Subtotal = Base + Distance + Time + Additional`, minus valid `Discount`, plus `Tax`) dynamically reflecting Admin pricing rule updates across all customer and mobile fare quotes.
6. **Search Results & Vehicle Details Pages:** Service-specific search parameters, faceted filtering (category, price, seating, AC, rating, availability), sorting (Recommended, Lowest Price, Highest Rating, Fastest Pickup), and detailed vehicle specification/policy view.
7. **Admin Vehicle Management, Coupon CRUD, Zone Pricing & CSV Export:** Complete operational CRUD wired directly into the shared store.
8. **Interactive Customer & Captain Mobile App Experiences:** Full mobile-native screens replacing stubbed screens, accessible directly in the unified frontend demo alongside Customer, Captain, and Admin web portals.

---

## 5. Broken Features & Technical Problems Found

1. **Hardcoded Localhost API Dependency:** Almost every page (`BookingPage.js`, `CaptainDashboard.js`, `AllAdminPages.js`) hardcodes `const API = 'http://localhost:5000'` and fails silently or breaks when no backend is running.
2. **Stubbed Mobile Screens:** `BookingScreen_bc92b11d.js` (and sibling stub screens in `app-customer` and `app-captain`) literally render `"Screen content loads here"` with no interactive flows.
3. **Browser Native Alerts & Mixed Languages:** `AllAdminPages.js` and `ActiveRideScreen.js` rely on `window.confirm(...)`, `Alert.alert(...)`, and mixed Telugu/English strings (`"locations enter చెయ్యి"`, `"process చేయాలా?"`) unsuitable for a unified commercial UI.
4. **Duplicate & Monolithic Admin Files:** `AllAdminPages_9b7014dd.js` defines `Customers`, `Rides`, `Services`, `Payments`, `CaptainDetail`, `RevenueReport`, `Payouts`, `Settings`, `AdminUsers`, plus stubbed `CustomerDetail` and `Zones` alongside separate files (`Zones_7d3aa47e.js`, `Customers_20525c3d.js`, etc.) creating import confusion (`require('../utils/api')` inside React browser bundles).
5. **Legacy VEGAM Branding & Storage Keys:** `"Vegam"`, `"వ"`, `"VEGAM1"`, `vegam_token`, `vegam_user`, `vegam_captain`, `vegam_role`, `vegam_admin_token` must be migrated to **Tatito Ride** (`TAT-...` booking codes, `tatito_*` storage keys).
6. **Excessive Inline Styles & Emojis:** Nearly all components duplicate raw `style={{...}}` objects and use raw Unicode emojis instead of design tokens and vector icons.
7. **Live Tracking / Payment Claims:** Legacy components import `RazorpayCheckout` and geolocation polling; during the frontend phase these must be clearly labeled simulated checkout and simulated route visualization.

---

## 6. Recommended Implementation Order

1. **Phase 1 — Foundation:** Design system (`src/index.css`, shared UI primitives), TypeScript domain types (`src/types/tatito.ts`), relational mock data (`src/mock/*`), configurable pricing & booking state-machine engines, mock service layer (`src/services/mock/*`), and reactive `localStorage`-backed global store (`src/store/TatitoContext.tsx`) with demo reset.
2. **Phase 2 — Customer Website:** Editorial MakeMyTrip-inspired Homepage with dynamic 4-service Search Widget (Local Ride, Outstation, Airport Transfer, Hourly Rental), Search Results with filters/sorting, Vehicle Details, 8-step Booking & Simulated Payment Journey, and full Customer Dashboard (Overview, My Bookings, Simulated Route Tracking, Wallet, Profile, Notifications, Reviews, Support + Mock Chat).
3. **Phase 3 — Captain Website:** Multi-step Onboarding/Registration, Captain Dashboard, Online/Offline Availability toggle, Ride Requests Accept/Reject, 7-step Validated Active Ride workflow, Earnings charts, Payouts, Documents management, Profile, and Support.
4. **Phase 4 — Admin Dashboard:** Responsive sidebar/topbar Admin Console with Overview KPIs & charts synced to live store data, Customer Management, Captain Verification & Document Review, Rides & Status Management, Services, Vehicles, Zones, Pricing Rules, Coupons CRUD, Payments, Revenue & CSV Reports, Payout Approvals, Support Replies, CMS Editor, and Platform Settings.
5. **Phases 5 & 6 — Customer & Captain Mobile Experiences:** Dedicated touch-ergonomic mobile-native apps (`/mobile/customer` and `/mobile/captain`) implementing all required tabs/stack flows on the exact same Tatito Ride store, pricing engine, and state machine.
6. **Phases 7 & 8 — Verification & Client Approval Gate:** Full TypeScript + Vite production build checks, interactive end-to-end journey verification, and clean handoff at the Client Approval Gate (no backend work).
