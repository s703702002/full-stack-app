import type { Request, Response, NextFunction } from 'express';
import { RecaptchaEnterpriseServiceClient } from '@google-cloud/recaptcha-enterprise';
import logger from '../utils/logger.js';
import AppError from '../utils/AppError.js';
import { env } from '../utils/validateEnv.js';

const recaptchaClient = new RecaptchaEnterpriseServiceClient();

const PROJECT_ID = env.GCP_PROJECT_ID!;
const SITE_KEY = env.RECAPTCHA_SITE_KEY!;
const MIN_SCORE = Number(env.RECAPTCHA_MIN_SCORE ?? 0.5);

interface AssessOptions {
  token: string;
  expectedAction: string;
  userIpAddress?: string;
  userAgent?: string;
}

async function evaluateRecaptcha({
  token,
  expectedAction,
  userIpAddress,
  userAgent,
}: AssessOptions): Promise<{ ok: boolean; score?: number; reason?: string }> {
  const parent = recaptchaClient.projectPath(PROJECT_ID);

  const [response] = await recaptchaClient.createAssessment({
    parent,
    assessment: {
      event: {
        token,
        siteKey: SITE_KEY,
        userIpAddress,
        userAgent,
      },
    },
  });

  if (!response.tokenProperties?.valid) {
    return {
      ok: false,
      reason: `Invalid token: ${response.tokenProperties?.invalidReason}`,
    };
  }

  if (response.tokenProperties.action !== expectedAction) {
    return {
      ok: false,
      reason: `Action mismatch: expected ${expectedAction}, got ${response.tokenProperties.action}`,
    };
  }

  const score = response.riskAnalysis?.score ?? 0;
  if (score < MIN_SCORE) {
    return {
      ok: false,
      score,
      reason: `Low risk score: ${score}`,
    };
  }

  return { ok: true, score };
}

/**
 * 可複用的 Express Middleware 工廠函式
 * 用法：verifyRecaptcha('LOGIN')
 */
export function verifyRecaptcha(expectedAction: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    // 允許在測試環境透過環境變數跳過驗證
    if (env.RECAPTCHA_ENABLED === 'false') {
      return next();
    }

    const token = req.body?.recaptchaToken;

    const result = await evaluateRecaptcha({
      token,
      expectedAction,
      userIpAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    if (!result.ok) {
      logger.warn(result.reason, '[reCAPTCHA Blocked]');
      throw new AppError('安全驗證未通過，請重試', 403);
    }

    return next();
  };
}
