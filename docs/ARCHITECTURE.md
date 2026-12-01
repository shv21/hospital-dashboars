# New Tech Solutions India Limited – Healthcare Management Platform Architecture

## 1. Reference Website Analysis (`https://newtechssolutions.com/`)

### Verified Organization Identity & Contact Details
- **Organization Name:** New Tech Solutions India Limited
- **Tagline / Mission Focus:** Bridging urban and rural healthcare accessibility across India through digital telemedicine, diagnostics, home care, pharmacy, and medical equipment services.
- **Address:** Narayan Mandir Ke Samne, RK Complex First Floor, Main Road Dantewada, Chhattisgarh (C.G.) – 494449, India
- **Phone:** +91-8770493017
- **Email:** newtechsolutioncg@gmail.com
- **Operating Hours:** 09:00 AM – 09:00 PM

### Verified Core Healthcare Services
1. **Online Doctor Consultation / Telemedicine Solutions** (including 24/7 emergency online guidance & e-prescriptions)
2. **Diagnostic Lab Services** (routine & preventive testing: thyroid, diabetes, liver, kidney, heart panels)
3. **Medical Equipment Sales** (patient monitors, oxygen concentrators, nebulizers, wheelchairs, hospital beds, diagnostic tools)
4. **Medical Equipment Rental** (daily/weekly/monthly home & clinical equipment rentals)
5. **Home Care Services** (home nursing, doorstep patient support, preventive care)
6. **Corporate & Village Health Packages** (employee wellness programs, rural health camps, maternal & child health awareness)
7. **Pharmacy Services** (quality-approved medicines, prescription fulfillment, chronic care refills)

### Featured Professionals Listed on Reference Site
- **Dr. Ritu Dhoudiyal Kaushik** – MBBS, MD (Dermatology)
- **Dr. Aditya Kaushik** – MBBS, DNB (Gold Medalist, Orthopedic Specialist)
- **Mrs. Mulan Devi Sahu** – Health Consultant

> **Data Integrity Policy:** All consultation fees, schedules, medicine stock, diagnostic pricing, equipment inventory, and sample records in the seeded database are explicitly flagged with `isDemoData: true` until replaced by verified operational records from the organization.

---

## 2. System Architecture (MERN + Real-Time + WebRTC)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        Frontend (React + Vite + Tailwind)               │
│  ┌──────────────┐  ┌────────────────┐  ┌──────────────┐  ┌───────────┐  │
│  │ Public Site  │  │ Admin/Staff    │  │ Doctor       │  │ Patient   │  │
│  │ (15 Pages)   │  │ Dashboard      │  │ Dashboard    │  │ Dashboard │  │
│  └──────┬───────┘  └───────┬────────┘  └──────┬───────┘  └─────┬─────┘  │
│         └──────────────────┴──────────────────┴────────────────┘        │
│                   Axios (JWT + Auto Refresh) + Socket.IO Client         │
└─────────────────────────────────┬───────────────────────────────────────┘
                                  │ HTTPS / WSS
┌─────────────────────────────────▼───────────────────────────────────────┐
│                    Backend (Node.js + Express + Socket.IO)              │
│  ┌──────────────┐  ┌────────────────┐  ┌──────────────┐  ┌───────────┐  │
│  │ Auth & RBAC  │  │ REST API       │  │ Socket.IO    │  │ Audit &   │  │
│  │ Middleware   │  │ Controllers    │  │ & WebRTC Sig │  │ DPDP Comp │  │
│  └──────┬───────┘  └───────┬────────┘  └──────┬───────┘  └─────┬─────┘  │
│         └──────────────────┴──────────────────┴────────────────┘        │
│                              Mongoose ODM                               │
└─────────────────────────────────┬───────────────────────────────────────┘
                                  │
┌─────────────────────────────────▼───────────────────────────────────────┐
│   MongoDB (Primary DB) + Protected File Store / Cloudinary + Razorpay   │
│   + Nodemailer (SMTP) + Configurable SMS/WhatsApp Provider              │
└─────────────────────────────────────────────────────────────────────────┘
```

### Role-Based Access Control (RBAC) Matrix
| Role | Access Scope |
|---|---|
| `super_admin` | Full system access, role/permission management, settings, audit logs |
| `admin` | Doctors, patients, appointments, services, diagnostics, pharmacy, equipment, home care, payments, reports |
| `doctor` | Own profile, availability, assigned appointments, permitted patient records, prescriptions, online consultations |
| `patient` | Doctor discovery, appointment booking, online consultations, diagnostics, pharmacy cart/orders, equipment, home care, own medical records, own payments |
| `lab_staff` | Diagnostic catalog, lab bookings, sample collection status, report uploads |
| `pharmacy_staff` | Medicine inventory, low-stock tracking, prescription verification, order fulfillment |
| `homecare_staff` | Assigned home care requests, visit status updates |

---

## 3. Page Inventory

### Public Website (15 Pages)
1. `/` – Home (Hero, Services, About, Why Choose Us, Featured Doctors, Consultations, Diagnostics, Home Care, Corporate & Village Packages, Testimonials, Contact, Footer)
2. `/about` – About Us (Mission, Vision, Urban-Rural Bridge, Leadership/Story)
3. `/doctors` – Our Doctors (Search, specialization filter, verified vs demo indicator, book action)
4. `/services` – All Services
5. `/services/online-consultation` – Online Consultation
6. `/services/diagnostic-lab` – Diagnostic Lab
7. `/services/equipment-sales` – Medical Equipment Sales
8. `/services/equipment-rental` – Medical Equipment Rental
9. `/services/home-care` – Home Care
10. `/services/corporate-packages` – Corporate & Village Health Packages
11. `/services/pharmacy` – Pharmacy
12. `/contact` – Contact Us (Dantewada office details, inquiry form, map/directions)
13. `/blogs` & `/blogs/:slug` – Blogs and Health Articles
14. `/login` – Login
15. `/register` – Register (with DPDP Act consent checkbox)

### Role Dashboards
- **Admin (`/admin/*`):** Overview (KPIs + Recharts), Doctors, Patients, Appointments, Services, Diagnostics, Pharmacy, Equipment (Sales & Rentals), Home Care, Corporate Packages, Payments, Reports (CSV/PDF export), Settings & Audit Logs.
- **Doctor (`/doctor/*`):** Overview, Appointments, Availability & Blocked Dates, Patient Records (authorized only), Prescriptions (PDF generation), Online Consultation Room (WebRTC video/audio + Socket.IO chat), Profile.
- **Patient (`/patient/*`):** Overview, Find Doctors & Book Appointment, Online Consultations (Video/Audio/Chat), Diagnostic Tests & Reports, Pharmacy Store & Orders, Medical Equipment (Buy/Rent), Home Care Requests, Medical Records & Receipts, Profile & DPDP Settings.

---

## 4. Database Schema Relationships

- `User` (1) ── (0..1) `Doctor` (via `userId`)
- `User` (1) ── (0..1) `Patient` (via `userId`)
- `Doctor` (1) ── (N) `Appointment` ── (N) `Patient` (unique compound slot index preventing double booking for active statuses)
- `Appointment` (1) ── (0..1) `Prescription` (links `doctorId`, `patientId`, `appointmentId`)
- `DiagnosticTest` (1) ── (N) `LabBooking` ── (1) `Patient`
- `LabBooking` (1) ── (0..1) `LabReport` (protected file access; never public URL)
- `Medicine` (M) ── (N) `PharmacyOrder` ── (1) `Patient` (prescription upload ref when `requiresPrescription: true`)
- `MedicalEquipment` (1) ── (N) `EquipmentRental` / purchase orders ── (1) `Patient`
- `HomeCareRequest` ── `Patient` + optional assigned `User` (`homecare_staff`)
- `CorporatePackage` (catalog & inquiry/subscriptions)
- `Payment` ── polymorphic reference (`entityType`: appointment | lab_booking | pharmacy_order | equipment_order | equipment_rental | home_care) + `patientId`
- `MedicalRecord` ── `patientId`, `uploadedBy`, `category`, protected download route with authorization check
- `Notification` ── `userId` (scoped delivery via Socket.IO room `user:<id>`)
- `Review` ── verified completed consultation/service only (`isDemoData` clearly marked if sample)
- `AuditLog` ── `actorId`, `action`, `resourceType`, `resourceId`, `ipAddress`, `metadata`

---

## 5. Folder Structure

```
client/
  src/
    components/
    layouts/
    pages/
      public/
      admin/
      doctor/
      patient/
    hooks/
    services/
    context/
    routes/
    utils/
server/
  config/
  controllers/
  middleware/
  models/
  routes/
  services/
  utils/
  server.js
```

