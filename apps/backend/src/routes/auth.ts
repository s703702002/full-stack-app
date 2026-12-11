import express from 'express';
import {
  login,
  login2FA,
  register,
  forgotPassword,
  resetPassword,
  logout,
  setup2FA,
  verify2FA,
  googleAuth,
  googleCallback,
} from '../controllers/authController.js';
import { checkAuthenticated } from '../middlewares/auth.js';
import { accountAuthLimiter, authLimiter } from '../middlewares/rateLimiter.js';
import validate from '../middlewares/validateMiddleware.js';
import {
  registerSchema,
  login2FASchema,
  loginSchema,
  verify2FASchema,
  resetPasswordSchema,
} from '@full-stack-app/shared';
import { verifyRecaptcha } from '../middlewares/recaptcha.js';

const router = express.Router();

router.use(authLimiter); // 對所有 auth 路由套用嚴格限流，避免暴力攻擊

router.post(
  '/login',
  validate(loginSchema),
  verifyRecaptcha('LOGIN'),
  accountAuthLimiter,
  login,
);
router.post('/login-2fa', validate(login2FASchema), login2FA);
router.post('/register', validate(registerSchema), register);
router.post('/forgot-password', forgotPassword);
router.post(
  '/reset-password/:token',
  validate(resetPasswordSchema),
  authLimiter,
  resetPassword,
);
router.get('/google', googleAuth);
router.get('/google/callback', googleCallback);

router.get('/2fa/setup', checkAuthenticated, setup2FA);
router.post('/logout', checkAuthenticated, logout);
router.post(
  '/2fa/verify',
  validate(verify2FASchema),
  checkAuthenticated,
  verify2FA,
);

export default router;
