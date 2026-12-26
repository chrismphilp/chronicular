import type { D1Database, RateLimit } from "@cloudflare/workers-types";
import { londonDay } from "../src/game/london.ts";
import { validSubmission } from "../src/game/score.ts";
import { dailyScores } from "./scores.ts";

type Bindings = { DB: D1Database; LIMITER: RateLimit };

function allowedOrigin(origin: string, hostname: string) {
  if (hostname === "127.0.0.1" || hostname === "localhost") {
    return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  }
  return origin === "https://chronicular.com" || origin === "https://www.chronicular.com";
}

async function scores(request: Request, env: Bindings) {
  const url = new URL(request.url);
  if (url.pathname !== "/scores") return new Response(null, { status: 404 });

  const origin = request.headers.get("Origin");
  if (origin && !allowedOrigin(origin, url.hostname)) return new Response(null, { status: 403 });
  const headers = new Headers({ "Cache-Control": "no-store", "Vary": "Origin" });
  if (origin) headers.set("Access-Control-Allow-Origin", origin);

  function reject(status: number) {
    return new Response(null, { status, headers });
  }

  if (request.method === "OPTIONS") {
    headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Content-Type");
    headers.set("Access-Control-Max-Age", "86400");
    return new Response(null, { status: 204, headers });
  }

  if (request.method !== "GET" && request.method !== "POST") return reject(405);
  const ip = request.headers.get("CF-Connecting-IP");
  if (ip && !(await env.LIMITER.limit({ key: ip })).success) return reject(429);

  const date = londonDay();
  if (request.method === "GET") {
    return Response.json(await dailyScores(env.DB, date), { headers });
  }

  if (!origin) return reject(403);
  if (request.headers.get("Content-Type")?.split(";")[0] !== "application/json") return reject(415);
  const length = Number(request.headers.get("Content-Length"));
  if (!length || length > 512) return reject(413);

  const result: unknown = await request.json().catch(() => undefined);
  if (!validSubmission(result)) return reject(400);
  if (result.date !== date) return reject(409);
  return Response.json(await dailyScores(env.DB, date, result), { headers });
}

const worker = {
  fetch: scores,
  async scheduled(_event: unknown, env: Bindings) {
    // 00:05 UTC is after London midnight in both winter and summer.
    await env.DB.prepare("DELETE FROM receipts WHERE day < ?").bind(londonDay()).run();
  },
};

export default worker;
