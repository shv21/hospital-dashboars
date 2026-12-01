import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const ACCESS_SECRET = () => process.env.JWT_ACCESS_SECRET || 'dev_access_secret_fallback_key_32chars';
const REFRESH_SECRET = () => process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret_fallback_key_32chars';

export function signAccessToken(user) {
  return jwt.sign(
    { sub: String(user._id), role: user.role, email: user.email },
    ACCESS_SECRET(),
    { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m' }
  );
}

export function signRefreshToken(user) {
  return jwt.sign(
    { sub: String(user._id), type: 'refresh' },
    REFRESH_SECRET(),
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, ACCESS_SECRET());
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, REFRESH_SECRET());
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

export function generateCode(prefix) {
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  const ts = Date.now().toString().slice(-5);
  return `${prefix}-${ts}-${rand}`;
}

