import PDFDocument from 'pdfkit';

export function generatePrescriptionPdf(prescription, doctor, patient) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Header
    doc.fontSize(18).fillColor('#0f766e').text('New Tech Solutions India Limited', { align: 'left' });
    doc.fontSize(9).fillColor('#475569').text('Narayan Mandir Ke Samne, RK Complex First Floor, Main Road Dantewada, C.G. - 494449');
    doc.text('Phone: +91-8770493017 | Email: newtechsolutioncg@gmail.com');
    doc.moveDown(0.5);
    doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor('#cbd5e1').stroke();
    doc.moveDown(1);

    doc.fontSize(14).fillColor('#0f172a').text('DIGITAL MEDICAL PRESCRIPTION', { align: 'center' });
    doc.moveDown(0.8);

    doc.fontSize(10).fillColor('#334155');
    doc.text(`Prescription ID: ${prescription.prescriptionCode}`);
    doc.text(`Date: ${new Date(prescription.createdAt).toLocaleDateString('en-IN')}`);
    doc.text(`Doctor: ${doctor?.fullName || 'Consulting Doctor'} (${doctor?.qualifications || ''})`);
    doc.text(`Specialization: ${doctor?.specialization || ''}`);
    doc.text(`Patient: ${patient?.fullName || 'Patient'} | Gender: ${patient?.gender || 'N/A'}`);
    doc.moveDown(0.8);

    doc.fontSize(11).fillColor('#0f172a').text('Diagnosis / Clinical Assessment:');
    doc.fontSize(10).fillColor('#334155').text(prescription.diagnosis || '-');
    doc.moveDown(0.8);

    doc.fontSize(11).fillColor('#0f172a').text('Prescribed Medications:');
    doc.moveDown(0.4);
    (prescription.medications || []).forEach((med, idx) => {
      doc.fontSize(10).fillColor('#0f172a').text(`${idx + 1}. ${med.name} — ${med.dosage}`);
      doc.fontSize(9).fillColor('#475569').text(
        `   Frequency: ${med.frequency} | Duration: ${med.duration}${med.instructions ? ` | Instructions: ${med.instructions}` : ''}`
      );
      doc.moveDown(0.3);
    });

    if (prescription.advice) {
      doc.moveDown(0.5);
      doc.fontSize(11).fillColor('#0f172a').text('Clinical Advice:');
      doc.fontSize(10).fillColor('#334155').text(prescription.advice);
    }

    if (prescription.followUpDate) {
      doc.moveDown(0.5);
      doc.fontSize(10).fillColor('#0f766e').text(`Follow-up Date: ${prescription.followUpDate}`);
    }

    doc.moveDown(2);
    doc.fontSize(8).fillColor('#64748b').text(
      'Generated electronically by New Tech Solutions India Limited Healthcare Platform. Valid for authorized clinical and pharmacy verification.',
      { align: 'center' }
    );

    doc.end();
  });
}

export function generateReportPdf(title, columns, rows) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(16).fillColor('#0f766e').text('New Tech Solutions India Limited');
    doc.fontSize(12).fillColor('#0f172a').text(title);
    doc.fontSize(9).fillColor('#64748b').text(`Generated at: ${new Date().toLocaleString('en-IN')}`);
    doc.moveDown(1);

    doc.fontSize(9).fillColor('#0f172a').text(columns.join(' | '));
    doc.moveTo(40, doc.y + 2).lineTo(555, doc.y + 2).strokeColor('#cbd5e1').stroke();
    doc.moveDown(0.6);

    rows.slice(0, 200).forEach((row) => {
      const line = columns.map((c) => String(row[c] ?? '')).join(' | ');
      doc.fontSize(8.5).fillColor('#334155').text(line);
      doc.moveDown(0.25);
    });

    doc.end();
  });
}

