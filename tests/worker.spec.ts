import { expect, test } from "@playwright/test";
import { dailyPuzzle } from "../src/game/schedule";
import { validGapCounts } from "../src/scores/distribution";
import { expectedPlacements } from "./puzzle";

const service = "http://127.0.0.1:8788/scores";
const headers = { Origin: "http://127.0.0.1:3185" };

test("the local Worker counts a receipt once, calculates points and rejects invalid games", async ({
  request,
}) => {
  const current = await (await request.get(service)).json();

  expect(current).not.toHaveProperty("gapCounts");
  const { date, counts } = current;
  // Other browser tests run concurrently, so track a deliberately wrong last guess.
  const { lineup: cast } = await dailyPuzzle(date);
  const last = expectedPlacements(cast).at(-1)!;
  const wrongGap = (last.gap + 1) % cast.length;
  const old = { date, guesses: 12, timeouts: 0, submissionId: crypto.randomUUID() };
  const before = await (await request.post(service, { data: old, headers })).json();

  expect(validGapCounts(before.gapCounts)).toBe(true);
  const firstGuesses = [0, null, 2, 4, 5, wrongGap];
  const data = {
    date,
    guesses: 24,
    timeouts: 1,
    submissionId: crypto.randomUUID(),
    points: 100,
    firstGuesses,
  };
  const send = () => request.post(service, { data, headers });
  const responses = await Promise.all([send(), send()]);

  for (const response of responses) {
    expect(response.status()).toBe(200);
    const body = await response.json();

    expect(body.counts[1]).toBe(counts[1] + 1);
    expect(body.gapCounts[5][wrongGap]).toBe(before.gapCounts[5][wrongGap] + 1);
  }

  const replay = await request.post(service, { data: { ...data, guesses: 6 }, headers });
  const after = await replay.json();

  expect(after.counts[1]).toBe(counts[1] + 1);
  expect(after.gapCounts[5][wrongGap]).toBe(before.gapCounts[5][wrongGap] + 1);

  const badGap = await request.post(service, {
    data: { ...data, firstGuesses: [2, 0, 0, 0, 0, 0] },
    headers,
  });

  expect(badGap.status()).toBe(400);

  const stale = await request.post(service, { headers, data: { ...data, date: "2000-01-01" } });

  expect(stale.status()).toBe(409);
  const invalid = await request.post(service, { headers, data: { ...data, guesses: 0 } });

  expect(invalid.status()).toBe(400);
  const denied = await request.post(service, { headers: { Origin: "https://example.org" }, data });

  expect(denied.status()).toBe(403);
});
