import { z } from 'zod';
import {
  usernameSchema,
  passwordSchema,
  otpCodeSchema,
  confirmPasswordError,
} from './common.js';

const credentialsBaseSchema = z.object({
  username: usernameSchema,
  password: passwordSchema,
});

export const loginSchema = credentialsBaseSchema.extend({
  recaptchaToken: z.string().min(1, '缺少 reCAPTCHA 驗證權杖'),
});

export const registerSchema = credentialsBaseSchema
  .extend({
    name: z.string().min(1, '姓名為必填'),
    confirmPassword: z.string(),
  })
  .refine(
    (data) => data.password === data.confirmPassword,
    confirmPasswordError,
  );

export const login2FASchema = z.object({
  totpCode: otpCodeSchema(),
});

export const verify2FASchema = z.object({
  token: otpCodeSchema('請提供 6 位數驗證碼'),
});

export const resetPasswordSchema = z
  .object({
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine(
    (data) => data.newPassword === data.confirmPassword,
    confirmPasswordError,
  );

export type LoginBody = z.infer<typeof loginSchema>;
export type RegisterBody = z.infer<typeof registerSchema>;
export type Login2FABody = z.infer<typeof login2FASchema>;
export type Verify2FABody = z.infer<typeof verify2FASchema>;
export type ResetPasswordBody = z.infer<typeof resetPasswordSchema>;
