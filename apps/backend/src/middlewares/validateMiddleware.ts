import type { Request, Response, NextFunction } from 'express';
import type { ZodError, ZodObject } from 'zod';
import AppError from '../utils/AppError.js';

const validate = (schema: ZodObject) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (err) {
      const zodError = err as ZodError;
      const errorPath = zodError.issues.map((e) => e.path.join('.')).join(', ');
      next(new AppError(`欄位 ${errorPath} 驗證失敗`, 400));
    }
  };
};

export default validate;
