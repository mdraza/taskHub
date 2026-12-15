import { Request, Response, NextFunction } from "express";

import { ZodType } from "zod";

type ValidationSource = "body" | "params" | "query";

export const validate = (
  schema: ZodType,
  source: ValidationSource = "body",
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      next(result.error);
      return;
    }

    res.locals.validated = {
      ...res.locals.validated,
      [source]: result.data,
    };

    next();
  };
};
