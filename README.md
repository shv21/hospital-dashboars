# New Tech Solutions India Limited – Complete Healthcare Management Platform

Full-stack MERN healthcare management platform inspired by and preserving the identity of [New Tech Solutions India Limited](https://newtechssolutions.com/).

## Verified Organization Identity
- **Organization:** New Tech Solutions India Limited
- **Address:** Narayan Mandir Ke Samne, RK Complex First Floor, Main Road Dantewada, Chhattisgarh – 494449
- **Phone:** +91-8770493017
- **Email:** newtechsolutioncg@gmail.com
- **Operating Hours:** 09:00 AM – 09:00 PM

> **Demo Data Notice:** All seeded schedules, consultation fees, medicine inventory, diagnostic test prices, equipment rates, and test accounts are marked with `isDemoData: true` until verified operational values are configured by the organization.

## Architecture & Modules
- **Frontend (`client/`):** React 18, Vite, Tailwind CSS, React Router, Axios (with JWT refresh interceptor), React Hook Form, Recharts, Lucide React, Socket.IO Client, WebRTC PeerConnection.
- **Backend (`server/`):** Node.js, Express, MongoDB + Mongoose, JWT + HTTP-only Refresh Cookie Auth, bcryptjs, Socket.IO real-time notifications & WebRTC signaling, Multer + Cloudinary/Protected Local Storage, Razorpay test-mode integration, Nodemailer, PDFKit, Helmet, Rate Limiting, DPDP Act Consent & Audit Logging.

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```
2. **Configure environment (`server/.env`):**
   Copy `server/.env.example` to `server/.env`. By default `USE_MEMORY_DB=true` allows zero-setup development if MongoDB is not installed locally; set `USE_MEMORY_DB=false` and `MONGODB_URI=...` to connect to MongoDB Atlas or local `mongod`.
3. **Run development servers (client + server):**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`
4. **Build & Test:**
   ```bash
   npm run build
   npm test
   ```

## Demo Login Accounts (Password: `Password@123`)
- **Super Admin:** `admin@newtechhealth.demo`
- **Doctor:** `dr.ritu@newtechhealth.demo`
- **Patient:** `patient@newtechhealth.demo`
- **Lab Staff:** `lab@newtechhealth.demo`
- **Pharmacy Staff:** `pharmacy@newtechhealth.demo`
- **Home Care Staff:** `homecare@newtechhealth.demo`

