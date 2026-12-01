import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { createApp } from '../app.js';
import { seedIfEmpty } from '../utils/seed.js';

process.env.NODE_ENV = 'test';
process.env.USE_MEMORY_DB = 'true';

let app;
let adminToken;
let doctorToken;
let patientToken;
let secondPatientToken;
let seededDoctorId;
let createdAppointmentId;
let createdPrescriptionId;

before(async () => {
  await connectDatabase();
  await seedIfEmpty();
  app = createApp();
});

after(async () => {
  await disconnectDatabase();
});

describe('New Tech Solutions Healthcare Platform API', () => {
  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });

  it('Public endpoints return seeded doctors, diagnostics, medicines, equipment, packages', async () => {
    const [docs, tests, meds, eq, pkgs] = await Promise.all([
      request(app).get('/api/doctors'),
      request(app).get('/api/diagnostics'),
      request(app).get('/api/medicines'),
      request(app).get('/api/equipment'),
      request(app).get('/api/corporate-packages'),
    ]);
    assert.equal(docs.status, 200);
    assert.ok(docs.body.doctors.length >= 3);
    seededDoctorId = docs.body.doctors[0]._id;

    assert.equal(tests.status, 200);
    assert.ok(tests.body.tests.length >= 6);
    assert.equal(meds.status, 200);
    assert.ok(meds.body.medicines.length >= 4);
    assert.equal(eq.status, 200);
    assert.ok(eq.body.equipment.length >= 4);
    assert.equal(pkgs.status, 200);
    assert.ok(pkgs.body.packages.length >= 3);
  });

  it('Enforces DPDP consent during registration and supports login + refresh', async () => {
    const failReg = await request(app).post('/api/auth/register').send({
      fullName: 'No Consent User',
      email: 'noconsent@example.com',
      password: 'Password@123',
      consentAccepted: false,
    });
    assert.equal(failReg.status, 400);

    const reg = await request(app).post('/api/auth/register').send({
      fullName: 'Second Test Patient',
      email: 'patient2@example.com',
      phone: '+91-9999988888',
      password: 'Password@123',
      consentAccepted: true,
    });
    assert.equal(reg.status, 201);
    secondPatientToken = reg.body.accessToken;

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@newtechhealth.demo',
      password: 'Password@123',
    });
    assert.equal(adminLogin.status, 200);
    adminToken = adminLogin.body.accessToken;

    const docLogin = await request(app).post('/api/auth/login').send({
      email: 'dr.ritu@newtechhealth.demo',
      password: 'Password@123',
    });
    assert.equal(docLogin.status, 200);
    doctorToken = docLogin.body.accessToken;

    const patLogin = await request(app).post('/api/auth/login').send({
      email: 'patient@newtechhealth.demo',
      password: 'Password@123',
    });
    assert.equal(patLogin.status, 200);
    patientToken = patLogin.body.accessToken;
  });

  it('Enforces RBAC: patient cannot access admin endpoints', async () => {
    const res1 = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${patientToken}`);
    assert.equal(res1.status, 403);

    const res2 = await request(app)
      .get('/api/admin/reports?type=appointments&format=csv')
      .set('Authorization', `Bearer ${patientToken}`);
    assert.equal(res2.status, 403);
  });

  it('Books an appointment and prevents double booking the same doctor slot', async () => {
    const date = '2026-12-15';
    const timeSlot = '10:30';

    const book1 = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({
        doctorId: seededDoctorId,
        consultationType: 'video',
        date,
        timeSlot,
        reason: 'Follow-up skin check',
      });
    assert.equal(book1.status, 201);
    createdAppointmentId = book1.body.appointment._id;

    // Second patient tries same doctor + date + timeSlot
    const book2 = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${secondPatientToken}`)
      .send({
        doctorId: seededDoctorId,
        consultationType: 'video',
        date,
        timeSlot,
        reason: 'Conflicting slot attempt',
      });
    assert.equal(book2.status, 409);
  });

  it('Prevents unauthorized cross-patient access to private appointments and records', async () => {
    const crossApt = await request(app)
      .get(`/api/appointments/${createdAppointmentId}`)
      .set('Authorization', `Bearer ${secondPatientToken}`);
    assert.equal(crossApt.status, 403);

    const patProfile = await request(app)
      .get('/api/patients/me')
      .set('Authorization', `Bearer ${patientToken}`);
    const firstPatientId = patProfile.body.patient._id;

    const crossProfile = await request(app)
      .get(`/api/patients/${firstPatientId}`)
      .set('Authorization', `Bearer ${secondPatientToken}`);
    assert.equal(crossProfile.status, 403);
  });

  it('Doctor accepts appointment, issues prescription, and downloads prescription PDF', async () => {
    const accept = await request(app)
      .patch(`/api/appointments/${createdAppointmentId}`)
      .set('Authorization', `Bearer ${doctorToken}`)
      .send({ status: 'confirmed', consultationNotes: 'Apply topical cream twice daily' });
    assert.equal(accept.status, 200);
    assert.equal(accept.body.appointment.status, 'confirmed');

    const rx = await request(app)
      .post('/api/prescriptions')
      .set('Authorization', `Bearer ${doctorToken}`)
      .send({
        appointmentId: createdAppointmentId,
        diagnosis: 'Mild contact dermatitis',
        medications: [
          {
            name: 'Hydrocortisone Cream 1%',
            dosage: 'Topical thin layer',
            frequency: 'Twice daily',
            duration: '7 Days',
            instructions: 'External use only',
          },
        ],
        advice: 'Avoid harsh soaps',
      });
    assert.equal(rx.status, 201);
    createdPrescriptionId = rx.body.prescription._id;

    const pdfRes = await request(app)
      .get(`/api/prescriptions/${createdPrescriptionId}/pdf`)
      .set('Authorization', `Bearer ${patientToken}`);
    assert.equal(pdfRes.status, 200);
    assert.ok(pdfRes.headers['content-type'].includes('application/pdf'));
  });

  it('Creates and verifies test-mode payment and updates appointment paymentStatus', async () => {
    const orderRes = await request(app)
      .post('/api/payments/create-order')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({ entityType: 'appointment', entityId: createdAppointmentId });
    assert.equal(orderRes.status, 201);

    const verifyRes = await request(app)
      .post('/api/payments/verify')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({
        paymentId: orderRes.body.payment._id,
        razorpayOrderId: orderRes.body.order.orderId,
        razorpayPaymentId: 'pay_test_integration_1',
      });
    assert.equal(verifyRes.status, 200);
    assert.equal(verifyRes.body.payment.status, 'paid');

    const aptRes = await request(app)
      .get(`/api/appointments/${createdAppointmentId}`)
      .set('Authorization', `Bearer ${patientToken}`);
    assert.equal(aptRes.body.appointment.paymentStatus, 'paid');
  });

  it('Enforces prescription upload for Rx pharmacy orders and protected lab report access', async () => {
    const medsRes = await request(app).get('/api/medicines');
    const rxMed = medsRes.body.medicines.find((m) => m.requiresPrescription);
    assert.ok(rxMed);

    const failOrder = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({
        items: [{ medicineId: rxMed._id, quantity: 1 }],
        shippingAddress: 'Main Road Dantewada',
      });
    assert.equal(failOrder.status, 400);

    // Lab report upload & protected download
    const bookingsRes = await request(app)
      .get('/api/lab-bookings')
      .set('Authorization', `Bearer ${patientToken}`);
    const bookingId = bookingsRes.body.bookings[0]._id;

    const uploadRes = await request(app)
      .post(`/api/lab-bookings/${bookingId}/report`)
      .set('Authorization', `Bearer ${adminToken}`)
      .field('summary', 'CBC values within normal range')
      .attach('file', Buffer.from('%PDF-1.4\n%Demo Lab Report\n'), 'cbc-report.pdf');
    assert.equal(uploadRes.status, 201);
    const fileKey = uploadRes.body.report.fileKey;

    const unauthorizedDownload = await request(app)
      .get(`/api/files/${fileKey}`)
      .set('Authorization', `Bearer ${secondPatientToken}`);
    assert.equal(unauthorizedDownload.status, 403);

    const authorizedDownload = await request(app)
      .get(`/api/files/${fileKey}`)
      .set('Authorization', `Bearer ${patientToken}`);
    assert.equal(authorizedDownload.status, 200);
  });

  it('Admin overview & CSV/PDF report exports succeed', async () => {
    const overview = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(overview.status, 200);
    assert.ok(overview.body.metrics.totalPatients >= 2);
    assert.ok(overview.body.metrics.totalRevenue > 0);

    const csv = await request(app)
      .get('/api/admin/reports?type=appointments&format=csv')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(csv.status, 200);
    assert.ok(csv.headers['content-type'].includes('text/csv'));

    const pdf = await request(app)
      .get('/api/admin/reports?type=revenue&format=pdf')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(pdf.status, 200);
    assert.ok(pdf.headers['content-type'].includes('application/pdf'));
  });
});

