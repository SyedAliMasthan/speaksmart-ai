import { test } from "node:test";
import assert from "node:assert/strict";
import { dueReviews, evidenceFromTranscript, historyFrom, liaPace, mastery, patternList, speakingMeasures, weeklyNote } from "../shared/learning.js";

const P = "past-finished-time";
const Q = "discuss-about";
const call = (day, wrong = {}, right = {}) => ({ day, evidence: { wrong, right }, report: {} });

test("evidence counts each mistake once and credits self-correction", () => {
  const user = (correction) => ({ role: "user", content: "x", correction });
  const evidence = evidenceFromTranscript([
    { role: "assistant", content: "Hi" },
    user({ stage: "hint", pattern: P }),
    user({ self_corrected: P }),
    user({ stage: "hint", pattern: Q }),
    user({ corrected: "We discussed it.", pattern: Q, retry: true }),
    user({ good: P }),
    user({ review: { pattern: Q, ok: true } }),
    user({ corrected: "Fixed.", pattern: "not-in-guide" }),
    user(null),
  ]);
  assert.deepEqual(evidence, { wrong: { [P]: 1, [Q]: 1 }, right: { [P]: 2, [Q]: 1 } });
});

test("a mistake comes back after 1 day, then 3, 7 and 16 as it is got right", () => {
  const history = [call("2026-12-01", { [P]: 2 })];
  assert.equal(mastery(history, "2026-12-01")[P].due, "2026-12-02");
  history.push(call("2026-12-02", {}, { [P]: 1 }));
  assert.equal(mastery(history, "2026-12-02")[P].due, "2026-12-05");
  history.push(call("2026-12-05", {}, { [P]: 1 }));
  assert.equal(mastery(history, "2026-12-05")[P].due, "2026-12-12");
  history.push(call("2026-12-12", {}, { [P]: 1 }));
  const done = mastery(history, "2026-12-12")[P];
  assert.equal(done.due, "2026-12-28");
  assert.equal(done.status, "mastered");
  assert.equal(done.accuracy, 60);
  history.push(call("2026-12-13", { [P]: 1 }));
  const reset = mastery(history, "2026-12-13")[P];
  assert.equal(reset.due, "2026-12-14");
  assert.equal(reset.status, "learning");
});

test("only patterns whose day has come are reviewed, most overdue first", () => {
  const map = mastery([call("2026-12-01", { [P]: 1 }), call("2026-12-08", { [Q]: 3 }), call("2026-12-09", {}, { "tell-say": 2 })], "2026-12-10");
  assert.deepEqual(dueReviews(map, 5).map((entry) => entry.pattern), [P, Q]);
  assert.equal(dueReviews(map)[0].pattern, P);
  assert.equal(map["tell-say"].status, "strong");
  assert.equal(map["tell-say"].due, null);
  assert.equal(patternList(map)[0].status, "learning");
  assert.deepEqual(dueReviews(mastery([call("2026-12-10", { [P]: 1 })], "2026-12-10")), []);
});

test("the weekly note compares like with like", () => {
  const history = [call("2026-12-01", { [P]: 6 }, { [P]: 4 }), call("2026-12-09", { [P]: 2 }, { [P]: 8 }), call("2026-12-09", { [Q]: 1 })];
  const lines = weeklyNote(history, "2026-12-10");
  assert.equal(lines.length, 1);
  assert.equal(lines[0].text, "Simple past with a finished time: right 4 of 10 last week, 8 of 10 this week.");
});

test("finished calls become dated history, oldest first", () => {
  const history = historyFrom([
    { status: "completed", completed_at: "2026-12-09T10:00:00Z", report: { patterns: { wrong: { [P]: 1 }, right: {} }, evidence: "Text-based AI feedback." } },
    { status: "active", created_at: "2026-12-09T11:00:00Z", report: null },
    { status: "completed", completed_at: "2026-12-01T10:00:00Z", report: {} },
  ]);
  assert.deepEqual(history.map((item) => item.day), ["2026-12-01", "2026-12-09"]);
  assert.deepEqual(history[0].evidence, { wrong: {}, right: {} });
  assert.deepEqual(history[1].evidence, { wrong: { [P]: 1 }, right: {} });
});

test("pace, pauses and fillers use saved words and bounded timings", () => {
  const transcript = [
    { role: "user", turn_id: "a", content: "um I went to the market and I bought some vegetables you know" },
    { role: "user", turn_id: "b", content: "typed answer that was never spoken" },
    { role: "user", turn_id: "c", content: "then I cooked dinner for my family" },
  ];
  const measures = speakingMeasures(transcript, [
    { turnId: "a", ms: 6000, longestPauseMs: 1200 },
    { turnId: "c", ms: 4000, longestPauseMs: 900000 },
    { turnId: "zzz", ms: 5000 },
    { turnId: "b", ms: 1 },
  ]);
  assert.deepEqual(measures, { answers: 2, words: 20, words_per_minute: 120, longest_pause_seconds: 1.2, fillers_per_100_words: 10 });
  assert.equal(speakingMeasures(transcript, []), null);
  assert.equal(speakingMeasures(transcript, "nonsense"), null);
});

test("Lia speaks slower to a slow speaker and at normal speed to a fluent one", () => {
  const level = "Building confidence";
  const slow = liaPace({ wordsPerMinute: 60, level });
  const middle = liaPace({ wordsPerMinute: 110, level });
  const fast = liaPace({ wordsPerMinute: 170, level });
  assert.ok(slow < middle && middle < fast, `${slow} < ${middle} < ${fast}`);
  assert.equal(slow, 0.82);
  assert.equal(fast, 0.98);
  // Never outside what sounds natural, whatever the measurement says.
  for (const wpm of [-5, 0, 1, 400, 9999]) {
    const pace = liaPace({ wordsPerMinute: wpm, level: "Comfortable speaking" });
    assert.ok(pace >= 0.75 && pace <= 1.05, String(pace));
  }
  // Before she has heard the learner, the level decides.
  assert.equal(liaPace({ level: "Getting started" }), 0.82);
  assert.equal(liaPace({ level: "Comfortable speaking" }), 0.98);
  assert.equal(liaPace({ wordsPerMinute: NaN, level: "nonsense" }), 0.9);
  assert.equal(liaPace(), 0.9);
  // The learner's own choice wins over the measurement.
  assert.equal(liaPace({ wordsPerMinute: 170, level, setting: "slow" }), 0.8);
  assert.equal(liaPace({ wordsPerMinute: 60, level, setting: "normal" }), 1);
});

test("the path lists the level's topics and how each stands", async () => {
  const { learningPath } = await import("../shared/learning.js");
  const map = { "habit-continuous": { status: "learning" }, "third-person-s": { status: "strong" }, "myself-intro": { status: "mastered" }, "missing-article": { status: "strong" } };
  const path = learningPath("Getting started", "gs-routine", map);
  assert.equal(path.length, 14);
  assert.deepEqual(path.slice(0, 3).map((step) => [step.id, step.state, step.today]), [
    ["gs-introduce", "strong", false],
    ["gs-routine", "practised", true],
    ["gs-family", "strong", false],
  ]);
  assert.ok(path.slice(4).some((step) => step.state === "new"));
  assert.deepEqual(learningPath("No such level", null, map), []);
  assert.ok(learningPath("Building confidence", null).every((step) => step.state === "new" && !step.today));
});

test("points reward showing up and getting it right, and mistakes cost nothing", async () => {
  const { pointsFrom } = await import("../shared/learning.js");
  assert.equal(pointsFrom([]), 0);
  assert.equal(pointsFrom(null), 0);
  const call = (right, wrong, report = {}) => ({ day: "2026-12-01", evidence: { right, wrong }, report });
  assert.equal(pointsFrom([call({}, {})]), 10);
  assert.equal(pointsFrom([call({}, { "third-person-s": 9 })]), 10, "mistakes do not reduce points");
  assert.equal(pointsFrom([call({ "third-person-s": 2, "discuss-about": 1 }, {}, { self_corrected: 1, repeats: [{ score: 9 }, { score: 6 }] })]), 10 + 6 + 5 + 3);
  assert.equal(pointsFrom([call({ a: 500 }, {}, { self_corrected: 99 })]), 10 + 40 + 25, "one call cannot be worth a fortune");
});

test("the warm-up shows today's patterns as rule, wrong sentence and right sentence", async () => {
  const { warmupCards } = await import("../shared/learning.js");
  const cards = warmupCards("gs-routine");
  assert.deepEqual(cards.map((card) => card.id), ["habit-continuous", "third-person-s", "time-prepositions"]);
  for (const card of cards) assert.ok(card.name && card.rule && card.wrong && card.right && card.wrong !== card.right, card.id);
  assert.equal(warmupCards("gs-routine", 2).length, 2);
  assert.deepEqual(warmupCards("nothing"), []);
});

test("saying the model sentence is recognised despite small hearing slips", async () => {
  const { saidIt } = await import("../shared/learning.js");
  const target = "I go to the office by bus every day.";
  assert.ok(saidIt("i go to the office by bus every day", target));
  assert.ok(saidIt("I go to the office by bus everyday", target), "one word heard differently");
  assert.ok(!saidIt("i am going to office daily by bus", target));
  assert.ok(!saidIt("", target));
  assert.ok(!saidIt("anything", ""));
});
