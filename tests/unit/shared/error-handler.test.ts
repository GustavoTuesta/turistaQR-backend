import { describe, it, expect, vi } from "vitest";
import express, { Request, Response, NextFunction } from "express";
import request from "supertest";
import { AppError, BadRequestError, NotFoundError } from "../../../src/shared/errors/app-error.js";
import { errorHandler } from "../../../src/shared/middleware/error-handler.js";

describe("Error Handler Middleware (Information Disclosure Threat Mitigation)", () => {
  it("should sanitize 500 internal errors and omit stack traces in API responses", async () => {
    const app = express();
    app.use(express.json());

    // Route throwing an unexpected internal error with sensitive info in stack
    app.get("/test-error", () => {
      throw new Error("Sensitive database credentials or SQL query leaked in internal crash");
    });

    app.use(errorHandler);

    // Suppress console.error in test output
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await request(app).get("/test-error");

    consoleSpy.mockRestore();

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      success: false,
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: "An unexpected error occurred",
      },
    });

    // Verify stack trace is NEVER leaked in response envelope
    expect(response.body.error.stack).toBeUndefined();
    expect(JSON.stringify(response.body)).not.toContain("Sensitive database credentials");
    expect(JSON.stringify(response.body)).not.toContain("at ");
  });

  it("should format operational AppError with custom code and message without stack trace", async () => {
    const app = express();
    app.use(express.json());

    app.get("/test-bad-request", () => {
      throw new BadRequestError("Invalid input parameter provided");
    });

    app.get("/test-not-found", () => {
      throw new NotFoundError("Requested entity does not exist");
    });

    app.use(errorHandler);

    const resBadRequest = await request(app).get("/test-bad-request");
    expect(resBadRequest.status).toBe(400);
    expect(resBadRequest.body).toEqual({
      success: false,
      error: {
        code: "BAD_REQUEST",
        message: "Invalid input parameter provided",
      },
    });
    expect(resBadRequest.body.error.stack).toBeUndefined();

    const resNotFound = await request(app).get("/test-not-found");
    expect(resNotFound.status).toBe(404);
    expect(resNotFound.body).toEqual({
      success: false,
      error: {
        code: "NOT_FOUND",
        message: "Requested entity does not exist",
      },
    });
    expect(resNotFound.body.error.stack).toBeUndefined();
  });
});
