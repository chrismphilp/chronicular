import { expect, test } from "@playwright/test";

const service = "http://127.0.0.1:8788/scores";
const headers = { Origin: "http://127.0.0.1:3185" };

test("the local Worker counts a receipt once, calculates points and rejects invalid games", async ({ request }) => {
  const { date, counts } = await (await request.get(service)).json();
  const data = { date, guesses: 24, timeouts: 1, submissionId: crypto.randomUUID(), points: 100 };
  const send = () => request.post(service, { data, headers });
  const responses = await Promise.all([send(), send()]);
  for (const response of responses) {
    expect(response.status()).toBe(200);
    expect((await response.json()).counts[1]).toBe(counts[1] + 1);
  }

  const replay = await request.post(service, { data: { ...data, guesses: 6 }, headers });
  expect((await replay.json()).counts[1]).toBe(counts[1] + 1);

  const stale = await request.post(service, { headers, data: { ...data, date: "2000-01-01" } });
  expect(stale.status()).toBe(409);
  const invalid = await request.post(service, { headers, data: { ...data, guesses: 0 } });
  expect(invalid.status()).toBe(400);
  const denied = await request.post(service, { headers: { Origin: "https://example.org" }, data });
  expect(denied.status()).toBe(403);
});
