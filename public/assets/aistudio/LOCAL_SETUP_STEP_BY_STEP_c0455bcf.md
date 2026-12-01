# VEGAM — LOCAL SETUP (Step by Step)
# Zero coding knowledge tho copy-paste chesthe saripotundi!
# Windows PC / Laptop lo run cheyadaniki idi follow cheyyi

==========================================================
MUNDU CHEYALSINDI — SOFTWARE INSTALL (One time only)
==========================================================

STEP 1 — Node.js Install
--------------------------
1. Browser lo open cheyyi: https://nodejs.org
2. "LTS" button click cheyyi (green button)
3. Download ayina file run cheyyi
4. Next Next Next → Install
5. Finish

Test cheyyadaniki CMD lo type cheyyi:
  node --version
  npm --version
(Numbers vasthe install ayinatu)


STEP 2 — Git Install
----------------------
1. Browser lo open cheyyi: https://git-scm.com/download/win
2. Download cheyyi → Run → Next Next → Install
3. Finish


STEP 3 — MongoDB Account Create (Free)
----------------------------------------
1. Browser lo open: https://www.mongodb.com/cloud/atlas/register
2. Sign up cheyyi (Google tho login cheyyochu)
3. "Free" plan select cheyyi
4. Cluster name: vegam
5. Cloud: AWS, Region: Mumbai (ap-south-1)
6. Create Deployment click cheyyi
7. Username: vegamadmin
8. Password: oka strong password type cheyyi — SAVE chesuko!
9. "Create Database User" click
10. "Add My Current IP Address" click
11. "Choose a connection method" → "Drivers"
12. Connection string copy chesuko — looks like:
    mongodb+srv://vegamadmin:<password>@vegam.xxxxx.mongodb.net/
    (password ni actual password tho replace cheyyi)
13. SAVE chesuko notepad lo!


STEP 4 — Cloudinary Account (Free - images/documents storage)
---------------------------------------------------------------
1. Open: https://cloudinary.com/users/register/free
2. Sign up cheyyi
3. Login ayaka Dashboard lo:
   - Cloud Name: copy chesuko
   - API Key: copy chesuko
   - API Secret: copy chesuko
4. Notepad lo save chesuko


STEP 5 — Brevo Account (Free - emails)
----------------------------------------
1. Open: https://app.brevo.com/account/register
2. Sign up cheyyi
3. Login ayaka → SMTP & API → click
4. "Generate a new SMTP Key" click
5. Name: vegam → Generate
6. SMTP settings copy chesuko:
   - SMTP Server: smtp-relay.brevo.com
   - Port: 587
   - Login: mee email
   - Password: generated key
7. Notepad lo save chesuko


STEP 6 — Firebase Project (Free - OTP login)
----------------------------------------------
1. Open: https://console.firebase.google.com
2. "Add project" click
3. Name: vegam-app → Continue
4. Google Analytics: disable → Create project
5. Left menu: Authentication → Get started
6. Sign-in method → Phone → Enable → Save
7. Left menu: Project Settings (gear icon)
8. "Service accounts" tab click
9. "Generate new private key" click → Download JSON file
10. JSON file open cheyyi notepad lo:
    - project_id copy chesuko
    - client_email copy chesuko
    - private_key copy chesuko (full text with \n)
11. Notepad lo save chesuko

==========================================================
VEGAM PROJECT SETUP
==========================================================

STEP 7 — Project Unzip
------------------------
1. VEGAM_COMPLETE_PROJECT.zip ni download chesina folder lo unzip cheyyi
2. "vegam" folder vostundi
3. Aa folder ni C:\vegam lo paste cheyyi
   (C drive root lo undali — easy ga)


STEP 8 — .env File Create (MOST IMPORTANT)
--------------------------------------------
1. C:\vegam\backend folder open cheyyi
2. ".env.example" file copy cheyyi
3. Paste cheyyi same folder lo
4. Rename: ".env.example" → ".env"
   (just ".env" — no other name)
5. Notepad tho open cheyyi
6. Anni values fill cheyyi:

PORT=5000
MONGODB_URI=mongodb+srv://vegamadmin:YOURPASSWORD@vegam.xxxxx.mongodb.net/vegam
JWT_SECRET=vegam_super_secret_key_2025_change_this
JWT_EXPIRES_IN=7d
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOURKEY\n-----END PRIVATE KEY-----\n"
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
BREVO_SMTP_HOST=smtp-relay.brevo.com
BREVO_SMTP_PORT=587
BREVO_SMTP_USER=your_brevo_email
BREVO_SMTP_PASS=your_brevo_smtp_key
BREVO_FROM_EMAIL=support@vegam.app
BREVO_FROM_NAME=Vegam Support
GOOGLE_MAPS_API_KEY=your_google_maps_key
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret
STRIPE_SECRET_KEY=your_stripe_secret
STRIPE_PUBLISHABLE_KEY=your_stripe_publishable
ADMIN_EMAIL=admin@vegam.app
ADMIN_PASSWORD=admin123456
CLAUDE_API_KEY=your_claude_api_key

7. Save cheyyi (Ctrl+S)


STEP 9 — Backend Run
----------------------
1. Windows lo Search: "cmd" → Command Prompt open cheyyi
2. Type cheyyi (copy paste):

cd C:\vegam\backend

3. Enter press cheyyi
4. Type cheyyi:

npm install

5. Enter — packages install avutundi (2-3 minutes wait cheyyi)
6. Install complete ayaka type cheyyi:

npm run dev

7. "Vegam server running on port 5000" vasthe SUCCESS!

Test: Browser lo open cheyyi: http://localhost:5000
"Vegam API running" text vasthe backend ready!


STEP 10 — Seed Default Data (One time only)
---------------------------------------------
Backend run avutundi kada (Step 9 complete ayaka):
Browser lo ivi open cheyyi oka okati:

http://localhost:5000/api/admin/cms/seed

"cms items seeded" vasthe OK!

http://localhost:5000/api/admin/services/seed

"services seeded" vasthe OK!


STEP 11 — Admin Panel Run
---------------------------
New CMD window open cheyyi (previous undi anthe):
1. Start → cmd → open
2. Type:

cd C:\vegam\admin

3. Enter
4. Type:

npm install

5. Enter (wait cheyyi)
6. Type:

npm start

7. Browser automatic ga http://localhost:3001 open avutundi
8. Login: admin@vegam.app / admin123456


STEP 12 — Website Run
-----------------------
New CMD window open cheyyi (3rd window):
1. Start → cmd → open
2. Type:

cd C:\vegam\website

3. Enter
4. Type:

npm install

5. Enter
6. Type:

npm start

7. Browser lo http://localhost:3000 open avutundi
8. Vegam homepage vasthe SUCCESS!

==========================================================
FULL LOCAL SETUP COMPLETE!
==========================================================

Ippudu meeru chudalsinavi:
- http://localhost:3000  → Customer website
- http://localhost:3001  → Admin panel
- http://localhost:5000  → Backend API

Admin login:
- Email: admin@vegam.app
- Password: admin123456

==========================================================
COMMON ERRORS — FIX CHEYYADAM
==========================================================

ERROR: "npm not found"
FIX: Node.js install chesavaa? Step 1 repeat cheyyi

ERROR: "Cannot connect to MongoDB"
FIX: .env lo MONGODB_URI correct ga undo check cheyyi
     MongoDB Atlas lo IP address add chesavaa check cheyyi
     (Atlas → Network Access → Add IP → 0.0.0.0/0)

ERROR: "Port 3000 already in use"
FIX: CMD lo type cheyyi:
     netstat -ano | findstr :3000
     taskkill /PID <number> /F

ERROR: "Module not found"
FIX: npm install run chesavaa? Run cheyyi again

ERROR: Firebase error
FIX: .env lo FIREBASE_PRIVATE_KEY quotes tho undo check cheyyi
     "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

ERROR: Website opens but no services showing
FIX: Backend run avutundaa check cheyyi (Step 9)
     Seed chesavaa check cheyyi (Step 10)

==========================================================
GOOGLE MAPS API KEY (Optional - booking page maps)
==========================================================
1. Open: https://console.cloud.google.com
2. New Project → vegam → Create
3. Left menu → APIs & Services → Enable APIs
4. Search: "Maps JavaScript API" → Enable
5. Search: "Geocoding API" → Enable
6. Left menu → Credentials → Create Credentials → API Key
7. Copy cheyyi → .env lo GOOGLE_MAPS_API_KEY= lo paste

==========================================================
RAZORPAY TEST KEYS (Payment testing)
==========================================================
1. Open: https://dashboard.razorpay.com/signup
2. Sign up → Login
3. Left menu → Settings → API Keys
4. "Generate Test Key" click
5. Key ID and Secret copy cheyyi → .env lo paste
(Test mode lo real money deduct avvadu!)

==========================================================
NEXT: HOSTINGER DEPLOYMENT
==========================================================
Local ga test chesaka, Hostinger lo deploy cheyyadaniki
"deploy cheyyali" ani cheppu — step by step guide ivvanu!
