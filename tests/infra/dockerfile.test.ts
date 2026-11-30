import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

describe("Dockerfile Platform Configuration & Threat Mitigation (Task 4.1)", () => {
  const dockerfilePath = path.resolve(process.cwd(), "Dockerfile");

  it("should have a Dockerfile at the project root", () => {
    expect(fs.existsSync(dockerfilePath)).toBe(true);
  });

  it("should enforce non-root USER node to mitigate Container Escape vulnerability", () => {
    const content = fs.readFileSync(dockerfilePath, "utf-8");
    // Threat Matrix: Container Escape mitigation requires running as unprivileged user
    expect(content).toMatch(/USER\s+node/);
  });

  it("should use multi-stage build (builder and runner stages)", () => {
    const content = fs.readFileSync(dockerfilePath, "utf-8");
    expect(content).toMatch(/AS\s+builder/i);
    expect(content).toMatch(/AS\s+runner/i);
  });

  it("should expose API port 4000 and execute node dist/server.js", () => {
    const content = fs.readFileSync(dockerfilePath, "utf-8");
    expect(content).toMatch(/EXPOSE\s+4000/);
    expect(content).toMatch(/CMD\s+\[.*"dist\/server\.js".*\]/);
  });
});
