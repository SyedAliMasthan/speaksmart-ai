import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createApp } from "../server/app.mjs";
import { loadConfig } from "../server/security.mjs";
import { isPlainWav, pronunciationRequest, safePronunciation } from "../server/pronounce.mjs";
import { awaitingRepeat, repeatScores } from "../shared/learning.js";
import { pcmToWav } from "../src/coach/voice.js";
import { safeReport } from "../server/coach/service.mjs";
import { reportView } from "../src/app/views.js";

const userId = "11111111-1111-4111-8111-111111111111";
const base = { origin: "https://speaksmarts.test", supabase: "https://project.supabase.co", publicKey: "sb_publishable_test", groqKey: "g", sarvamKey: "s" };
const withScoring = { ...base, azureKey: "server-speech-secret", azureRegion: "centralindia" };

// One second of quiet sound in the format the app sends.
async function wav(seconds = 1, rate = 16000) {
  const samples = new Float32Array(Math.round(seconds * rate)).map((_, i) => Math.sin(i / 20) * 0.2);
  return Buffer.from(await pcmToWav(samples, rate).arrayBuffer());
}
const heard = {
  RecognitionStatus: "Success",
  NBest: [{
    Display: "I have been working here since 2022.", AccuracyScore: 81, FluencyScore: 90, CompletenessScore: 100, PronScore: 84.4,
    Words: [
      { Word: "I", AccuracyScore: 20 },
      { Word: "have", AccuracyScore: 95 },
      { Word: "been", AccuracyScore: 91 },
      { Word: "Working", AccuracyScore: 41 },
      { Word: "here", AccuracyScore: 88 },
      { Word: "since", AccuracyScore: 59.6 },
      { Word: "working", AccuracyScore: 30 },
      { Word: "<script>", AccuracyScore: 5 },
    ],
  }],
};

async function call(t, config, body, { providerBody = heard, providerStatus = 200 } = {}) {
  const calls = [];
  const app = createApp(config, { logger: { error() {} }, fetchImpl: async (url, options) => {
    calls.push({ url: String(url), options });
    if (String(url).endsWith("/auth/v1/user")) return Response.json({ id: userId, email_confirmed_at: "2026-01-01" });
    if (String(url).endsWith("/consume_ai_quota")) return Response.json(true);
    return Response.json(providerBody, { status: providerStatus });
  } });
  app.listen(0, "127.0.0.1"); await once(app, "listening");
  t.after(() => { app.closeAllConnections(); app.close(); });
  const response = await fetch(`http://127.0.0.1:${app.address().port}/api/voice/pronounce`, {
    method: "POST", headers: { Origin: config.origin, Authorization: "Bearer test.user.token", "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  return { response, data: await response.json(), calls };
}

test("the app's converted recording is the plain format the scorer accepts", async () => {
  const audio = await wav(2);
  assert.equal(audio.length, 44 + 2 * 16000 * 2);
  assert.ok(isPlainWav(audio));
  assert.ok(!isPlainWav(await wav(2, 44100)), "wrong sample rate");
  assert.ok(!isPlainWav(await wav(0.2)), "too short to be a sentence");
  assert.ok(!isPlainWav(Buffer.from("not audio at all, just some text that is long enough".repeat(400))));
});

test("a score is a number out of 100 and at most four unclear words", () => {
  const result = safePronunciation(heard);
  assert.equal(result.score, 84);
  // "I" is too short to flag, "since" rounds to 60, the repeat and the junk word are dropped.
  assert.deepEqual(result.weak, ["working"]);
  assert.equal(safePronunciation({ RecognitionStatus: "NoMatch" }), null);
  assert.equal(safePronunciation({ NBest: [{ PronScore: "high" }] }), null);
  const many = { NBest: [{ PronScore: 40, Words: ["alpha", "bravo", "charlie", "delta", "echo", "foxtrot"].map((Word) => ({ Word, AccuracyScore: 10 })) }] };
  assert.equal(safePronunciation(many).weak.length, 4);
});

test("scoring goes to the fixed service as Indian English, with only the server's key", async (t) => {
  const audio = (await wav(2)).toString("base64");
  const r = await call(t, withScoring, { audio, text: "I have been working here since 2022.", url: "https://evil.test", language: "en-US" });
  assert.equal(r.response.status, 200);
  assert.deepEqual(r.data, { score: 84, weak: ["working"] });
  const sent = r.calls.at(-1);
  assert.equal(sent.url, "https://centralindia.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-IN&format=detailed");
  assert.equal(sent.options.headers["Ocp-Apim-Subscription-Key"], "server-speech-secret");
  const settings = JSON.parse(Buffer.from(sent.options.headers["Pronunciation-Assessment"], "base64").toString("utf8"));
  assert.equal(settings.ReferenceText, "I have been working here since 2022.");
  assert.ok(r.calls.some((c) => c.url.endsWith("/consume_ai_quota")), "counts against the learner's allowance");
  assert.ok(!JSON.stringify(r.data).includes("secret"));
});

test("bad recordings, missing text and a missing key never reach the scorer", async (t) => {
  const audio = (await wav(2)).toString("base64");
  const reached = (r) => r.calls.some((c) => c.url.includes("speech.microsoft.com"));
  let r = await call(t, base, { audio, text: "Hello there." });
  assert.equal(r.response.status, 503); assert.ok(!reached(r));
  r = await call(t, withScoring, { audio, text: "" });
  assert.equal(r.response.status, 400); assert.ok(!reached(r));
  r = await call(t, withScoring, { audio: "AAAA", text: "Hello there." });
  assert.equal(r.response.status, 400); assert.ok(!reached(r));
  r = await call(t, withScoring, { audio: (await wav(31)).toString("base64"), text: "Hello there." });
  assert.equal(r.response.status, 413); assert.ok(!reached(r));
  r = await call(t, withScoring, { audio, text: "Hello there." }, { providerBody: { RecognitionStatus: "NoMatch" } });
  assert.equal(r.response.status, 502);
  r = await call(t, withScoring, { audio, text: "Hello there." }, { providerStatus: 401, providerBody: { error: "server-speech-secret" } });
  assert.equal(r.response.status, 502); assert.ok(!JSON.stringify(r.data).includes("secret"));
});

test("the region must look like a region, or scoring stays off", () => {
  const env = { APP_ORIGIN: "https://speaksmarts.in", SUPABASE_URL: "https://project.supabase.co", SUPABASE_PUBLISHABLE_KEY: "sb_publishable_x", AZURE_SPEECH_KEY: "k" };
  assert.equal(loadConfig({ ...env, AZURE_SPEECH_REGION: "centralindia" }).azureRegion, "centralindia");
  assert.equal(loadConfig({ ...env, AZURE_SPEECH_REGION: "evil.test/x?" }).azureRegion, "");
  assert.equal(loadConfig(env).azureRegion, "");
  assert.throws(() => pronunciationRequest({ azureKey: "k", azureRegion: "centralindia" }, { audio: "AAAA", text: "x".repeat(601) }));
});

const HINT = { stage: "hint", hint: "Check the tense.", pattern: "since-for", category: "grammar" };
const transcript = [
  { role: "assistant", content: "How long have you worked there?" },
  { role: "user", turn_id: "a", content: "I am working here since 2022.", correction: HINT },
  { role: "assistant", content: "Almost. Check the tense. Try that sentence again." },
  { role: "user", turn_id: "b", content: "I have been working here since 2022.", correction: { self_corrected: "since-for" } },
  { role: "assistant", content: "That's it, well done. What do you do there?" },
  { role: "user", turn_id: "c", content: "I manage the support team." },
];

test("only a sentence said again after a hint is waiting for a score", () => {
  assert.equal(awaitingRepeat(transcript.slice(0, 3)), true);
  assert.equal(awaitingRepeat(transcript), false);
  assert.equal(awaitingRepeat([]), false);
  assert.equal(awaitingRepeat(null), false);
});

test("report scores are tied to real repeats and to words that were said", () => {
  const speech = [
    { turnId: "b", ms: 4000, pron: { score: 84, weak: ["working", "invented", 7] } },
    { turnId: "c", ms: 3000, pron: { score: 99, weak: [] } }, // not a repeat
    { turnId: "a", pron: { score: 500, weak: [] } }, // impossible score
    { turnId: "zzz", pron: { score: 50, weak: [] } }, // no such answer
  ];
  assert.deepEqual(repeatScores(transcript, speech), [{ sentence: "I have been working here since 2022.", score: 8, words: ["working"] }]);
  assert.deepEqual(repeatScores(transcript, []), []);
  assert.deepEqual(repeatScores(transcript, "nonsense"), []);
});

test("the report shows repeats when scored, and says so honestly", () => {
  const session = { transcript, profile: {} };
  const scored = safeReport({ summary: "Good call." }, session, [{ turnId: "b", ms: 4000, pron: { score: 84, weak: ["working"] } }]);
  assert.deepEqual(scored.repeats, [{ sentence: "I have been working here since 2022.", score: 8, words: ["working"] }]);
  assert.equal(scored.pronunciation, 8);
  assert.match(scored.evidence, /only on sentences you repeated/);
  const plain = safeReport({ summary: "Good call." }, session, []);
  assert.equal(plain.repeats, undefined);
  assert.equal(plain.pronunciation, null);
  assert.match(plain.evidence, /have not been assessed/);
  assert.equal(reportView({ id: "s", transcript, profile: {}, report: scored }).repeats.length, 1);
  assert.equal(reportView({ id: "s", transcript, profile: {}, report: plain }).repeats, null);
});
