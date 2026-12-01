import nodemailer from 'nodemailer';
import Notification from '../models/Notification.js';

let ioInstance = null;

export function setSocketIO(io) {
  ioInstance = io;
}

export function getSocketIO() {
  return ioInstance;
}

function getTransporter() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

export async function sendEmail({ to, subject, text, html }) {
  if (!to) return { sent: false, reason: 'No recipient' };
  const transporter = getTransporter();
  if (!transporter) {
    console.log(`[Email Dev Preview] To: ${to} | Subject: ${subject} | ${text}`);
    return { sent: false, mode: 'dev_preview' };
  }
  await transporter.sendMail({
    from: process.env.SMTP_FROM || 'newtechsolutioncg@gmail.com',
    to,
    subject,
    text,
    html,
  });
  return { sent: true, mode: 'smtp' };
}

export async function sendSmsOrWhatsApp({ phone, message, channel = 'sms' }) {
  if (!phone) return { sent: false, reason: 'No phone number' };
  const provider = process.env.SMS_PROVIDER || 'mock';
  if (provider === 'mock' || !process.env.SMS_API_KEY) {
    console.log(`[${channel.toUpperCase()} Dev Preview] To: ${phone} | ${message}`);
    return { sent: false, mode: 'dev_preview' };
  }
  // Configurable provider webhook dispatch
  if (channel === 'whatsapp' && process.env.WHATSAPP_API_URL) {
    await fetch(process.env.WHATSAPP_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.WHATSAPP_API_TOKEN || ''}`,
      },
      body: JSON.stringify({ to: phone, message }),
    });
    return { sent: true, mode: 'whatsapp_webhook' };
  }
  return { sent: false, mode: 'unconfigured' };
}

export async function notifyUser({
  userId,
  email,
  phone,
  title,
  message,
  type = 'info',
  entityType = '',
  entityId = '',
  sendExternal = false,
}) {
  if (!userId) return null;
  const notif = await Notification.create({
    userId,
    title,
    message,
    type,
    entityType,
    entityId: String(entityId || ''),
  });

  if (ioInstance) {
    ioInstance.to(`user:${String(userId)}`).emit('notification:new', notif);
  }

  if (sendExternal && email) {
    sendEmail({ to: email, subject: title, text: message }).catch(() => {});
  }
  if (sendExternal && phone) {
    sendSmsOrWhatsApp({ phone, message }).catch(() => {});
  }

  return notif;
}

