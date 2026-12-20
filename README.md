<div align="center">

# 🚀 Shaivika Labs — *Where Enthusiasm Meets Technology*

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Express.js](https://img.shields.io/badge/Express.js-4-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore%20%26%20Auth-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Framer Motion](https://img.shields.io/badge/Framer%20Motion-3D%20%26%20UI%20Motion-0055FF?style=for-the-badge&logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://shaivika-labs.vercel.app)

**An interactive, glassmorphic full-stack AI innovation, learning, and community platform built with React, Express.js, Cloud Firestore, Framer Motion, and Lottie animations.**

[🌐 Live Platform](https://shaivika-labs.vercel.app) · [🧭 Explore Ecosystem](#-8-interactive-ai-ecosystem-worlds) · [🛡️ Admin Console](#️-admin-console-admin) · [⚙️ Deployment Guide](#-vercel-deployment--environment-variables)

</div>

---

## ✨ What Is Shaivika Labs?

**Shaivika Labs** is a next-generation collaborative AI ecosystem designed to connect **students, developers, researchers, innovators, and mentors** in one unified platform.

It combines a **colorful, realistic glassmorphic UI** with **smooth 3D-inspired motion choreography** (Framer Motion orbital animations, floating particles, interactive cards, Lottie micro-animations, and adaptive Light & Dark themes) across **Desktop, Tablet, and Mobile** devices.

---

## 🎯 How It Is Useful & Key Benefits

| Who It Helps | How It Helps & Benefits |
| :--- | :--- |
| **🎓 Students & Learners** | Discover structured AI learning paths, explore 8 real-world AI industry domains, and join live workshops & hackathons. |
| **💻 Developers & Innovators** | Submit ideas, prototypes, and research papers with file/PDF attachments in the **Innovation Hub** and collaborate with peers. |
| **🤝 Community & Mentors** | Apply through **Join Us**, build a verified public profile in **Minds Together**, and connect directly with fellow builders. |
| **🛡️ Platform Admins** | Manage the entire ecosystem from **`/admin`** with real-time Firestore analytics charts, application approvals, event publishing, and access control. |

### 🌟 Platform Highlights & Engineering Strengths
- **🎨 Realistic, Colorful Glassmorphic UI:** Adaptive Light & Dark theme tokens, glowing gradients, custom AI domain artwork, and crisp typography.
- **🌀 3D-Inspired & Fluid Animations:** Powered by **Framer Motion** and **Lottie**, including orbital team spotlight rings, floating hero visuals, and smooth page transitions.
- **📱 Fully Responsive Design:** Tuned breakpoints for **Desktop, Tablet, and Mobile** with touch-friendly controls and overflow protection.
- **⚡ High-Scale Ready (70K+ Concurrent Users):** Bounded in-memory TTL caching (`memoryCache.js`) for public read endpoints + multi-tier rate limiting (`express-rate-limit`) + `trust proxy` support.
- **🔒 Hardened Security & Crash Resilience:** `helmet` security headers, constant-time (`crypto.timingSafeEqual`) Admin token auth, Firebase ID token verification, and a React `<ErrorBoundary>` UI crash guard.
- **🗄️ Zero-Cost Spark-Friendly Media Storage:** Uploaded images, banners, and documents persist directly in **Cloud Firestore** (`uploaded_files` with automatic chunking) and stream via `/api/files/:id`.

---

## 🧭 8 Interactive AI Ecosystem Worlds

1. **🎓 Education AI** — Personalized tutoring, adaptive learning, and academic assistants.
2. **🩺 Healthcare AI** — Medical imaging, diagnostics support, and clinical workflows.
3. **📊 Business AI** — Enterprise automation, analytics, and decision intelligence.
4. **🌱 Agriculture AI** — Precision farming, crop health, and yield forecasting.
5. **🤖 Robotics & Automation** — Embodied AI, sim-to-real training, and autonomous fleets.
6. **🌍 Climate & Sustainability** — Clean energy modeling, weather intelligence, and carbon tracking.
7. **🛡️ Cybersecurity AI** — Threat detection, anomaly monitoring, and zero-trust defense.
8. **🎨 Creative AI** — Generative design, multimedia creation, and interactive storytelling.

---

## 🛡️ Admin Console (`/admin`)

A dedicated, token-authenticated Admin Console with **6 real-time management screens**:
- **📊 Overview:** Real-time Firestore analytics with colorful KPI cards, **Platform Data Distribution** bar chart, **Applications Pipeline** donut chart, **7-Day Activity Trend** area/line plot, and **Domain & Inbox Health** meters (auto-refreshes every 15s).
- **📝 Join Now Applications:** Approve (publishes to **Community Members**), Waitlist, Edit (including Profile Photo), or Reject (deletes from database).
- **💡 Ideas Moderation:** Review submissions, inspect attachments, update statuses, and feature top ideas.
- **✉️ Contact Inbox:** Read incoming inquiries and track `New` / `Read` / `Replied` status.
- **📅 Events Manager:** Upload 16:9 cover banners, write 45-word descriptions, set registration close dates, **Publish / Close / Edit / Delete** events, and view **Applicants**.
- **👥 Members & Team:** Manage **Team Spotlight** members and assign/revoke **Admin** access, view, edit, or delete users across databases.

---

## 🏗️ Project Architecture

```text
Shaivika-Labs/
├── api/                         # Vercel serverless entry (optional)
├── backend/                     # Express.js REST API + Firebase Admin SDK
│   ├── .env.example
│   └── src/
│       ├── config/              # env.js, firebase.js, cloudinary.js
│       ├── lib/                 # firestoreHelpers.js, memoryCache.js
│       ├── middleware/          # auth.js, adminAuth.js, errorHandler.js
│       └── routes/              # admin, applications, community, contact, dashboard,
│                                # events, files, health, ideas, learning, notifications, profile, stats
├── frontend/                    # React 19 + Vite 6 + Framer Motion + Lottie
│   ├── .env.example
│   └── src/
│       ├── assets/              # Illustrations, domain artwork & branding
│       ├── components/          # AdminOverviewCharts, TeamSpotlightShowcase, ErrorBoundary, modals
│       ├── context/             # AuthContext (Firebase Auth + Google Sign-In), ThemeContext
│       ├── data/                # 8 Ecosystem AI Worlds data
│       ├── lib/                 # firebase.js, api.js, displayName.js
│       ├── pages/               # Home, Ecosystem, DomainWorld, Community, Events, JoinUs, Admin, Dashboard
│       └── styles/              # tokens.css, global.css
├── firebase.json                # Firebase Auth providers & Firestore config
├── firestore.rules              # Cloud Firestore security rules
├── firestore.indexes.json       # Firestore composite indexes
└── vercel.json                  # Vercel Services configuration (frontend + backend)
```

---

## 💻 Local Development Setup

```bash
# 1. Install dependencies
npm install --prefix backend && npm install --prefix frontend

# 2. Configure environment variables
# Copy backend/.env.example -> backend/.env (add Firebase Admin & Admin credentials)
# Copy frontend/.env.example -> frontend/.env (add Firebase Web App config)

# 3. Start Backend API (port 5000)
npm run dev:backend

# 4. Start Frontend Dev Server (port 5173)
npm run dev:frontend
```

---

## ☁️ Vercel Deployment & Environment Variables

To run the deployed app on Vercel, configure these Environment Variables in **Vercel Project Settings → Environment Variables** (never commit real secrets to Git):

### Backend Secret Variables (Server-Side Only)
| Variable | Description |
| :--- | :--- |
| `FIREBASE_PROJECT_ID` | Your Firebase project ID (e.g. `shaivikalabs`) |
| `FIREBASE_CLIENT_EMAIL` | `client_email` from Firebase Service Account JSON |
| `FIREBASE_PRIVATE_KEY` | `private_key` from Firebase Service Account JSON |
| `ADMIN_USERNAME` | Admin login username for `/admin` |
| `ADMIN_PASSWORD` | Strong Admin login password for `/admin` |
| `ADMIN_TOKEN_SECRET` | Random 64-char hex secret for signing Admin tokens |
| `FRONTEND_URL` | Your live Vercel URL (e.g. `https://shaivika-labs.vercel.app`) |

### Frontend Public Variables (Browser Safe)
| Variable | Description |
| :--- | :--- |
| `VITE_FIREBASE_API_KEY` | Firebase Web App API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | `<project-id>.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | `<project-id>.firebasestorage.app` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase Web App ID |

> **Tip:** Add your Vercel domain (e.g. `shaivika-labs.vercel.app`) to **Firebase Console → Authentication → Settings → Authorized domains** so Google Sign-In works in production.
