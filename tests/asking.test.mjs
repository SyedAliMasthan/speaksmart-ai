import { test } from "node:test";
import assert from "node:assert/strict";
import { PROFILE_DEFAULTS } from "../shared/coach.js";
import { evidenceFromTranscript } from "../shared/learning.js";
import { correctionNotes, createCoachService, isRetryOf, safeAsked, soundsLikeAskingTeacher, turnOutcome } from "../server/coach/service.mjs";

const HINT = { stage: "hint", hint: "Think about the tense.", category: "grammar", pattern: "since-for-perfect" };
const HINTED = "I am living in Bangalore since five years";
const FINE = { has_mistake: false, corrected: "" };

test("a reply counts as an answer to the learner's question only when the coach says so", () => {
  assert.equal(safeAsked({ kind: "question", reply: " You should say X. " }), "You should say X.");
  assert.equal(safeAsked({ kind: "answer", reply: "Nice! What next?" }), null);
  assert.equal(safeAsked({ reply: "Nice! What next?" }), null);
  assert.equal(safeAsked({ kind: "question", reply: "" }), null);
  assert.equal(safeAsked(null), null);
  const long = safeAsked({ kind: "question", reply: `${"word ".repeat(100)}end` });
  assert.ok(long.length <= 381 && long.endsWith("."));
});

test("only the same sentence said again is a second try", () => {
  assert.ok(isRetryOf("I have been living in Bangalore for five years", HINTED));
  assert.ok(isRetryOf("i am living in bangalore for five years", HINTED));
  assert.ok(!isRetryOf("please tell me the correct sentence", HINTED));
  assert.ok(!isRetryOf("i dont understand can you explain", HINTED));
  assert.ok(!isRetryOf("", HINTED));
  assert.ok(!isRetryOf("anything", ""));
});

test("a question after a hint is answered, and the sentence still waits for its second try", () => {
  const explained = "You should say: I have been living in Bangalore for five years. Try saying it.";
  const asked = turnOutcome({ check: { has_mistake: true, corrected: "What is my mistake?", pattern: "question-word-order" }, said: "what is my mistake", reply: "ignored", previous: HINT, previousSaid: HINTED, asked: explained });
  assert.equal(asked.spoken, explained, "her explanation is said as it is, with no hint about the question's own grammar");
  assert.deepEqual(asked.stored, { ...HINT, asked: true, about: HINTED });
  // The next turn is judged against the original sentence, not against the question.
  const second = turnOutcome({ check: FINE, said: "I have been living in Bangalore for five years", reply: "How do you like it?", previous: asked.stored, previousSaid: asked.stored.about });
  assert.equal(second.spoken, "That's it, well done. How do you like it?");
  assert.equal(second.stored, null, "told the answer, so not counted as fixing it alone");
});

test("something else said after a hint is not praised as a correct second try", () => {
  const other = turnOutcome({ check: FINE, said: "please tell me the correct sentence", reply: "Sure. What next?", previous: HINT, previousSaid: HINTED });
  assert.equal(other.spoken, "Sure. What next?");
  assert.equal(other.stored, null);
  const real = turnOutcome({ check: FINE, said: "I have been living in Bangalore for five years", reply: "Nice. What next?", previous: HINT, previousSaid: HINTED });
  assert.equal(real.spoken, "That's it, well done. Nice. What next?");
  assert.deepEqual(real.stored, { self_corrected: "since-for-perfect" });
});

test("a question at any other time is answered and not marked", () => {
  const out = turnOutcome({ check: { has_mistake: true, corrected: "Why is advices wrong?" }, said: "why advices is wrong", reply: "ignored", asked: "Advice has no plural. Try saying it." });
  assert.deepEqual(out, { spoken: "Advice has no plural. Try saying it.", stored: { stage: "asked" } });
  // Speech in another language keeps its own handling.
  const native = turnOutcome({ check: null, said: "I went home.", reply: "What next?", native: { language: "hi-IN", original: "x" }, asked: "should be ignored" });
  assert.equal(native.stored.stage, "translated");
});

test("a hint explained on request is counted wrong once, not twice", () => {
  const transcript = [
    { role: "user", content: HINTED, correction: HINT },
    { role: "user", content: "what is my mistake", correction: { ...HINT, asked: true, about: HINTED } },
    { role: "user", content: "I have been living in Bangalore for five years", correction: null },
  ];
  assert.deepEqual(evidenceFromTranscript(transcript).wrong, { "since-for-perfect": 1 });
});

test("Lia is told what was checked, so she can explain it", () => {
  const notes = correctionNotes([
    { role: "assistant", content: "Hello" },
    { role: "user", content: "yesterday i go to market", correction: null },
    { role: "user", content: "she gave me many advices", correction: { corrected: "She gave me a lot of advice.", explanation: "Advice has no plural." } },
    { role: "user", content: HINTED, correction: HINT },
    { role: "user", content: "what is my mistake", correction: { ...HINT, asked: true, about: HINTED } },
  ]);
  assert.equal(notes.length, 4);
  assert.match(notes[0].result, /no mistake was found/);
  assert.equal(notes[1].right_sentence, "She gave me a lot of advice.");
  assert.match(notes[2].result, /not been told the answer/);
  assert.ok(notes[2].rule && notes[2].example.includes("->"), "the guide's rule and example stand in for the withheld answer");
  assert.equal(notes[3].said, HINTED, "a question in between still points at the sentence that has the mistake");
  assert.deepEqual(correctionNotes(null), []);
});

// The whole turn: the coach marks the message as a question, and the service says her explanation.
test("a learner's question reaches the coach with the notes and is answered in full", async () => {
  const user = { id: "11111111-1111-4111-8111-111111111111" };
  const sessionId = "22222222-2222-4222-8222-222222222222";
  const session = { id: sessionId, user_id: user.id, scenario_id: "daily", profile: PROFILE_DEFAULTS, revision: 3, status: "active", duration_seconds: 0, transcript: [
    { role: "assistant", content: "How long have you lived in Bangalore?" },
    { role: "user", content: HINTED, correction: HINT },
    { role: "assistant", content: "Almost. Think about the tense. Try that sentence again." },
  ] };
  const calls = [];
  const explanation = "You should say: I have been living in Bangalore for five years. We use have been for something that started before and is still true. Try saying it.";
  const fetchImpl = async (url, options = {}) => {
    const body = options.body ? JSON.parse(options.body) : null;
    calls.push({ url, body });
    if (url.includes("/coach_sessions?")) return Response.json(url.includes("select=id,") ? [] : [session]);
    if (url.includes("/coach_profiles?")) return Response.json([{ ...PROFILE_DEFAULTS, user_id: user.id }]);
    if (url.includes("/coach_memory")) return Response.json([]);
    if (url.endsWith("/consume_ai_quota")) return Response.json(true);
    if (url.includes("api.groq.com")) {
      const isCheck = body.messages[0].content.startsWith("You are an experienced English teacher");
      return Response.json({ choices: [{ message: { content: JSON.stringify(isCheck ? { has_mistake: true, corrected: "What is my mistake?", pattern: "question-word-order" } : { kind: "question", reply: explanation }) } }] });
    }
    if (url.endsWith("/coach_append_turn")) return Response.json([{ ...session, revision: 4 }]);
    throw new Error(`Unexpected URL ${url}`);
  };
  const handle = createCoachService({ supabase: "https://db.example.test", publicKey: "public", groqKey: "k", coachModel: "test-model", sarvamKey: "v" }, fetchImpl);
  await handle("/api/coach/turn", { sessionId, turnId: "33333333-3333-4333-8333-333333333333", revision: 3, text: "what is my mistake" }, { token: "t", user });
  const system = calls.find((c) => c.url.includes("api.groq.com") && !c.body.messages[0].content.startsWith("You are an experienced English teacher")).body.messages[0].content;
  assert.ok(system.includes('"kind":"answer", "question" or "unclear"'));
  assert.ok(system.includes(HINTED) && system.includes("not been told the answer"), "the notes carry the sentence and its state");
  const saved = calls.find((c) => c.url.endsWith("/coach_append_turn")).body;
  assert.equal(saved.p_reply, explanation, "not cut down to one short sentence, and no 'try again' about the question itself");
  assert.deepEqual(saved.p_correction, { ...HINT, asked: true, about: HINTED });
});

test("Lia's set phrases change from turn to turn, and the default stays the same", () => {
  const check = { has_mistake: true, corrected: "I went there yesterday.", pattern: "past-finished-time", hint: "Think about the tense." };
  const openers = new Set();
  for (let turn = 0; turn < 8; turn += 1) openers.add(turnOutcome({ check, said: "I have gone there yesterday", reply: "r", turn }).spoken.split(" Think")[0]);
  assert.deepEqual([...openers], ["Almost.", "Good try.", "Nearly there.", "So close."]);
  assert.ok(turnOutcome({ check, said: "I have gone there yesterday", reply: "r" }).spoken.startsWith("Almost."));
  const praise = new Set();
  for (let turn = 0; turn < 4; turn += 1) praise.add(turnOutcome({ check: FINE, said: "I have been living in Bangalore for five years", reply: "", previous: HINT, previousSaid: HINTED, turn }).spoken.trim());
  assert.equal(praise.size, 4);
});

test("an ordinary answer with a mistake is not mistaken for a question to the teacher", () => {
  for (const said of ["what is my mistake", "why advices is wrong", "please tell me the correct sentence", "i dont understand can you explain", "can you repeat the question", "how do i say this in english", "what does prepone mean"])
    assert.ok(soundsLikeAskingTeacher(said), said);
  for (const said of ["she suggested me to speak slowly in meetings", "she said me to prepare more before the meeting", "i have went to chennai last week", "six people are there in my team"])
    assert.ok(!soundsLikeAskingTeacher(said), said);
});

test("a broken recording is answered with 'say it again', not marked as a mistake", () => {
  const reply = "Sorry, I didn't catch all of that. What did you do after school?";
  assert.equal(safeAsked({ kind: "unclear", reply }), reply);
  const out = turnOutcome({ check: { has_mistake: true, corrected: "I went to the", pattern: "past-finished-time" }, said: "went to the", reply: "ignored", asked: reply });
  assert.equal(out.spoken, reply);
  assert.deepEqual(out.stored, { stage: "asked" });
  // A sentence waiting for its second try keeps waiting.
  const pending = turnOutcome({ check: FINE, said: "i have", reply: "ignored", previous: HINT, previousSaid: HINTED, asked: reply });
  assert.equal(pending.stored.stage, "hint");
});
