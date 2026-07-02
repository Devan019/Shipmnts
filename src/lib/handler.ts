import type { NextFunction, Request, Response } from "express";

//helper for try-catch with req-res
export const expressAsyncHandler = (fn: any) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await fn(req, res, next);
    } catch (error) {
      next(error);
    }
  }
}

//helper for try-catch
export const asyncHandler = (fn: any) => {
  return async (...args: any[]) => {
    try {
      return await fn(...args);
    } catch (error) {
      console.error(error);
      throw error;
    }
  };
};
