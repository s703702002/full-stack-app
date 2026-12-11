import { z } from 'zod';

export const usernameSchema = z
  .string()
  .min(3, '帳號至少需 3 個字元')
  .max(20, '帳號不能超過 20 個字元');

export const passwordSchema = z.string().min(6, '密碼至少需 6 個字元');

export const otpCodeSchema = (lengthMessage = '驗證碼必須剛好是 6 位數字') =>
  z.string().length(6, lengthMessage).regex(/^\d+$/, '驗證碼只能包含數字');

export const confirmPasswordError = {
  message: '兩次輸入的密碼不一致',
  path: ['confirmPassword'],
};
