# VEGAM — SETUP & DEPLOYMENT GUIDE

## FOLDER STRUCTURE (complete)

vegam/
├── backend/           API server (Node.js + Express + MongoDB)
├── website/           Customer + Captain website (React)
├── admin/             Admin panel (React, role-based)
├── app-customer/      Customer mobile app (React Native)
├── app-captain/       Captain mobile app (React Native)
└── docs/              All documentation

---

## STEP 1 — ACCOUNTS TO CREATE (one time)

1. MongoDB Atlas         → mongodb.com/atlas       (free tier)
2. Cloudinary            → cloudinary.com           (free tier)
3. Brevo                 → brevo.com                (free 300 emails/day)
4. Firebase              → console.firebase.google.com
5. Google Cloud          → console.cloud.google.com (Maps API key)
6. Razorpay              → razorpay.com             (India payments)
7. Stripe                → stripe.com               (global payments)
8. Hostinger             → hostinger.in             (deployment)

---

## STEP 2 — BACKEND SETUP (CMD)

cd vegam/backend
npm install
cp .env.example .env
(Fill all values in .env)
npm run dev

Test: Open http://localhost:5000 → should show "Vegam API running"

---

## STEP 3 — SEED DEFAULT DATA

After backend is running, call these once in browser or Postman:
POST http://localhost:5000/api/admin/cms/seed          (seeds CMS content)
POST http://localhost:5000/api/admin/services/seed     (seeds 12 services)

---

## STEP 4 — CREATE FIRST SUPER ADMIN

Open MongoDB Atlas → your database → adminusers collection
Or run this in backend/config/seed.js:

const AdminUser = require('./models/AdminUser');
await AdminUser.create({
  name: 'Super Admin',
  email: 'admin@vegam.app',
  password: 'your_strong_password',
  role: 'super_admin'
});

---

## STEP 5 — WEBSITE SETUP (CMD)

cd vegam/website
npm install
Create .env file:
  REACT_APP_API_URL=http://localhost:5000/api
  REACT_APP_SOCKET_URL=http://localhost:5000
npm start

---

## STEP 6 — ADMIN PANEL SETUP (CMD)

cd vegam/admin
npm install
Create .env file:
  REACT_APP_API_URL=http://localhost:5000/api
  REACT_APP_SOCKET_URL=http://localhost:5000
npm start (runs on port 3001)

---

## STEP 7 — DEPLOY TO HOSTINGER

### Backend (Node.js hosting or VPS)
cd vegam/backend
npm install
Set environment: NODE_ENV=production
Point domain: api.vegam.app → backend port

### Website (Static hosting)
cd vegam/website
REACT_APP_API_URL=https://api.vegam.app/api npm run build
Upload build/ folder to Hostinger public_html

### Admin Panel
cd vegam/admin
REACT_APP_API_URL=https://api.vegam.app/api npm run build
Upload build/ folder to Hostinger admin subdomain

---

## STEP 8 — MOBILE APP (React Native)

### Prerequisites
- Install Node.js, React Native CLI
- Android: Install Android Studio + SDK
- iOS: Mac + Xcode (for iOS only)

### Customer App
cd vegam/app-customer
npm install
(Edit src/utils/api.js — change API_URL to https://api.vegam.app/api)
npx react-native run-android

### Captain App
cd vegam/app-captain
npm install
(Edit src/utils/api.js — change API_URL to https://api.vegam.app/api)
npx react-native run-android

---

## GOOGLE PLAY STORE (Android)

1. Build release APK:
   cd vegam/app-customer/android
   ./gradlew assembleRelease

2. Go to: play.google.com/console
3. Create app → Fill details → Upload APK
4. Required:
   - App icon: 512x512 PNG
   - Feature graphic: 1024x500 PNG
   - Screenshots: at least 2 phone screenshots
   - Short description (80 chars)
   - Full description (4000 chars)
   - Privacy policy URL: https://vegam.app/privacy
5. Fee: $25 USD one-time
6. Review: 3-7 days

Do same for app-captain.

---

## APPLE APP STORE (iOS)

1. Enroll at: developer.apple.com ($99/year)
2. Build in Xcode (Mac required)
3. Submit via appstoreconnect.apple.com
4. Required:
   - App icon: 1024x1024 PNG
   - Screenshots for iPhone 6.5 inch
   - Privacy policy URL
5. Review: 1-3 days

---

## COMMUNICATION SETUP (No SIM Needed)

### Email (Brevo)
- Login at app.brevo.com
- Go to SMTP & API → Generate SMTP key
- Fill in backend .env:
  BREVO_SMTP_USER=your_login_email
  BREVO_SMTP_PASS=xsmtpkey...

### AI Chatbot (Claude API)
- Login at console.anthropic.com
- Create API key
- Fill in backend .env: CLAUDE_API_KEY=sk-ant-...

### WebRTC Calls (browser-to-browser)
- Already configured with Google STUN server (free)
- For production, add TURN server (coturn or Twilio)

### Live Chat
- Already built with Socket.io
- Admin panel → Support → Live Agent Panel
- All from browser, no SIM needed

---

## ALL FEATURES COMPLETE

Backend:
  - 15 MongoDB schemas
  - Auth (Firebase OTP + JWT)
  - All 60+ API routes
  - Socket.io (real-time rides + chat)
  - WebRTC signaling
  - Cloudinary uploads
  - Brevo email
  - Razorpay + Stripe payments
  - Claude AI chatbot

Website:
  - Homepage (CMS powered)
  - All services pages
  - Customer dashboard (rides, wallet, history, profile, support)
  - Captain pages (landing, register, dashboard, earnings, docs)
  - Contact form → admin inbox
  - AI chatbot widget (every page)
  - Live chat widget
  - WebRTC voice + video calls

Admin Panel:
  - Login with role-based access (5 roles)
  - Dashboard with live stats
  - Customer management
  - Captain management (approve/reject/suspend)
  - Ride management
  - Service + zone management
  - Payment + refunds
  - Revenue reports
  - CMS editor (all website content)
  - Support tickets inbox
  - Live agent chat panel
  - WebRTC calls to customers
  - Admin reply → auto email via Brevo

Customer Mobile App (React Native):
  - Firebase OTP login
  - Service selection + booking
  - Real-time tracking
  - Payments (Razorpay + wallet)
  - Ride history
  - Wallet
  - Support + live chat

Captain Mobile App (React Native):
  - Firebase OTP login
  - Online/offline toggle
  - Incoming ride requests (30s accept window)
  - Active ride flow (arrived → OTP → start → complete)
  - Live location sharing
  - Earnings dashboard
  - Document upload
  - Support

Play Store + App Store:
  - Complete registration instructions above

---

BUILT BY: Vegam Development
CONTACT: support@vegam.app
