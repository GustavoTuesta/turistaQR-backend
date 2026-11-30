import { describe, it, expect } from "vitest";
import express from "express";
import request from "supertest";
import { validateQuery } from "../../../src/shared/middleware/validate.js";
import { paginationQuerySchema } from "../../../src/shared/schemas/pagination.js";
import { errorHandler } from "../../../src/shared/middleware/error-handler.js";

describe("Pagination Validation Middleware (DoS / Unbounded Queries Mitigation)", () => {
  const createTestApp = () => {
    const app = express();
    app.use(express.json());

    app.get("/items", validateQuery(paginationQuerySchema), (req, res) => {
      res.status(200).json({
        success: true,
        data: {
          page: req.query.page,
          limit: req.query.limit,
        },
      });
    });

    app.use(errorHandler);
    return app;
  };

  it("should apply default values page=1 and limit=20 when query parameters are omitted", async () => {
    const app = createTestApp();
    const response = await request(app).get("/items");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      data: {
        page: 1,
        limit: 20,
      },
    });
  });

  it("should accept valid pagination parameters within bounds (limit <= 50)", async () => {
    const app = createTestApp();
    const response = await request(app).get("/items?page=2&limit=50");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      data: {
        page: 2,
        limit: 50,
      },
    });
  });

  it("should reject limit exceeding 50 with HTTP 400 to prevent DoS via unbounded queries", async () => {
    const app = createTestApp();
    const response = await request(app).get("/items?page=1&limit=51");

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("should reject limit less than 1 with HTTP 400", async () => {
    const app = createTestApp();
    const response = await request(app).get("/items?page=1&limit=0");

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("should reject negative page numbers with HTTP 400", async () => {
    const app = createTestApp();
    const response = await request(app).get("/items?page=-1&limit=10");

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("should reject non-numeric pagination values with HTTP 400", async () => {
    const app = createTestApp();
    const response = await request(app).get("/items?page=abc&limit=xyz");

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });
});
