import { validationResult } from 'express-validator';

export class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

export function validateRequest(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: errors.array()[0]?.msg || 'Validation failed',
      errors: errors.array(),
    });
  }
  next();
}

export function notFoundHandler(_req, res) {
  res.status(404).json({ message: 'API route not found' });
}

export function errorHandler(err, _req, res, _next) {
  console.error('API Error:', err);
  if (err.code === 11000) {
    return res.status(409).json({
      message: 'Conflict: duplicate record or time slot already booked',
    });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource identifier' });
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }
  const status = err.statusCode || 500;
  res.status(status).json({
    message: err.message || 'Internal server error',
  });
}

