import { Request, Response, NextFunction, RequestHandler } from "express";

import { ParamsDictionary } from "express-serve-static-core";

export const asyncHandler = <
  P = ParamsDictionary,
  ResBody = any,
  ReqBody = any,
>(
  fn: (
    req: Request<P, ResBody, ReqBody>,
    res: Response<ResBody>,
    next: NextFunction,
  ) => Promise<void>,
): RequestHandler<P, ResBody, ReqBody> => {
  return (req, res, next) => {
    Promise.resolve()
      .then(() => fn(req, res, next))
      .catch(next);
  };
};
