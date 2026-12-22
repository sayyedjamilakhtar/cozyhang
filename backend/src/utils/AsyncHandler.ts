import type { Request, Response, NextFunction } from "express";

type AsyncRequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<unknown>;

const AsyncHandler =
  (fn: AsyncRequestHandler) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      return await fn(req, res, next);
    } catch (error) {
      const err = error as Error & { statusCode?: number; code?: number };
      res.status(err.statusCode || err.code || 500).json({
        success: false,
        message: err.message || "Something went wrong",
      });
    }
  };

export default AsyncHandler;
