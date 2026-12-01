import { Router } from 'express';
import { body } from 'express-validator';
import * as authCtrl from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler, validateRequest } from '../middleware/errorHandler.js';

const router = Router();

router.post(
  '/register',
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    validateRequest,
  ],
  asyncHandler(authCtrl.register)
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
    validateRequest,
  ],
  asyncHandler(authCtrl.login)
);

router.post('/refresh', asyncHandler(authCtrl.refresh));
router.post('/logout', asyncHandler(authCtrl.logout));
router.get('/me', requireAuth, asyncHandler(authCtrl.me));
router.post('/forgot-password', asyncHandler(authCtrl.forgotPassword));
router.post('/reset-password', asyncHandler(authCtrl.resetPassword));
router.post('/verify-email', asyncHandler(authCtrl.verifyEmail));
router.post('/change-password', requireAuth, asyncHandler(authCtrl.changePassword));

export default router;

