import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/app-error.js";

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
      },
    });
    return;
  }

  // Handle body-parser payload limit exceeded (413)
  if (err.type === "entity.too.large" || err.status === 413 || err.statusCode === 413) {
    res.status(413).json({
      success: false,
      error: {
        code: "PAYLOAD_TOO_LARGE",
        message: "Request entity too large",
      },
    });
    return;
  }

  // Handle malformed JSON request body (400)
  const errorStatus = (err as { status?: number; statusCode?: number }).status ?? (err as { status?: number; statusCode?: number }).statusCode;
  if (err instanceof SyntaxError && "body" in err && errorStatus === 400) {
    res.status(400).json({
      success: false,
      error: {
        code: "BAD_REQUEST",
        message: "Invalid JSON in request body",
      },
    });
    return;
  }

  // Log unexpected errors internally for telemetry / debugging
  console.error("Unhandled Internal Server Error:", err);

  // Mitigate Information Disclosure: never return stack traces or internal details to client
  res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred",
    },
  });
}
