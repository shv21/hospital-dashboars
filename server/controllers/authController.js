import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import User from '../models/User.js';
import Patient from '../models/Patient.js';
import {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/tokens.js';
import { recordAudit } from '../utils/audit.js';
import { sendEmail } from '../services/notificationService.js';

function getCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    sameSite: isProd ? 'none' : 'lax',
    secure: isProd,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

async function issueTokensAndRespond(user, res, statusCode = 200) {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  user.refreshTokenHash = hashToken(refreshToken);
  user.lastLoginAt = new Date();
  await user.save();

  res.cookie('nt_refresh_token', refreshToken, getCookieOptions());
  return res.status(statusCode).json({
    accessToken,
    user: user.toSafeJSON(),
  });
}

export async function register(req, res) {
  const { fullName, email, phone, password, gender, dateOfBirth, consentAccepted } = req.body;
  if (!consentAccepted) {
    return res.status(400).json({ message: 'DPDP Act data consent is required to register' });
  }
  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    return res.status(409).json({ message: 'An account with this email already exists' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const verifyToken = crypto.randomBytes(20).toString('hex');

  const user = await User.create({
    fullName: fullName.trim(),
    email: email.toLowerCase().trim(),
    phone: phone?.trim() || '',
    passwordHash,
    role: 'patient',
    emailVerifyToken: hashToken(verifyToken),
    consentAccepted: true,
    consentAcceptedAt: new Date(),
  });

  await Patient.create({
    userId: user._id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    gender: gender || 'prefer_not_to_say',
    dateOfBirth: dateOfBirth || undefined,
    consentForDoctorAccess: true,
  });

  sendEmail({
    to: user.email,
    subject: 'Welcome to New Tech Solutions Healthcare',
    text: `Hello ${user.fullName}, your patient account has been created. Verify token: ${verifyToken}`,
  }).catch(() => {});

  await recordAudit({
    req,
    actorId: user._id,
    actorRole: user.role,
    action: 'USER_REGISTER',
    resourceType: 'User',
    resourceId: user._id,
  });

  return issueTokensAndRespond(user, res, 201);
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  if (!user.isActive) {
    return res.status(403).json({ message: 'Account is deactivated. Contact support.' });
  }

  await recordAudit({
    req,
    actorId: user._id,
    actorRole: user.role,
    action: 'USER_LOGIN',
    resourceType: 'User',
    resourceId: user._id,
  });

  return issueTokensAndRespond(user, res, 200);
}

export async function refresh(req, res) {
  const token = req.cookies?.nt_refresh_token || req.body?.refreshToken;
  if (!token) {
    return res.status(401).json({ message: 'Refresh token missing' });
  }
  try {
    const decoded = verifyRefreshToken(token);
    const user = await User.findById(decoded.sub).select('+refreshTokenHash');
    if (!user || !user.isActive || user.refreshTokenHash !== hashToken(token)) {
      return res.status(401).json({ message: 'Refresh token invalid or revoked' });
    }
    return issueTokensAndRespond(user, res, 200);
  } catch {
    return res.status(401).json({ message: 'Refresh token expired' });
  }
}

export async function logout(req, res) {
  if (req.user) {
    await User.findByIdAndUpdate(req.user._id, { $unset: { refreshTokenHash: 1 } });
  }
  const { maxAge: _omit, ...clearOpts } = getCookieOptions();
  res.clearCookie('nt_refresh_token', clearOpts);
  return res.json({ message: 'Logged out successfully' });
}

export async function me(req, res) {
  return res.json({ user: req.user.toSafeJSON() });
}

export async function forgotPassword(req, res) {
  const { email } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase().trim() });
  if (user) {
    const rawToken = crypto.randomBytes(24).toString('hex');
    user.passwordResetToken = hashToken(rawToken);
    user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();
    await sendEmail({
      to: user.email,
      subject: 'Password Reset - New Tech Solutions Healthcare',
      text: `Use this password reset token within 30 minutes: ${rawToken}`,
    });
  }
  return res.json({ message: 'If an account exists for that email, reset instructions have been sent.' });
}

export async function resetPassword(req, res) {
  const { token, newPassword } = req.body;
  const user = await User.findOne({
    passwordResetToken: hashToken(token),
    passwordResetExpires: { $gt: new Date() },
  });
  if (!user) {
    return res.status(400).json({ message: 'Invalid or expired reset token' });
  }
  user.passwordHash = await bcrypt.hash(newPassword, 10);
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  user.refreshTokenHash = undefined;
  await user.save();
  return res.json({ message: 'Password reset successful. Please sign in.' });
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!user || !(await user.comparePassword(currentPassword))) {
    return res.status(400).json({ message: 'Current password is incorrect' });
  }
  user.passwordHash = await bcrypt.hash(newPassword, 10);
  await user.save();
  return res.json({ message: 'Password updated successfully' });
}

export async function verifyEmail(req, res) {
  const { token } = req.body;
  const user = await User.findOne({ emailVerifyToken: hashToken(token) });
  if (!user) {
    return res.status(400).json({ message: 'Invalid verification token' });
  }
  user.isEmailVerified = true;
  user.emailVerifyToken = undefined;
  await user.save();
  return res.json({ message: 'Email verified successfully' });
}

