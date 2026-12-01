# VEGAM Master Plan

## Services
Bike taxi, Auto, E-rickshaw, Cycle taxi, Cab (economy/premium/luxury),
Shared rides, Mini truck, Tempo/goods, Intercity, Outstation, Airport transfer,
Home shifting, Labour help, Parcel delivery, Storage pickup

## User Roles
Customer, Captain (driver), Labour partner, Transport partner,
Business account, Admin Super, Admin Support, Admin Finance,
Admin Operations, Admin CMS

## Tech Stack
Backend:   Node.js + Express.js
Database:  MongoDB Atlas
Storage:   Cloudinary
Email:     Brevo SMTP (web — no SIM needed)
Auth:      Firebase OTP + JWT
Realtime:  Socket.io (tracking + chat)
Maps:      Google Maps API
Payments:  Razorpay (India) + Stripe (global)
Chat:      Tawk.to or Crisp (free, web embed)
AI Chat:   Claude API or OpenAI
Frontend:  React.js + Tailwind CSS
Mobile:    React Native (Phase 2)

## Admin Panel Sections
1. Dashboard        — live rides, revenue, stats
2. Customers        — profiles, history, block/unblock
3. Captains         — approvals, docs, earnings, ratings
4. Rides            — live map, all bookings, cancel/refund
5. Services         — enable/disable, pricing per km, surge
6. Payments         — transactions, payouts, refunds, reports
7. CMS              — homepage, banners, pages, footer, SEO
8. Support          — live chat, AI bot, tickets, email replies
9. Settings         — zones, notifications, admin users, API keys

## Customer Website Pages
Home, Services, Book, Track, About, Contact, Careers, Blog,
Terms, Privacy, Help, Login, Signup, Dashboard, History,
Wallet, Profile, Support

## Captain Website Pages
Captain Landing, Register (multi-step + docs upload), Captain Terms,
Dashboard, Rides, Earnings, Documents, Profile, Support

## Footer (every page)
Company | Services | Cities | For Captains | Legal | Social | App Download

## Communication — All Web, No SIM
Email: Brevo SMTP — booking confirmations, OTP backup, approvals, replies
Chat: Tawk.to or Crisp — admin manages from browser
AI Bot: handles FAQs, escalates to human
Contact form: goes to admin support inbox, replied via Brevo
VoIP: Twilio or Exotel for call support (future phase)

## MongoDB Schemas (15)
1. User           2. Captain        3. Vehicle
4. Ride/Booking   5. Service        6. Zone/City
7. Payment        8. Payout         9. SupportTicket
10. ChatMessage   11. CmsContent    12. Notification
13. Review        14. PromoCode     15. AdminUser

## Play Store Registration
URL: play.google.com/console
Fee: $25 USD one-time
Need: APK/AAB, icon 512x512, screenshots, feature graphic 1024x500,
      description, privacy policy URL, contact email
Review: 3 to 7 days

## App Store Registration
URL: developer.apple.com + appstoreconnect.apple.com
Fee: $99 USD per year
Need: Xcode build, icon 1024x1024, screenshots multiple sizes,
      description, keywords, privacy policy, age rating
Review: 1 to 3 days

## Build Order
Phase 1: Backend + MongoDB schemas + Auth
Phase 2: Admin panel (CMS + captain approvals + support inbox)
Phase 3: Customer website (homepage + booking + tracking + dashboard)
Phase 4: Captain website (registration + dashboard + earnings)
Phase 5: Payments (Razorpay + Stripe + captain payouts)
Phase 6: Mobile app (React Native + Play Store + App Store)
