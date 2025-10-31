// src/utils/mockUtils.js
import { rest } from "msw";

/**
 * Wrap handler function to simulate latency and occasional write errors.
 * handlerFn should be (req, res, ctx) -> Promise<res(...)>
 */
export function withLatency(handlerFn, { min = 200, max = 1200, writeErrorRate = 0.08 } = {}) {
  return async (req, res, ctx) => {
    const delayMs = Math.floor(Math.random() * (max - min + 1)) + min;
    await new Promise((r) => setTimeout(r, delayMs));

    // Simulate server error on non-GET requests at writeErrorRate
    if (req.method !== "GET" && Math.random() < writeErrorRate) {
      return res(ctx.status(500), ctx.json({ message: "Simulated server error (write)" }));
    }

    try {
      return await handlerFn(req, res, ctx);
    } catch (err) {
      console.error("Mock handler error:", err);
      return res(ctx.status(500), ctx.json({ message: "Internal mock handler error" }));
    }
  };
}
