# Shaivika Labs — Full-Stack Web Platform

A responsive React.js + Express.js + Firebase (Cloud Firestore & Firebase Auth) web application for **Shaivika Labs** (*Where Enthusiasm Meets Technology*), featuring glassmorphic UI across laptop and mobile devices, interactive Ecosystem AI Worlds, and Minds Together community profiles.

---

## Project Architecture

```
shaivika-labs/
├── firestore.rules           # Cloud Firestore security rules
├── backend/                  # Express.js REST API (Node.js + Firebase Admin)
│   ├── .env.example
│   └── src/
│       ├── index.js
│       ├── config/           # env.js, firebase.js
│       ├── lib/              # firestoreHelpers.js, localCommunityStore.js
│       ├── middleware/       # auth.js (Firebase ID token verification), errorHandler.js
│       └── routes/           # health, stats, dashboard, ideas, applications, community, notifications, contact, events, learning, profile
└── frontend/                 # React + Vite + Framer Motion + Lottie + Firebase SDK
    ├── .env.example
    ├── vercel.json
    └── src/
        ├── assets/           # Illustrations, team assets & AI-generated domain artwork
        ├── components/       # BrandLogo, Navbar, Footer, TeamSpotlightShowcase, DashboardLayout, modals
        ├── context/          # AuthContext (Firebase Auth + Google Sign-In + local preview fallback)
        ├── data/             # ecosystemDomains.js (Education, Healthcare, Business, Agriculture, Robotics, Climate, Cybersecurity, Creative)
        ├── lib/              # firebase.js, api.js, displayName.js
        ├── pages/            # Home, About, Ecosystem, DomainWorld, Minds Together, Learning, InnovationHub, Events, JoinUs, Contact, Auth, Dashboard, Profile, Settings
        └── styles/           # tokens.css, global.css
```

---

## Step 1: Configure Firebase (Auth, Firestore & Storage)

1. Create or select a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** -> **Sign-in method** -> **Email/Password** and **Google** (add `localhost` to Authorized Domains for local testing).
3. Create a **Cloud Firestore** database and apply [`firestore.rules`](./firestore.rules).
4. In **Project Settings -> Service Accounts**, click **Generate new private key** and save it as `backend/serviceAccountKey.json` (ignored by git).

---

## Step 2: Configure Environment Variables

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env`:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json
```

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env` and add your Firebase Web App config:

```env
VITE_FIREBASE_API_KEY=your-firebase-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
VITE_FIREBASE_APP_ID=your-firebase-app-id
VITE_API_URL=
```

*(Leave `VITE_API_URL` empty in local development so Vite proxies `/api` and `/uploads` requests to `http://localhost:5000`.)*

---

## Step 3: Install Dependencies & Run Locally

```bash
# Install dependencies for both backend and frontend
npm run install:all

# Terminal 1: Start Express backend API (port 5000)
npm run dev:backend

# Terminal 2: Start Vite React frontend (port 5173)
npm run dev:frontend
```

Verify backend connectivity at `http://localhost:5000/api/health`.
