import { Request, Response, NextFunction, RequestHandler } from 'express';

/**
 * Async handler wrapper to catch unhandled async errors in Express routes
 * and forward them to the central error handling middleware.
 */
export const asyncHandler = (fn: Function): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
