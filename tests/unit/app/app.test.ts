import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../../../src/app.js";
import { prisma } from "../../../src/shared/database/prisma.js";

describe("Application Bootstrap & Health Probe", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("should return HTTP 200 with health metadata when database is reachable", async () => {
    vi.spyOn(prisma, "$queryRaw").mockResolvedValue([{ "?column?": 1 }] as any);

    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      status: "ok",
      timestamp: expect.any(String),
      uptime: expect.any(Number),
    });
  });

  it("should return HTTP 503 with degraded status when database is unreachable", async () => {
    vi.spyOn(prisma, "$queryRaw").mockRejectedValue(new Error("Connection refused"));

    const response = await request(app).get("/health");

    expect(response.status).toBe(503);
    expect(response.body).toMatchObject({
      status: "degraded",
      timestamp: expect.any(String),
      uptime: expect.any(Number),
    });
  });

  it("should include CORS headers in response", async () => {
    vi.spyOn(prisma, "$queryRaw").mockResolvedValue([{ "?column?": 1 }] as any);
    const response = await request(app).get("/health");
    expect(response.headers["access-control-allow-origin"]).toBeDefined();
  });

  it("should enforce 1MB JSON body payload limit", async () => {
    // Generate a payload exceeding 1MB (1.1MB of dummy characters)
    const largePayload = { data: "x".repeat(1.1 * 1024 * 1024) };

    const response = await request(app)
      .post("/health")
      .send(largePayload)
      .set("Content-Type", "application/json");

    // Express body-parser returns 413 Payload Too Large
    expect(response.status).toBe(413);
  });
});
