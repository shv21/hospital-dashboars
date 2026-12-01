import { fileURLToPath } from 'url';
import path from 'path';
import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';
import Service from '../models/Service.js';
import DiagnosticTest from '../models/DiagnosticTest.js';
import Medicine from '../models/Medicine.js';
import MedicalEquipment from '../models/MedicalEquipment.js';
import CorporatePackage from '../models/CorporatePackage.js';
import OrganizationSetting from '../models/OrganizationSetting.js';
import Appointment from '../models/Appointment.js';
import LabBooking from '../models/LabBooking.js';
import PharmacyOrder from '../models/PharmacyOrder.js';
import HomeCareRequest from '../models/HomeCareRequest.js';
import Payment from '../models/Payment.js';
import { generateCode } from './tokens.js';

export async function seedIfEmpty() {
  const userCount = await User.countDocuments();
  if (userCount > 0) return { seeded: false };

  const passwordHash = await bcrypt.hash('Password@123', 10);

  // 1. Organization Settings
  await OrganizationSetting.create({ key: 'default' });

  // 2. Demo Staff & Users
  const [adminUser, labUser, pharmacyUser, homecareUser, patientUser, doc1User, doc2User, doc3User] =
    await User.insertMany([
      {
        fullName: 'Platform Super Admin (Demo)',
        email: 'admin@newtechhealth.demo',
        phone: '+91-8770493017',
        passwordHash,
        role: 'super_admin',
        isEmailVerified: true,
        consentAccepted: true,
        consentAcceptedAt: new Date(),
        isDemoData: true,
      },
      {
        fullName: 'Lab Technician (Demo)',
        email: 'lab@newtechhealth.demo',
        phone: '+91-9000000001',
        passwordHash,
        role: 'lab_staff',
        isEmailVerified: true,
        consentAccepted: true,
        isDemoData: true,
      },
      {
        fullName: 'Chief Pharmacist (Demo)',
        email: 'pharmacy@newtechhealth.demo',
        phone: '+91-9000000002',
        passwordHash,
        role: 'pharmacy_staff',
        isEmailVerified: true,
        consentAccepted: true,
        isDemoData: true,
      },
      {
        fullName: 'Home Care Nurse (Demo)',
        email: 'homecare@newtechhealth.demo',
        phone: '+91-9000000003',
        passwordHash,
        role: 'homecare_staff',
        isEmailVerified: true,
        consentAccepted: true,
        isDemoData: true,
      },
      {
        fullName: 'Aarav Verma (Demo Patient)',
        email: 'patient@newtechhealth.demo',
        phone: '+91-9876543210',
        passwordHash,
        role: 'patient',
        isEmailVerified: true,
        consentAccepted: true,
        consentAcceptedAt: new Date(),
        isDemoData: true,
      },
      {
        fullName: 'Dr. Ritu Dhoudiyal Kaushik',
        email: 'dr.ritu@newtechhealth.demo',
        phone: '+91-9000000011',
        passwordHash,
        role: 'doctor',
        isEmailVerified: true,
        consentAccepted: true,
        isDemoData: true,
      },
      {
        fullName: 'Dr. Aditya Kaushik',
        email: 'dr.aditya@newtechhealth.demo',
        phone: '+91-9000000012',
        passwordHash,
        role: 'doctor',
        isEmailVerified: true,
        consentAccepted: true,
        isDemoData: true,
      },
      {
        fullName: 'Mrs. Mulan Devi Sahu',
        email: 'mulan.sahu@newtechhealth.demo',
        phone: '+91-9000000013',
        passwordHash,
        role: 'doctor',
        isEmailVerified: true,
        consentAccepted: true,
        isDemoData: true,
      },
    ]);

  // 3. Doctors (Names & qualifications from reference site; fees/schedules clearly marked isDemoData: true)
  const [doc1, doc2] = await Doctor.insertMany([
    {
      userId: doc1User._id,
      fullName: 'Dr. Ritu Dhoudiyal Kaushik',
      specialization: 'Dermatology',
      qualifications: 'MBBS, MD (Dermatology)',
      experienceYears: 8,
      bio: 'Specialist in clinical dermatology and skin health consultations.',
      consultationFee: 500,
      consultationModes: ['video', 'audio', 'in_clinic'],
      availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      timeSlots: [
        { start: '09:00', end: '13:00' },
        { start: '16:00', end: '20:00' },
      ],
      slotDurationMinutes: 30,
      accountStatus: 'active',
      isDemoData: true,
    },
    {
      userId: doc2User._id,
      fullName: 'Dr. Aditya Kaushik',
      specialization: 'Orthopedics',
      qualifications: 'MBBS, DNB (Gold Medalist)',
      experienceYears: 9,
      bio: 'Orthopedic specialist for joint, bone, and trauma care consultations.',
      consultationFee: 600,
      consultationModes: ['video', 'audio', 'in_clinic'],
      availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      timeSlots: [
        { start: '10:00', end: '14:00' },
        { start: '17:00', end: '20:30' },
      ],
      slotDurationMinutes: 30,
      accountStatus: 'active',
      isDemoData: true,
    },
    {
      userId: doc3User._id,
      fullName: 'Mrs. Mulan Devi Sahu',
      specialization: 'Community & Preventive Health',
      qualifications: 'Health Consultant',
      experienceYears: 6,
      bio: 'Community health guidance, preventive screenings, and rural care coordination.',
      consultationFee: 250,
      consultationModes: ['video', 'audio'],
      availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      timeSlots: [{ start: '09:00', end: '18:00' }],
      slotDurationMinutes: 30,
      accountStatus: 'active',
      isDemoData: true,
    },
  ]);

  // 4. Demo Patient Profile
  const patient = await Patient.create({
    userId: patientUser._id,
    fullName: patientUser.fullName,
    email: patientUser.email,
    phone: patientUser.phone,
    gender: 'male',
    dateOfBirth: new Date('1994-05-15'),
    bloodGroup: 'O+',
    addresses: [
      {
        label: 'Home',
        line1: 'Main Road, Near Bus Stand',
        city: 'Dantewada',
        state: 'Chhattisgarh',
        pincode: '494449',
        isDefault: true,
      },
    ],
    emergencyContact: {
      name: 'Priya Verma (Demo)',
      relation: 'Spouse',
      phone: '+91-9876500000',
    },
    medicalHistorySummary: 'Demo patient profile for platform verification.',
    allergies: ['None reported'],
    chronicConditions: [],
    consentForDoctorAccess: true,
    isDemoData: true,
  });

  // 5. Core Services Catalog
  await Service.insertMany([
    {
      name: 'Video Specialist Consultation',
      slug: 'video-specialist-consultation',
      description: 'Online video consultation with digital e-prescription.',
      category: 'online_consultation',
      price: 500,
      durationMinutes: 30,
      bookingRequirements: 'Valid patient profile and symptom summary',
      isDemoData: true,
    },
    {
      name: 'Preventive Full Body Diagnostic Panel',
      slug: 'preventive-full-body-panel',
      description: 'Comprehensive blood sugar, thyroid, liver, kidney, and CBC evaluation.',
      category: 'diagnostic_test',
      price: 1299,
      durationMinutes: 45,
      bookingRequirements: '8-10 hours fasting recommended',
      isDemoData: true,
    },
    {
      name: 'Home Nursing Visit',
      slug: 'home-nursing-visit',
      description: 'Trained nursing support for vitals, wound dressing, and post-hospital care.',
      category: 'home_care',
      price: 800,
      durationMinutes: 60,
      bookingRequirements: 'Confirmed residential address in service area',
      isDemoData: true,
    },
  ]);

  // 6. Diagnostic Tests (Demo Catalog)
  const [cbcTest] = await DiagnosticTest.insertMany([
    {
      name: 'Complete Blood Count (CBC)',
      category: 'Blood Tests',
      description: 'Evaluates red blood cells, white blood cells, hemoglobin, and platelets.',
      price: 350,
      preparationInstructions: 'No special fasting required.',
      sampleType: 'Blood (EDTA)',
      turnaroundTime: '12 Hours',
      isDemoData: true,
    },
    {
      name: 'Thyroid Profile (T3, T4, TSH)',
      category: 'Thyroid Tests',
      description: 'Measures thyroid hormone levels for metabolic screening.',
      price: 550,
      preparationInstructions: 'Morning sample preferred.',
      sampleType: 'Serum',
      turnaroundTime: '24 Hours',
      isDemoData: true,
    },
    {
      name: 'HbA1c & Fasting Blood Sugar',
      category: 'Diabetes Tests',
      description: '3-month average glucose control and fasting sugar evaluation.',
      price: 490,
      preparationInstructions: '8-10 hours overnight fasting required.',
      sampleType: 'Blood',
      turnaroundTime: '24 Hours',
      isDemoData: true,
    },
    {
      name: 'Liver Function Test (LFT)',
      category: 'Liver Function Tests',
      description: 'Assesses SGOT, SGPT, bilirubin, and serum protein markers.',
      price: 650,
      preparationInstructions: 'Avoid heavy meals 8 hours prior.',
      sampleType: 'Serum',
      turnaroundTime: '24 Hours',
      isDemoData: true,
    },
    {
      name: 'Kidney Function Test (KFT)',
      category: 'Kidney Function Tests',
      description: 'Measures urea, creatinine, uric acid, and electrolytes.',
      price: 650,
      preparationInstructions: 'Stay hydrated prior to sample collection.',
      sampleType: 'Serum',
      turnaroundTime: '24 Hours',
      isDemoData: true,
    },
    {
      name: 'Lipid Profile',
      category: 'Lipid Profile',
      description: 'Total cholesterol, HDL, LDL, and triglycerides cardiovascular screening.',
      price: 600,
      preparationInstructions: '10-12 hours fasting required.',
      sampleType: 'Serum',
      turnaroundTime: '24 Hours',
      isDemoData: true,
    },
  ]);

  // 7. Pharmacy Medicines (Demo Inventory)
  const futureDate = new Date();
  futureDate.setFullYear(futureDate.getFullYear() + 1);
  const [med1] = await Medicine.insertMany([
    {
      name: 'Paracetamol Tablets IP',
      brand: 'DemoPharma',
      composition: 'Paracetamol',
      strength: '650 mg',
      category: 'Analgesic & Antipyretic',
      price: 35,
      stockQuantity: 120,
      lowStockThreshold: 20,
      expiryDate: futureDate,
      supplierName: 'Demo Medical Distributors',
      requiresPrescription: false,
      description: 'Fever and mild pain relief tablet pack (Demo item).',
      isDemoData: true,
    },
    {
      name: 'Amoxicillin + Clavulanic Acid',
      brand: 'DemoCare',
      composition: 'Amoxicillin 500mg + Clavulanate 125mg',
      strength: '625 mg',
      category: 'Antibiotic',
      price: 195,
      stockQuantity: 40,
      lowStockThreshold: 15,
      expiryDate: futureDate,
      supplierName: 'Demo Medical Distributors',
      requiresPrescription: true,
      description: 'Prescription-only antibiotic; requires valid doctor prescription & pharmacist verification.',
      isDemoData: true,
    },
    {
      name: 'Metformin Hydrochloride SR',
      brand: 'DemoGluco',
      composition: 'Metformin Sustained Release',
      strength: '500 mg',
      category: 'Diabetes Care',
      price: 85,
      stockQuantity: 12,
      lowStockThreshold: 15,
      expiryDate: futureDate,
      supplierName: 'Demo Medical Distributors',
      requiresPrescription: true,
      description: 'Prescription glycemic management tablet (Demo low-stock example).',
      isDemoData: true,
    },
    {
      name: 'Oral Rehydration Salts (ORS)',
      brand: 'DemoHydrate',
      composition: 'WHO Formula Electrolytes',
      strength: '21.8 g Sachet',
      category: 'Hydration & General',
      price: 22,
      stockQuantity: 200,
      lowStockThreshold: 30,
      expiryDate: futureDate,
      supplierName: 'Demo Medical Distributors',
      requiresPrescription: false,
      description: 'Electrolyte replenishment sachet (Demo item).',
      isDemoData: true,
    },
  ]);

  // 8. Medical Equipment (Sales & Rental Demo)
  await MedicalEquipment.insertMany([
    {
      name: '5L Medical Oxygen Concentrator',
      category: 'Respiratory Support',
      description: 'Continuous flow 5 LPM home oxygen concentrator with nasal cannula kit.',
      purchasePrice: 38000,
      dailyRentalPrice: 450,
      weeklyRentalPrice: 2500,
      monthlyRentalPrice: 7500,
      stockQuantity: 5,
      rentalStockQuantity: 6,
      availableForSale: true,
      availableForRental: true,
      condition: 'Sanitized Refurbished',
      isDemoData: true,
    },
    {
      name: 'Semi-Fowler Hospital Bed with Mattress',
      category: 'Hospital Furniture',
      description: 'Adjustable backrest home-care hospital bed with side safety rails.',
      purchasePrice: 18500,
      dailyRentalPrice: 250,
      weeklyRentalPrice: 1400,
      monthlyRentalPrice: 4200,
      stockQuantity: 4,
      rentalStockQuantity: 8,
      availableForSale: true,
      availableForRental: true,
      condition: 'Good',
      isDemoData: true,
    },
    {
      name: 'Digital Multipara Patient Monitor / BP & SpO2 Kit',
      category: 'Monitoring Devices',
      description: 'Clinical-grade vitals monitor tracking SpO2, NIBP, ECG, and pulse.',
      purchasePrice: 24000,
      dailyRentalPrice: 350,
      weeklyRentalPrice: 2000,
      monthlyRentalPrice: 6000,
      stockQuantity: 6,
      rentalStockQuantity: 5,
      availableForSale: true,
      availableForRental: true,
      condition: 'New',
      isDemoData: true,
    },
    {
      name: 'Foldable Standard Wheelchair',
      category: 'Mobility Aids',
      description: 'Lightweight powder-coated wheelchair for home and clinic mobility.',
      purchasePrice: 6500,
      dailyRentalPrice: 120,
      weeklyRentalPrice: 650,
      monthlyRentalPrice: 1800,
      stockQuantity: 10,
      rentalStockQuantity: 10,
      availableForSale: true,
      availableForRental: true,
      condition: 'New',
      isDemoData: true,
    },
  ]);

  // 9. Corporate & Village Packages
  await CorporatePackage.insertMany([
    {
      name: 'Essential Corporate Workforce Checkup',
      targetAudience: 'corporate',
      description: 'Annual preventive health profile for employees including CBC, Sugar, Lipid, and Physician Teleconsultation.',
      inclusions: ['CBC & Blood Sugar', 'Lipid & Liver Panel', 'Online Doctor Review', 'Workplace Nutrition Workshop'],
      pricePerPerson: 1199,
      minGroupSize: 20,
      isDemoData: true,
    },
    {
      name: 'Executive Cardiac & Metabolic Package',
      targetAudience: 'corporate',
      description: 'Comprehensive half-yearly screening for senior leadership and high-stress teams.',
      inclusions: ['Full Body Biochemical Panel', 'Thyroid & HbA1c', 'Specialist Follow-up', 'Digital Health Report'],
      pricePerPerson: 2499,
      minGroupSize: 10,
      isDemoData: true,
    },
    {
      name: 'Community & Village Health Camp Package',
      targetAudience: 'village',
      description: 'Accessible rural health camp covering BP, diabetes, anemia screening, maternal guidance, and teleconsultation.',
      inclusions: ['BP & Glucose Screening', 'Hemoglobin & Thyroid Check', 'Telemedicine Doctor Connect', 'Hygiene & Nutrition Awareness'],
      pricePerPerson: 299,
      minGroupSize: 50,
      isDemoData: true,
    },
  ]);

  // 10. Sample Activity Records (Demo)
  const today = new Date().toISOString().slice(0, 10);
  const apt = await Appointment.create({
    appointmentCode: generateCode('APT'),
    patientId: patient._id,
    doctorId: doc1._id,
    consultationType: 'video',
    date: today,
    timeSlot: '11:00',
    reason: 'Demo consultation for skin rash follow-up',
    status: 'confirmed',
    paymentStatus: 'paid',
    feeAmount: doc1.consultationFee,
    roomId: `room_${doc1._id}_${patient._id}_demo`,
    isDemoData: true,
  });

  await Appointment.create({
    appointmentCode: generateCode('APT'),
    patientId: patient._id,
    doctorId: doc2._id,
    consultationType: 'in_clinic',
    date: today,
    timeSlot: '17:30',
    reason: 'Demo knee pain assessment',
    status: 'pending',
    paymentStatus: 'pending',
    feeAmount: doc2.consultationFee,
    roomId: `room_${doc2._id}_${patient._id}_demo2`,
    isDemoData: true,
  });

  await LabBooking.create({
    bookingCode: generateCode('LAB'),
    patientId: patient._id,
    testId: cbcTest._id,
    testName: cbcTest.name,
    price: cbcTest.price,
    preferredDate: today,
    collectionType: 'home_collection',
    address: 'Main Road, Dantewada, Chhattisgarh - 494449',
    assignedStaffId: labUser._id,
    status: 'confirmed',
    paymentStatus: 'paid',
    isDemoData: true,
  });

  await PharmacyOrder.create({
    orderCode: generateCode('PHM'),
    patientId: patient._id,
    items: [
      {
        medicineId: med1._id,
        name: med1.name,
        quantity: 2,
        unitPrice: med1.price,
        requiresPrescription: false,
      },
    ],
    totalAmount: med1.price * 2,
    requiresPrescription: false,
    shippingAddress: 'Main Road, Dantewada, Chhattisgarh - 494449',
    status: 'processing',
    paymentStatus: 'paid',
    isDemoData: true,
  });

  await HomeCareRequest.create({
    requestCode: generateCode('HMC'),
    patientId: patient._id,
    serviceType: 'Post-Operative Home Nursing',
    requiredDate: today,
    preferredTime: '10:00 AM',
    address: 'Main Road, Dantewada, Chhattisgarh - 494449',
    assignedStaffId: homecareUser._id,
    feeAmount: 800,
    status: 'assigned',
    paymentStatus: 'paid',
    isDemoData: true,
  });

  await Payment.create({
    transactionCode: generateCode('PAY'),
    userId: patientUser._id,
    patientId: patient._id,
    entityType: 'appointment',
    entityId: apt._id,
    amount: doc1.consultationFee,
    provider: 'test_simulator',
    razorpayOrderId: 'order_demo_seed_1',
    razorpayPaymentId: 'pay_demo_seed_1',
    status: 'paid',
    isDemoData: true,
  });

  console.log('Seeded initial demo dataset (isDemoData: true).');
  return { seeded: true };
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  dotenv.config();
  connectDatabase()
    .then(() => seedIfEmpty())
    .then((res) => {
      console.log('Seed complete:', res);
      return disconnectDatabase();
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

