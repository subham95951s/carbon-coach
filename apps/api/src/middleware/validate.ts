import type { NextFunction, Request, Response } from 'express';
import type { AnyZodObject } from 'zod';

export const validate = (schema: AnyZodObject) => (req: Request, _res: Response, next: NextFunction) => {
  const result = schema.safeParse({ body: req.body, query: req.query, params: req.params });
  if (!result.success) {
    return next(new Error(result.error.issues.map((i) => i.message).join(', ')));
  }
  Object.assign(req, result.data);
  next();
};
