import type { NextFunction, Request, Response } from "express";

type AsyncRequestHandler<P = Record<string, string>> = (
  req: Request<P>,
  res: Response,
  next: NextFunction,
) => unknown;

// Wraps a route handler so thrown or rejected errors reach the error handler via next().
export function asyncHandler<P = Record<string, string>>(handler: AsyncRequestHandler<P>) {
  return (req: Request<P>, res: Response, next: NextFunction): void => {
    try {
      Promise.resolve(handler(req, res, next)).catch(next);
    } catch (error) {
      next(error);
    }
  };
}
