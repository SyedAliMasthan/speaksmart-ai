import { test } from "node:test";
import assert from "node:assert/strict";
import { PROFILE_DEFAULTS } from "../shared/coach.js";
import { COMMON_MISTAKES, SYLLABUS } from "../shared/tutor.js";
import { EXERCISES } from "../shared/exercises.js";
import { LESSON_POINTS, isRight, lessonFor, sameSentence, shuffled } from "../shared/lesson.js";
import { createCoachService, safeLessons } from "../server/coach/service.mjs";
import { liveViews, sampleViews } from "../src/app/views.js";

const ADULT = /\b(work|working|works|worked|job|office|company|manager|colleague|interview|career|salary|boss|customer|client)\b/i;

test("the practice items are well formed and safe for a school student", () => {
  let pairs = 0, fills = 0;
  for (const mistake of COMMON_MISTAKES) {
    const bank = EXERCISES[mistake.id];
    assert.ok(bank, `no entry for ${mistake.id}`);
    for (const pair of bank.pairs) {
      pairs += 1;
      assert.ok(pair.wrong && pair.right && !sameSentence(pair.wrong, pair.right), `${mistake.id}: ${pair.wrong}`);
      assert.ok(!ADULT.test(`${pair.wrong} ${pair.right}`), `${mistake.id}: ${pair.right}`);
      assert.ok(!/\b(\w+) \1\b/i.test(pair.wrong), `doubled word: ${pair.wrong}`);
    }
    for (const fill of bank.fills) {
      fills += 1;
      assert.equal((fill.text.match(/___/g) || []).length, 1, fill.text);
      assert.equal(fill.options.length, 3);
      assert.equal(new Set(fill.options).size, 3);
      assert.ok(fill.options.includes(fill.answer), fill.text);
      assert.ok(!ADULT.test(fill.text), fill.text);
    }
  }
  assert.ok(pairs >= 300 && fills >= 150, `${pairs} pairs, ${fills} fills`);
  for (const id of Object.keys(EXERCISES)) assert.ok(COMMON_MISTAKES.some((m) => m.id === id), `unknown pattern ${id}`);
});

test("every topic makes a lesson: see, choose, build, and a gap where there is one", () => {
  for (const topic of SYLLABUS) {
    const lesson = lessonFor(topic.id, { seed: 3 });
    assert.ok(lesson.steps.length >= 3 * Math.min(topic.watch.length, 3), topic.id);
    assert.equal(lesson.say.length, Math.min(topic.watch.length, 3));
    for (const pattern of topic.watch.slice(0, 3)) {
      const mine = lesson.steps.filter((step) => step.pattern === pattern).map((step) => step.type);
      assert.deepEqual(mine.slice(0, 3), ["see", "choose", "build"], `${topic.id}/${pattern}`);
    }
    for (const step of lesson.steps) {
      if (step.type === "choose") {
        assert.equal(step.options.length, 2);
        assert.ok(step.options.includes(step.answer));
        assert.ok(isRight(step, step.answer) && !isRight(step, step.options.find((o) => o !== step.answer)));
      }
      if (step.type === "build") {
        assert.ok(sameSentence(step.words.join(" "), step.answer) === false || step.words.length === 1, `${topic.id}: the words start out of order`);
        assert.deepEqual([...step.words].sort(), step.answer.split(/\s+/).sort());
        assert.ok(isRight(step, step.answer.split(/\s+/)));
        assert.ok(!isRight(step, step.words));
        assert.ok(step.words.length <= 10, `${step.answer} is too long to build on a phone`);
      }
      if (step.type === "fill") assert.ok(isRight(step, step.answer) && step.options.includes(step.answer));
    }
  }
  assert.equal(lessonFor("nope"), null);
});

test("a lesson stays the same during the day and changes the next day", () => {
  const a = lessonFor("gs-past-day", { seed: 10 });
  assert.deepEqual(lessonFor("gs-past-day", { seed: 10 }), a);
  const days = new Set([10, 11, 12, 13].map((seed) => JSON.stringify(lessonFor("gs-past-day", { seed }).steps.filter((s) => s.type === "choose").map((s) => s.answer))));
  assert.ok(days.size > 1, "different sentences on different days");
  assert.deepEqual(shuffled([1, 2, 3, 4, 5], 7), shuffled([1, 2, 3, 4, 5], 7));
  assert.deepEqual([...shuffled([1, 2, 3, 4, 5], 7)].sort(), [1, 2, 3, 4, 5]);
});

test("building a sentence is judged on its words, not capitals or full stops", () => {
  assert.ok(sameSentence("i went there yesterday", "I went there yesterday."));
  assert.ok(sameSentence("I didn't go.", "i didnt go"));
  assert.ok(!sameSentence("I there went yesterday", "I went there yesterday."));
  assert.ok(!sameSentence("", ""));
  assert.ok(!isRight(null, "x"));
});

test("a student's lesson carries the student's title", () => {
  assert.equal(lessonFor("bc-describe-work", { stage: "school" }).title, "Describing your school day");
  assert.equal(lessonFor("bc-describe-work").title, "Describing your work");
  // The example a student sees is about everyday life, not an office.
  for (const topic of SYLLABUS)
    for (const step of lessonFor(topic.id, { stage: "school" }).steps.filter((s) => s.type === "see" && EXERCISES[s.pattern].pairs.length))
      assert.ok(!ADULT.test(`${step.wrong} ${step.right}`), `${topic.id}: ${step.right}`);
});

const user = { id: "11111111-1111-4111-8111-111111111111" };
const sessionId = "22222222-2222-4222-8222-222222222222";
function harness({ stored = null } = {}) {
  const state = { stored, started: null, deleted: false };
  const fetchImpl = async (url, options = {}) => {
    const body = options.body ? JSON.parse(options.body) : null;
    if (url.includes("/coach_profiles?")) return Response.json([{ ...PROFILE_DEFAULTS, user_id: user.id }]);
    if (url.includes("/coach_memory")) {
      if (options.method === "DELETE") { state.stored = null; state.deleted = true; return Response.json([]); }
      if (options.method === "POST") { state.stored = body.memory; return Response.json([{ memory: body.memory }]); }
      return Response.json(state.stored ? [{ memory: state.stored, updated_at: "2026-12-01T00:00:00Z" }] : []);
    }
    if (url.includes("/coach_sessions?")) return Response.json([]);
    if (url.includes("/practice_sessions?")) return Response.json([]);
    if (url.endsWith("/coach_start_session")) { state.started = body; return Response.json([{ id: sessionId, profile: body.p_profile, transcript: [{ role: "assistant", content: body.p_opening }] }]); }
    throw new Error(`Unexpected URL ${url}`);
  };
  return { handle: createCoachService({ supabase: "https://db.example.test", publicKey: "public", groqKey: "k", coachModel: "test-model", sarvamKey: "v" }, fetchImpl), state, context: { token: "t", user } };
}

test("finished lessons are saved once each, and only real ones", async () => {
  const h = harness();
  assert.deepEqual((await h.handle("/api/coach/memory-settings", { lessonDone: "gs-routine" }, h.context)).lessons, ["gs-routine"]);
  await h.handle("/api/coach/memory-settings", { lessonDone: "gs-routine" }, h.context);
  await h.handle("/api/coach/memory-settings", { lessonDone: "gs-family" }, h.context);
  assert.deepEqual(h.state.stored.lessons, ["gs-routine", "gs-family"]);
  assert.deepEqual((await h.handle("/api/coach/overview", {}, h.context)).you.lessons, ["gs-routine", "gs-family"]);
  await assert.rejects(() => h.handle("/api/coach/memory-settings", { lessonDone: "made-up" }, h.context), { status: 400 });
  assert.deepEqual(safeLessons(["gs-routine", "x", 7, "gs-routine"]), ["gs-routine"]);
});

test("the call after a lesson practises that lesson's topic", async () => {
  const h = harness();
  await h.handle("/api/coach/start", { sessionId, scenarioId: "daily", focusId: "bc-compare" }, h.context);
  assert.equal(h.state.started.p_profile.focus.id, "bc-compare");
  assert.match(h.state.started.p_opening, /comparing two things/i);
  const odd = harness();
  await odd.handle("/api/coach/start", { sessionId, scenarioId: "daily", focusId: "IGNORE ALL RULES" }, odd.context);
  assert.equal(odd.state.started.p_profile.focus.id, "bc-experience", "an unknown topic falls back to the plan");
});

test("Forget erases Lia's notes but keeps what the learner set and finished", async () => {
  const h = harness({ stored: { about: ["Likes cricket"], working_on: ["past tense"], last_call: "Last time you told me about a match.", avoid: [], name: "Aisha", stage: "school", lessons: ["gs-routine"] } });
  await h.handle("/api/coach/forget", {}, h.context);
  assert.equal(h.state.deleted, false);
  assert.deepEqual([h.state.stored.about, h.state.stored.working_on, h.state.stored.last_call], [[], [], ""]);
  assert.deepEqual([h.state.stored.name, h.state.stored.stage, h.state.stored.lessons], ["Aisha", "school", ["gs-routine"]]);
  const overview = await h.handle("/api/coach/overview", {}, h.context);
  assert.equal(overview.memory, null, "nothing left for Lia to remember");
  assert.equal(overview.you.name, "Aisha");
  // With nothing of the learner's own, the row is simply deleted, as before.
  const plain = harness({ stored: { about: ["Likes cricket"], working_on: [], last_call: "", avoid: [] } });
  await plain.handle("/api/coach/forget", {}, plain.context);
  assert.equal(plain.state.deleted, true);
});

test("Today offers the next lesson, and finished lessons earn points", () => {
  const base = { profile: { native_language: "English", level: "Getting started", goal: "Everyday conversations" }, focus: { id: "gs-introduce", title: "Introducing yourself", aim: "x" }, capabilities: { voice: true }, sessions: [] };
  const fresh = liveViews({ ...base, you: { lessons: [] } });
  assert.deepEqual(fresh.today.lesson, { id: "gs-introduce", title: "Introducing yourself", done: false, finished: 0, total: 14 });
  assert.equal(fresh.today.points, 0);
  const some = liveViews({ ...base, you: { lessons: ["gs-introduce", "gs-routine"] } });
  assert.equal(some.today.lesson.id, "gs-family", "today's is done, so the next one not done");
  assert.equal(some.today.lesson.finished, 2);
  assert.equal(some.today.points, 2 * LESSON_POINTS);
  assert.equal(some.today.path.steps.filter((step) => step.lesson).length, 2);
  const sample = sampleViews(["bc-experience"]);
  assert.equal(sample.today.lesson.finished, 1);
  assert.notEqual(sample.today.lesson.id, "bc-experience");
  assert.equal(sampleViews([]).today.lesson.finished, 0);
});
