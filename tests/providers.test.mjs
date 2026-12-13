import { test } from "node:test";
import assert from "node:assert/strict";
import { PROFILE_DEFAULTS } from "../shared/coach.js";
import { createCoachService } from "../server/coach/service.mjs";
import { loadConfig } from "../server/security.mjs";

const user = { id: "11111111-1111-4111-8111-111111111111" };
const sessionId = "22222222-2222-4222-8222-222222222222";
const turnId = "33333333-3333-4333-8333-333333333333";
const base = { supabase: "https://db.example.test", publicKey: "public", coachModel: "openai/gpt-oss-120b", checkModel: "openai/gpt-oss-20b", sarvamKey: "voice" };
const GROQ = "api.groq.com";
const ROUTER = "openrouter.ai";

// A fake database and fake model services. `down` lists services that refuse.
function harness(config, { down = [], status = 500 } = {}) {
  const calls = [];
  const session = { id: sessionId, user_id: user.id, scenario_id: "daily", profile: PROFILE_DEFAULTS, transcript: [{ role: "assistant", content: "How was your day?" }], revision: 0, status: "active", duration_seconds: 0 };
  const fetchImpl = async (url, options = {}) => {
    const body = options.body ? JSON.parse(options.body) : null;
    calls.push({ url, body, auth: options.headers?.Authorization });
    if (url.includes("/coach_sessions?")) return Response.json(url.includes("select=id,") ? [] : [session]);
    if (url.includes("/coach_profiles?")) return Response.json([{ ...PROFILE_DEFAULTS, user_id: user.id }]);
    if (url.includes("/coach_memory")) return Response.json([]);
    if (url.includes("/practice_sessions?")) return Response.json([]);
    if (url.endsWith("/consume_ai_quota")) return Response.json(true);
    if (url.includes(GROQ) || url.includes(ROUTER)) {
      if (down.some((name) => url.includes(name))) return Response.json({ error: { code: status, message: "no" } }, { status });
      const isCheck = body.messages[0].content.startsWith("You are an experienced English teacher");
      const content = isCheck ? { has_mistake: false, corrected: "" } : { reply: "That sounds good. What happened next?" };
      return Response.json({ choices: [{ message: { content: JSON.stringify(content) } }] });
    }
    if (url.endsWith("/coach_append_turn")) return Response.json([{ ...session, revision: 1, saved: body }]);
    throw new Error(`Unexpected URL ${url}`);
  };
  const handle = createCoachService(config, fetchImpl);
  const context = { token: "user-token", user };
  return {
    calls,
    turn: () => handle("/api/coach/turn", { sessionId, turnId, revision: 0, text: "I went there yesterday." }, context),
    overview: () => handle("/api/coach/overview", {}, context),
    models: () => calls.filter((call) => call.url.includes(GROQ) || call.url.includes(ROUTER)),
  };
}

test("with only a Groq key everything goes to Groq, as before", async () => {
  const h = harness({ ...base, groqKey: "groq-secret" });
  await h.turn();
  const sent = h.models();
  assert.equal(sent.length, 2);
  assert.ok(sent.every((call) => call.url === "https://api.groq.com/openai/v1/chat/completions" && call.auth === "Bearer groq-secret"));
  assert.ok(sent.every((call) => call.body.provider === undefined), "no routing options are sent to Groq");
});

test("an OpenRouter key takes over, on the same models, with privacy-safe routing", async () => {
  const h = harness({ ...base, groqKey: "groq-secret", openrouterKey: "router-secret" });
  await h.turn();
  const sent = h.models();
  assert.equal(sent.length, 2);
  assert.ok(sent.every((call) => call.url === "https://openrouter.ai/api/v1/chat/completions" && call.auth === "Bearer router-secret"));
  assert.deepEqual(sent.map((call) => call.body.model).sort(), ["openai/gpt-oss-120b", "openai/gpt-oss-20b"]);
  for (const call of sent) {
    assert.deepEqual(call.body.provider, { data_collection: "deny", require_parameters: true, sort: "throughput" });
    assert.equal(call.body.reasoning_effort, "low");
    assert.deepEqual(call.body.response_format, { type: "json_object" });
  }
});

test("when OpenRouter refuses (no credit, busy), Groq answers and the learner notices nothing", async () => {
  for (const status of [402, 429, 502]) {
    const h = harness({ ...base, groqKey: "groq-secret", openrouterKey: "router-secret" }, { down: [ROUTER], status });
    const { session } = await h.turn();
    assert.equal(session.revision, 1);
    const sent = h.models();
    // Reply and check each try OpenRouter once, then Groq with its own key.
    assert.equal(sent.filter((call) => call.url.includes(ROUTER)).length, 2, `status ${status}`);
    const backup = sent.filter((call) => call.url.includes(GROQ));
    assert.equal(backup.length, 2);
    assert.ok(backup.every((call) => call.auth === "Bearer groq-secret" && call.body.provider === undefined));
  }
});

test("OpenRouter works alone, and with both down the turn fails cleanly after three tries", async () => {
  const alone = harness({ ...base, openrouterKey: "router-secret" });
  await alone.turn();
  assert.ok(alone.models().every((call) => call.url.includes(ROUTER)));
  assert.equal((await alone.overview()).capabilities.chat, true);

  const none = harness({ ...base });
  assert.equal((await none.overview()).capabilities.chat, false);
  await assert.rejects(none.turn(), (error) => error.status === 503);
  assert.equal(none.models().length, 0);

  const dead = harness({ ...base, groqKey: "groq-secret", openrouterKey: "router-secret" }, { down: [ROUTER, GROQ] });
  await assert.rejects(dead.turn(), (error) => error.status === 502 && !/secret/.test(error.message));
  // The reply is tried at OpenRouter, at Groq, then on the other model at OpenRouter.
  const reply = dead.models().filter((call) => !call.body.messages[0].content.startsWith("You are an experienced English teacher"));
  assert.deepEqual(reply.map((call) => [call.url.includes(ROUTER) ? "router" : "groq", call.body.model]), [["router", "openai/gpt-oss-120b"], ["groq", "openai/gpt-oss-120b"], ["router", "openai/gpt-oss-20b"]]);
});

test("the OpenRouter key is read from the server's settings only", () => {
  const env = { APP_ORIGIN: "https://speaksmarts.in", SUPABASE_URL: "https://project.supabase.co", SUPABASE_PUBLISHABLE_KEY: "sb_publishable_x" };
  assert.equal(loadConfig(env).openrouterKey, "");
  assert.equal(loadConfig({ ...env, OPENROUTER_API_KEY: "k" }).openrouterKey, "k");
});
