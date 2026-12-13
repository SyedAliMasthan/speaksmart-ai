import { test } from "node:test";
import assert from "node:assert/strict";
import { briefReply, createCoachService, englishToSay, openingFor, safeCoachReply, safeGood, safeHint, safeNative, safeReport, turnOutcome } from "../server/coach/service.mjs";
import { LEVEL_CHECK, LEVEL_CHECK_DONE, focusFor, mistakeById } from "../shared/tutor.js";
import { PROFILE_DEFAULTS, scenarioById } from "../shared/coach.js";
import { evidenceFromTranscript, mostlyNativeScript, speakingMeasures } from "../shared/learning.js";

const P = "past-finished-time";
const wrongCheck = { has_mistake: true, corrected: "I went there yesterday.", explanation: "Finished time.", category: "grammar", pattern: P, hint: "Check the tense with yesterday" };
const noPattern = { has_mistake: true, corrected: "It is quite a lovely place.", explanation: "Word order.", category: "clarity", pattern: null };
const fine = { has_mistake: false, corrected: "", good: P };
const reply = "Nice. What happened next?";

test("first mistake gets a hint, not the answer", () => {
  const outcome = turnOutcome({ check: wrongCheck, said: "I have gone there yesterday", reply });
  assert.equal(outcome.spoken, "Almost. Check the tense with yesterday. Try that sentence again.");
  assert.deepEqual(outcome.stored, { stage: "hint", hint: "Check the tense with yesterday.", category: "grammar", pattern: P });
  assert.ok(!JSON.stringify(outcome).includes("I went there yesterday"), "the answer is not given away");
});

test("after a hint: a right retry is praised, a wrong retry gets the answer", () => {
  const previous = { stage: "hint", hint: "x", pattern: P };
  const right = turnOutcome({ check: fine, said: "I went there yesterday", reply, previous });
  assert.equal(right.spoken, "That's it, well done. Nice. What happened next?");
  assert.deepEqual(right.stored, { self_corrected: P });
  const wrong = turnOutcome({ check: wrongCheck, said: "I have went there yesterday", reply, previous });
  assert.equal(wrong.spoken, "A small fix. Say: “I went there yesterday.” Nice. What happened next?");
  assert.equal(wrong.stored.retry, true);
  assert.equal(wrong.stored.corrected, "I went there yesterday.");
});

test("no hint for an unlisted mistake, or once three hints have been used", () => {
  const direct = turnOutcome({ check: noPattern, said: "it is a quite lovely place", reply });
  assert.ok(direct.spoken.startsWith("A small fix. Say: “It is quite a lovely place.”"));
  assert.equal(direct.stored.stage, undefined);
  const capped = turnOutcome({ check: wrongCheck, said: "I have gone there yesterday", reply, hintsSoFar: 3 });
  assert.ok(capped.spoken.startsWith("A small fix. Say:"));
});

test("a correct sentence is left alone and good use is recorded", () => {
  assert.deepEqual(turnOutcome({ check: fine, said: "I went there yesterday", reply }), { spoken: reply, stored: { good: P } });
  assert.deepEqual(turnOutcome({ check: { has_mistake: false }, said: "Yes", reply }), { spoken: reply, stored: null });
  assert.deepEqual(turnOutcome({ check: null, said: "Anything", reply }), { spoken: reply, stored: null });
});

test("a review answer is recorded against the reviewed pattern", () => {
  const review = { pattern: P };
  const ok = turnOutcome({ check: fine, said: "I went there yesterday", reply, review });
  assert.equal(ok.spoken, "That's right. Nice. What happened next?");
  assert.deepEqual(ok.stored, { review: { pattern: P, ok: true } });
  const miss = turnOutcome({ check: { ...wrongCheck, pattern: null }, said: "I have gone there yesterday", reply, review });
  assert.ok(miss.spoken.startsWith("A small fix. Say:"));
  assert.deepEqual(miss.stored.review, { pattern: P, ok: false });
  assert.equal(miss.stored.pattern, P);
});

test("a hint never contains the answer, and good use needs a known pattern", () => {
  const correction = { corrected: "I went there yesterday.", pattern: P };
  assert.equal(safeHint({ hint: "Say I went there yesterday" }, correction), "Think about the tense.");
  assert.equal(safeHint({}, correction), "Think about the tense.");
  assert.equal(safeHint({ hint: "Look at the verb" }, correction), "Look at the verb.");
  assert.equal(safeHint({}, { corrected: "x" }), "Think about the grammar.");
  assert.equal(safeGood({ has_mistake: false, good: P }), P);
  assert.equal(safeGood({ has_mistake: true, good: P }), null);
  assert.equal(safeGood({ has_mistake: false, good: "made-up" }), null);
});

test("the ladder's saved marks add up to fair evidence", () => {
  const user = (correction) => ({ role: "user", content: "x", correction });
  const hint = turnOutcome({ check: wrongCheck, said: "a", reply }).stored;
  const fixedIt = turnOutcome({ check: fine, said: "b", reply, previous: hint }).stored;
  const failed = turnOutcome({ check: wrongCheck, said: "c", reply, previous: hint }).stored;
  assert.deepEqual(evidenceFromTranscript([user(hint), user(fixedIt)]), { wrong: { [P]: 1 }, right: { [P]: 1 } });
  assert.deepEqual(evidenceFromTranscript([user(hint), user(failed)]), { wrong: { [P]: 1 }, right: {} });
});

test("calls open with a level question, a review, or today's focus", () => {
  const daily = scenarioById("daily");
  const focus = focusFor("Building confidence", 0);
  const memory = { about: [], working_on: [], last_call: "Last time you told me about your interview." };
  assert.equal(openingFor(daily, memory, { mode: "level" }), LEVEL_CHECK[0]);
  const review = openingFor(daily, memory, { focus, review: { pattern: P } });
  assert.equal(review, `Welcome back. Last time you told me about your interview. First, a quick review. How would you say this correctly: “${mistakeById(P).wrong}”`);
  const taught = openingFor(daily, null, { focus });
  assert.equal(taught, `Hi, I’m Lia. Today we practise ${focus.title.charAt(0).toLowerCase()}${focus.title.slice(1)}. ${focus.ask[0]}`);
  assert.ok(taught.length < 160, "a short opening: the learner speaks within seconds");
  assert.equal(openingFor(daily, null, { review: { pattern: "made-up" } }), daily.opening);
  assert.equal(openingFor(daily, null), daily.opening);
});

test("the report keeps real corrections, counts self-corrections and measures speaking", () => {
  const session = {
    profile: { mode: "level" },
    transcript: [
      { role: "assistant", content: "Hi" },
      { role: "user", turn_id: "a", content: "I have gone there yesterday with my family for a festival", correction: { stage: "hint", hint: "x", pattern: P } },
      { role: "user", turn_id: "b", content: "I went there yesterday with my family", correction: { self_corrected: P } },
      { role: "user", turn_id: "c", content: "we discussed about it", correction: { corrected: "We discussed it.", explanation: "No about.", category: "grammar", pattern: "discuss-about", silent: true } },
    ],
  };
  const raw = { summary: "Good.", strengths: [], next_steps: [], level: "Building confidence", level_reason: "Connected sentences with some mistakes.", level_score: 99 };
  const report = safeReport(raw, session, [{ turnId: "a", ms: 6000, longestPauseMs: 800 }, { turnId: "b", ms: 4000, longestPauseMs: 300 }]);
  assert.deepEqual(report.corrections, [{ original: "we discussed about it", corrected: "We discussed it.", explanation: "No about.", category: "grammar", pattern: "discuss-about" }]);
  assert.equal(report.self_corrected, 1);
  assert.deepEqual(report.patterns, { wrong: { [P]: 1, "discuss-about": 1 }, right: { [P]: 1 } });
  assert.equal(report.speaking.words_per_minute, 108);
  assert.equal(report.speaking.longest_pause_seconds, 0.8);
  assert.deepEqual(report.level_check, { level: "Building confidence", reason: "Connected sentences with some mistakes." });
  assert.equal(report.pronunciation, null);
  assert.equal(safeReport({ ...raw, level: "Expert" }, session).level_check, undefined);
  assert.equal(safeReport(raw, { ...session, profile: {} }).level_check, undefined, "a level is only given after a level check");
  assert.equal(safeReport(raw, session).speaking, null);
});

// Fake database and model for the request-level behaviour.
const user = { id: "11111111-1111-4111-8111-111111111111" };
const sessionId = "22222222-2222-4222-8222-222222222222";
const turnId = "33333333-3333-4333-8333-333333333333";
const config = { supabase: "https://db.example.test", publicKey: "public", groqKey: "k", coachModel: "test-model", sarvamKey: "v" };
function harness({ session: overrides = {}, check = fine, finished = [], historyFails = false } = {}) {
  const calls = [];
  const session = { id: sessionId, user_id: user.id, scenario_id: "daily", profile: PROFILE_DEFAULTS, transcript: [{ role: "assistant", content: "Hi" }], revision: 0, status: "active", duration_seconds: 0, ...overrides };
  const fetchImpl = async (url, options = {}) => {
    const body = options.body ? JSON.parse(options.body) : null;
    calls.push({ url, body });
    if (url.includes("/coach_sessions?") && url.includes("status=eq.completed")) return historyFails ? Response.json({ message: "x" }, { status: 500 }) : Response.json(finished);
    if (url.includes("/coach_sessions?")) return Response.json([session]);
    if (url.includes("/coach_profiles?")) return Response.json([{ ...PROFILE_DEFAULTS, user_id: user.id }]);
    if (url.includes("/coach_memory")) return Response.json([]);
    if (url.endsWith("/consume_ai_quota")) return Response.json(true);
    if (url.includes("api.groq.com")) {
      const isCheck = body.messages[0].content.startsWith("You are an experienced English teacher");
      const content = isCheck ? check : { reply, summary: "Done.", strengths: [], next_steps: [], level: "Comfortable speaking", level_reason: "Long accurate answers." };
      return Response.json({ choices: [{ message: { content: JSON.stringify(content) } }] });
    }
    if (url.endsWith("/coach_start_session")) return Response.json([{ ...session, profile: body.p_profile, transcript: [{ role: "assistant", content: body.p_opening }] }]);
    if (url.endsWith("/coach_append_turn")) return Response.json([{ ...session, revision: session.revision + 1, saved: body }]);
    if (url.endsWith("/coach_complete_session")) return Response.json([{ ...session, status: "completed", report: body.p_report }]);
    throw new Error(`Unexpected URL ${url}`);
  };
  return { handle: createCoachService(config, fetchImpl), calls, context: { token: "t", user } };
}
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

test("a call starts with a review when a pattern's day has come", async () => {
  const finished = [{ status: "completed", completed_at: daysAgo(3), report: { patterns: { wrong: { [P]: 2 }, right: {} } } }];
  const h = harness({ finished });
  await h.handle("/api/coach/start", { sessionId, scenarioId: "daily" }, h.context);
  const started = h.calls.find((c) => c.url.endsWith("/coach_start_session")).body;
  assert.deepEqual(started.p_profile.review, { pattern: P });
  assert.ok(started.p_opening.includes("First, a quick review."));
  assert.ok(JSON.stringify(started.p_profile).length < 4000);

  const fresh = harness({ finished: [{ status: "completed", completed_at: daysAgo(0), report: { patterns: { wrong: { [P]: 1 }, right: {} } } }] });
  await fresh.handle("/api/coach/start", { sessionId, scenarioId: "daily" }, fresh.context);
  assert.equal(fresh.calls.find((c) => c.url.endsWith("/coach_start_session")).body.p_profile.review, undefined, "not due on the same day");

  const broken = harness({ historyFails: true });
  await broken.handle("/api/coach/start", { sessionId, scenarioId: "daily" }, broken.context);
  assert.ok(broken.calls.find((c) => c.url.endsWith("/coach_start_session")).body.p_opening.includes("Today we practise"));
});

test("the review answer is judged on the first turn only", async () => {
  const profile = { ...PROFILE_DEFAULTS, review: { pattern: P }, focus: focusFor(PROFILE_DEFAULTS.level) };
  const first = harness({ session: { profile } });
  const one = await first.handle("/api/coach/turn", { sessionId, turnId, revision: 0, text: "I went there yesterday" }, first.context);
  assert.deepEqual(one.session.saved.p_correction, { review: { pattern: P, ok: true } });
  assert.ok(first.calls.find((c) => c.url.includes("api.groq.com")).body.messages[0].content.includes("just answered a review question"));
  const later = harness({ session: { profile, revision: 2 } });
  const two = await later.handle("/api/coach/turn", { sessionId, turnId, revision: 2, text: "I went there yesterday" }, later.context);
  assert.deepEqual(two.session.saved.p_correction, { good: P });
});

test("a level check asks fixed questions, never corrects aloud, and returns a level", async () => {
  const profile = { ...PROFILE_DEFAULTS, mode: "level" };
  const start = harness();
  await start.handle("/api/coach/start", { sessionId, scenarioId: "daily", mode: "level" }, start.context);
  const started = start.calls.find((c) => c.url.endsWith("/coach_start_session")).body;
  assert.equal(started.p_opening, LEVEL_CHECK[0]);
  assert.equal(started.p_profile.mode, "level");
  assert.equal(started.p_profile.focus, undefined);
  assert.ok(!start.calls.some((c) => c.url.includes("status=eq.completed")), "no review inside a level check");

  const h = harness({ session: { profile, revision: 1 }, check: wrongCheck });
  const result = await h.handle("/api/coach/turn", { sessionId, turnId, revision: 1, text: "I have gone there yesterday" }, h.context);
  assert.equal(result.session.saved.p_reply, LEVEL_CHECK[2]);
  assert.equal(result.session.saved.p_correction.silent, true);
  assert.equal(h.calls.filter((c) => c.url.includes("api.groq.com")).length, 1, "only the check is sent");
  assert.equal(h.calls.filter((c) => c.url.endsWith("/consume_ai_quota")).length, 1);

  const last = harness({ session: { profile, revision: 6 } });
  const done = await last.handle("/api/coach/turn", { sessionId, turnId, revision: 6, text: "That is all." }, last.context);
  assert.equal(done.session.saved.p_reply, LEVEL_CHECK_DONE);

  const end = harness({ session: { profile, revision: 6, transcript: [{ role: "assistant", content: "Hi" }, { role: "user", content: "x", turn_id: "a" }] } });
  const { session } = await end.handle("/api/coach/complete", { sessionId, revision: 6, durationSeconds: 90 }, end.context);
  assert.deepEqual(session.report.level_check, { level: "Comfortable speaking", reason: "Long accurate answers." });
  const asked = end.calls.find((c) => c.url.includes("api.groq.com")).body.messages;
  assert.ok(asked[0].content.includes("level check of six questions"));
  assert.equal(JSON.parse(asked[1].content).mistakes_found, "0 of 6 answers");
});

test("an ordinary call's report carries no level", async () => {
  const h = harness({ session: { revision: 2 } });
  const { session } = await h.handle("/api/coach/complete", { sessionId, revision: 2 }, h.context);
  assert.equal(session.report.level_check, undefined);
  assert.ok(!h.calls.find((c) => c.url.includes("api.groq.com")).body.messages[0].content.includes("level check"));
});

test("a long call is reviewed on its last lines so the review stays small", async () => {
  const transcript = [{ role: "assistant", content: "Hi" }];
  for (let i = 0; i < 40; i += 1) transcript.push({ role: "user", content: `answer ${i} ${"word ".repeat(200)}`, turn_id: `t${i}` }, { role: "assistant", content: `question ${i}` });
  const h = harness({ session: { revision: 40, transcript } });
  await h.handle("/api/coach/complete", { sessionId, revision: 40 }, h.context);
  const sent = JSON.parse(h.calls.find((c) => c.url.includes("api.groq.com")).body.messages[1].content);
  assert.equal(sent.transcript.length, 30);
  assert.ok(sent.transcript.every((line) => line.content.length <= 320));
  assert.equal(sent.transcript.at(-1).content, "question 39");
});

test("whatever the model writes, Lia says one short reaction and one question", () => {
  assert.equal(briefReply("Nice. What happened next?"), "Nice. What happened next?");
  const rambling = "That sounds like a really challenging situation for the whole team. I can imagine the pressure you were under at that time. It is great that you stayed calm and found the cause. Many engineers would have panicked in that moment. What did your manager say afterwards?";
  assert.equal(briefReply(rambling), "That sounds like a really challenging situation for the whole team. What did your manager say afterwards?");
  const longLead = `${"This first sentence goes on and on about many different things without stopping ".repeat(3).trim()}. What happened next?`;
  assert.equal(briefReply(longLead), "What happened next?");
  assert.equal(briefReply("What did you do? And why did you choose that? How did it end?"), "What did you do? How did it end?");
  assert.equal(briefReply("Tell me more about your team."), "Tell me more about your team.");
  assert.ok(briefReply("word ".repeat(200)).length <= 175);
  assert.ok(safeCoachReply({ reply: rambling }).reply.length <= 170);
});

test("an answer in the learner's own language is answered in English and not treated as a mistake", async () => {
  const native = { language: "ta-IN", original: "நான் நேற்று அலுவலகத்திற்கு தாமதமாக சென்றேன்" };
  const outcome = turnOutcome({ check: wrongCheck, said: "I went to the office late yesterday.", reply, native });
  assert.equal(outcome.spoken, "In English: “I went to the office late yesterday.” Nice. What happened next?");
  assert.deepEqual(outcome.stored, { stage: "translated", language: "ta-IN", native: native.original });
  assert.deepEqual(evidenceFromTranscript([{ role: "user", content: "x", correction: outcome.stored }]), { wrong: {}, right: {} });
  // A long answer is still said in English, in full.
  const long = "Yesterday I went to the office late because the bus did not come on time, and my manager asked me to stay back and finish the report before I left for the day.";
  assert.ok(long.length > 140);
  assert.equal(turnOutcome({ check: null, said: long, reply, native }).spoken, `In English: “${long}” ${reply}`);
  // A review answered in another language stays due.
  assert.deepEqual(turnOutcome({ check: null, said: "I went.", reply, native, review: { pattern: P } }).stored.review, { pattern: P, ok: false });

  assert.deepEqual(safeNative({ language: "hi-IN", original: " मैं कल " }), { language: "hi-IN", original: "मैं कल" });
  for (const bad of [null, "x", { language: "en-IN", original: "hello" }, { language: "javascript:", original: "x" }, { language: "ta-IN", original: "" }]) assert.equal(safeNative(bad), null);

  assert.equal(mostlyNativeScript("நான் நேற்று"), true);
  assert.equal(mostlyNativeScript("मुझे कल client के साथ meeting attend करनी है"), true);
  assert.equal(mostlyNativeScript("I went to Chennai yesterday"), false);
  assert.equal(mostlyNativeScript(""), false);

  // Through the request: no grammar check is run, and the coach is told to stay in English.
  const h = harness({ check: wrongCheck });
  const result = await h.handle("/api/coach/turn", { sessionId, turnId, revision: 0, text: "I went to the office late yesterday.", native }, h.context);
  assert.equal(result.session.saved.p_correction.stage, "translated");
  const models = h.calls.filter((c) => c.url.includes("api.groq.com"));
  assert.equal(models.length, 1, "only the reply, no check");
  assert.ok(models[0].body.messages[0].content.includes("Always reply in English only"));
  assert.ok(models[0].body.messages[0].content.includes("said their last message in their own language"));
  assert.equal(models[0].body.messages.at(-1).content, "I went to the office late yesterday.");

  // Typed in another language: also not checked, still answered in English.
  const typed = harness({ check: wrongCheck });
  const typedResult = await typed.handle("/api/coach/turn", { sessionId, turnId, revision: 0, text: "நான் நேற்று அலுவலகத்திற்கு சென்றேன்" }, typed.context);
  assert.equal(typedResult.session.saved.p_correction, null);
  assert.equal(typed.calls.filter((c) => c.url.includes("api.groq.com")).length, 1);
});

test("translated answers appear in the report and are left out of the pace", () => {
  const session = { profile: {}, transcript: [
    { role: "assistant", content: "Hi" },
    { role: "user", turn_id: "a", content: "I went to the office late yesterday.", correction: { stage: "translated", language: "ta-IN", native: "நான் நேற்று" } },
    { role: "user", turn_id: "b", content: "then I had a long meeting with my manager and the client", correction: null },
  ] };
  const speech = [{ turnId: "a", ms: 4000 }, { turnId: "b", ms: 6000 }];
  const report = safeReport({ summary: "Good.", strengths: [], next_steps: [] }, session, speech);
  assert.deepEqual(report.translated, [{ english: "I went to the office late yesterday.", native: "நான் நேற்று", language: "ta-IN" }]);
  assert.deepEqual(report.corrections, []);
  assert.equal(speakingMeasures(session.transcript, speech).answers, 1);
});

test("a very long answer is spoken up to the last whole sentence that fits", () => {
  const sentence = "I worked on the payment system for two years and learned a great deal about testing. ";
  const veryLong = sentence.repeat(8).trim();
  const spoken = englishToSay(veryLong);
  assert.ok(spoken.length <= 380 + 30, String(spoken.length));
  assert.ok(spoken.endsWith("about testing. The rest is on your screen."));
  assert.equal(englishToSay("Short one."), "Short one.");
  // One enormous sentence with no full stop is cut at a word, not mid-word.
  const run = englishToSay("word ".repeat(200).trim());
  assert.ok(run.endsWith("word. The rest is on your screen."));
  // Whatever is said must fit the voice service's limit together with Lia's reply.
  const native = { language: "hi-IN", original: "x" };
  assert.ok(turnOutcome({ check: null, said: veryLong, reply: "r".repeat(170), native }).spoken.length <= 600);
});

test("text typed in another language is put into English by the coach and handled the same way", async () => {
  const calls = [];
  const session = { id: sessionId, user_id: user.id, scenario_id: "daily", profile: PROFILE_DEFAULTS, transcript: [{ role: "assistant", content: "Hi" }], revision: 0, status: "active", duration_seconds: 0 };
  const handle = createCoachService(config, async (url, options = {}) => {
    const body = options.body ? JSON.parse(options.body) : null;
    calls.push({ url, body });
    if (url.includes("/coach_sessions?")) return Response.json([session]);
    if (url.endsWith("/consume_ai_quota")) return Response.json(true);
    if (url.includes("api.groq.com")) return Response.json({ choices: [{ message: { content: JSON.stringify({ reply: "Good. What happened next?", english: "I went to the office yesterday." }) } }] });
    if (url.endsWith("/coach_append_turn")) return Response.json([{ ...session, revision: 1, saved: body }]);
    throw new Error(`Unexpected URL ${url}`);
  });
  const typed = "मैं कल दफ़्तर गया था";
  const { session: after } = await handle("/api/coach/turn", { sessionId, turnId, revision: 0, text: typed }, { token: "t", user });
  assert.ok(calls.find((c) => c.url.includes("api.groq.com")).body.messages[0].content.includes('"english"'));
  assert.equal(after.saved.p_text, "I went to the office yesterday.");
  assert.equal(after.saved.p_reply, "In English: “I went to the office yesterday.” Good. What happened next?");
  assert.deepEqual(after.saved.p_correction, { stage: "translated", language: "", native: typed });
});
