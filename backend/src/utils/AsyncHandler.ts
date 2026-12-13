import type { Request, Response, NextFunction } from 'express';

const AsyncHandler = async (fn: Function) => async (req: Request, res: Response, next: NextFunction) => {
    try {
        return await fn(req, res, next);
    } catch (error) {
        const err = error as Error & { code?: number };
        res.status(err.code || 500).json({
            success: false,
            message: err.message,
        });
    }
}

export default AsyncHandler;