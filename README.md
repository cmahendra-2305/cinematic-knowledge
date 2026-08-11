# 🎬 Cinematic Knowledge — AI Video Creator Portfolio & Brand Collaboration Platform

> **"I Turn Ideas Into Cinematic AI Stories."**

**Cinematic Knowledge** is a production-ready, full-stack creator portfolio, media kit, and brand collaboration web application built for AI video creators, cinematic storytellers, and visual producers. Designed to win brand deals, sponsorships, agency contracts, and high-paying promotions.

---

## 🌟 Key Features

* **Netflix Documentary Dark Aesthetic**: Deep charcoal palette, gold/amber accents, custom glowing cursor, glassmorphism, floating particle canvas, and smooth scroll animations.
* **Dynamic Video Portfolio**: Categorized AI video showcase with category filters (`Ancient Mysteries`, `Space & Science`, `AI & Future`, `World Facts`, `Knowledge & Success`, `Brand Content`), instant keyword search, and fullscreen video player modal.
* **High-Converting Brand Collaboration Request System**: Multi-field brand deal application form with budget selectors, target deliverables, platform checkboxes, automatic email dispatch (via Nodemailer), and MongoDB persistence.
* **Database-Driven Social Stats**: Live counters for Instagram followers, YouTube subscribers, video views, and engagement rates powered by a MongoDB database API (`/api/stats`).
* **Printable Creator Media Kit**: Dedicated `/media-kit` route with demographic breakdowns, audience profiles, tier pricing, and clean PDF print stylesheet.
* **Protected Admin Portal**: Password & JWT-secured dashboard (`/admin`) to upload/delete portfolio videos, update social analytics, update collaboration deal statuses (`New`, `Contacted`, `Negotiating`, `Accepted`, `Completed`, `Rejected`), and manage contact messages.
* **Full-Stack REST Architecture**: Powered by Express.js, Mongoose, JWT authentication, Helmet security, CORS protection, rate-limiting middleware, and responsive mobile-first UI.

---

## 🛠️ Tech Stack

### Frontend
* **HTML5 & Vanilla CSS3**: CSS custom properties, glassmorphism, responsive grid/flexbox, print media rules.
* **Vanilla JavaScript (ES6+)**: Fetch API, Intersection Observer API, dynamic DOM rendering, custom cursor, typewriter effect.

### Backend
* **Node.js & Express.js**: REST API, JSON request parsing, static file routing, security middlewares.
* **MongoDB & Mongoose**: Schemas for Videos, Brand Collaborations, Messages, Creator Stats, and Admin Users.
* **Security & Utility**: `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `nodemailer`.

---

## 📂 Project Structure

```text
cinematic-knowledge/
│
├── client/
│   ├── index.html            # Homepage (Hero, Stats, Featured Work, Workflow, CTAs)
│   ├── portfolio.html        # Video Gallery with Search & Filters
│   ├── services.html         # Brand Offerings & Custom AI Packages
│   ├── collaborations.html   # Brand Collaboration Request Form
│   ├── about.html            # Behind The Frames Creator Story
│   ├── contact.html          # General Contact Page & Social Links
│   ├── media-kit.html        # Printable Creator Media Kit & Rate Card
│   ├── admin.html            # Secure Studio Admin Portal
│   │
│   ├── css/
│   │   ├── style.css         # Design System, Glassmorphism, Components
│   │   ├── responsive.css    # Responsive Breakpoints (320px to 1920px)
│   │   └── animations.css    # Particles, Typewriter, Scroll Keyframes
│   │
│   └── js/
│       ├── config.js         # Global Creator Branding Config
│       ├── main.js           # Navigation, Custom Cursor, Typewriter, Counters
│       ├── portfolio.js      # Video Fetching, Filtering, Modal Player
│       ├── collaborations.js # Collaboration Form Submission Logic
│       ├── contact.js        # Contact Form Handler
│       ├── admin.js          # Admin JWT Auth, Video CRUD, Pipeline Board
│       └── analytics.js      # Privacy-Friendly Event Tracker
│
├── server/
│   ├── server.js             # Express Server & Static File Routes
│   ├── seed.js               # MongoDB Database Seeder Script
│   │
│   ├── config/
│   │   ├── database.js       # MongoDB Connection Handler with Auto-Fallback
│   │   └── email.js          # Nodemailer Dispatcher & Console Fallback
│   │
│   ├── models/
│   │   ├── Video.js          # Video Schema
│   │   ├── Collaboration.js  # Collaboration Request Schema
│   │   ├── Contact.js        # Contact Message Schema
│   │   ├── CreatorStats.js   # Social Analytics Schema
│   │   └── User.js           # Admin User & Password Hash Schema
│   │
│   ├── routes/
│   │   ├── videos.js         # /api/videos Endpoints
│   │   ├── collaborations.js # /api/collaborations Endpoints
│   │   ├── contacts.js       # /api/contacts Endpoints
│   │   ├── stats.js          # /api/stats Endpoints
│   │   └── auth.js           # /api/auth Endpoints
│   │
│   ├── controllers/
│   │   ├── videoController.js
│   │   ├── collaborationController.js
│   │   ├── contactController.js
│   │   ├── statsController.js
│   │   └── authController.js
│   │
│   └── middleware/
│       ├── validation.js     # Form Validation Rules
│       ├── auth.js           # JWT Bearer Token Verification
│       └── errorHandler.js   # Centralized API Error Middleware
│
├── .env.example
├── package.json
├── README.md
└── .gitignore
```

---

## ⚡ Quick Start & Installation

### 1. Prerequisites
* Node.js v16+ installed on your computer.
* MongoDB (Local instance or MongoDB Atlas cluster URL).

### 2. Clone and Install Dependencies
```bash
cd cinematic-knowledge
npm install
```

### 3. Setup Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Configure your credentials in `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/cinematic_knowledge
JWT_SECRET=super_secret_jwt_key_cinematic_knowledge_2026

ADMIN_USERNAME=admin
ADMIN_EMAIL=admin@cinematicknowledge.com
ADMIN_PASSWORD=cinematic_secure_password_2026

# Nodemailer Credentials (Optional)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
ADMIN_NOTIFICATION_EMAIL=creator@cinematicknowledge.com
```

### 4. Seed Database (Optional but Recommended)
Run the automated seed script to populate initial cinematic videos, social statistics, and the admin user account:
```bash
npm run seed
```

### 5. Launch Application
To start the server:
```bash
npm start
# or for auto-reloading development mode
npm run dev
```

Open your browser and navigate to:
* **Website**: [http://localhost:5000](http://localhost:5000)
* **Admin Dashboard**: [http://localhost:5000/admin](http://localhost:5000/admin)
* **Media Kit**: [http://localhost:5000/media-kit](http://localhost:5000/media-kit)

---

## 🔐 Admin Dashboard Access

1. Open `http://localhost:5000/admin`.
2. Login with default credentials:
   - **Username**: `admin`
   - **Password**: `cinematic_secure_password_2026`
3. Use the tabs to:
   - **Manage Videos**: Add new videos, set thumbnails/video stream URLs, toggle featured status, or delete items.
   - **Brand Collaborations**: Manage incoming brand inquiries and update status pipeline (`New` → `Contacted` → `Negotiating` → `Accepted` → `Completed` → `Rejected`).
   - **Creator Stats**: Modify live social subscriber and view metrics displayed across the site.
   - **Messages**: Review and manage general contact form messages.

---

## 🌐 Production Deployment

### Option A: Unified Node.js Host (Render / Railway / Heroku / AWS)
1. Set environment variables on your server host (`MONGODB_URI`, `JWT_SECRET`, etc.).
2. Set build command: `npm install`.
3. Set start command: `npm start`.

### Option B: Decoupled Deployment
* **Frontend**: Host the `client/` folder on Netlify or Vercel. Update `API_BASE_URL` in `client/js/config.js` to point to your live backend domain.
* **Backend**: Host the Express server on Render / Railway / AWS App Runner and connect to MongoDB Atlas.

---

## 🔒 Security & Performance Features

* **Helmet & Security Headers**: Protection against XSS, clickjacking, and mime-sniffing.
* **Rate Limiting**: API routes restricted to prevent brute-force attacks.
* **JWT Authentication**: Admin routes require Bearer JWT token header.
* **Password Hashing**: Bcrypt salted hashing for admin user passwords.
* **Auto-Fallback Capability**: Includes built-in in-memory fallback datasets so the client UI renders cleanly even when connecting to a fresh database.

---

## 📄 License

MIT © 2026 Cinematic Knowledge. Created for professional AI video content creators.
