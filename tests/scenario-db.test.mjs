import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PROFILE_DEFAULTS, SCENARIOS } from "../shared/coach.js";
import { DB_SCENARIOS, createCoachService } from "../server/coach/service.mjs";

// The database refuses a call whose scenario is not in its own short list.
// These tests use that real list, so a new call topic can never again be added
// that the database turns away.
const sql = await readFile(new URL("../supabase/migrations/003_coach_rebuild.sql", import.meta.url), "utf8");
const allowed = sql.match(/scenario_id IN \(([^)]+)\)/)[1].split(",").map((part) => part.trim().replace(/'/g, ""));

const user = { id: "11111111-1111-4111-8111-111111111111" };
const sessionId = "22222222-2222-4222-8222-222222222222";
function harness() {
  const rows = [];
  const fetchImpl = async (url, options = {}) => {
    const body = options.body ? JSON.parse(options.body) : null;
    if (url.includes("/coach_profiles?")) return Response.json([{ ...PROFILE_DEFAULTS, user_id: user.id }]);
    if (url.includes("/coach_memory")) return Response.json([]);
    if (url.endsWith("/consume_ai_quota")) return Response.json(true);
    if (url.endsWith("/coach_start_session")) {
      // What the real database does: refuse a scenario outside its list.
      if (!allowed.includes(body.p_scenario)) return Response.json({ message: "violates check constraint" }, { status: 400 });
      const row = { id: body.p_id, user_id: user.id, scenario_id: body.p_scenario, status: "active", profile: body.p_profile, transcript: [{ role: "assistant", content: body.p_opening }] };
      rows.push(row);
      return Response.json([row]);
    }
    if (url.includes("/coach_sessions?id=eq.")) return Response.json(rows.slice(-1));
    if (url.includes("/coach_sessions?")) {
      if (url.includes("status=eq.completed")) return Response.json([]);
      assert.ok(url.includes("scenario:profile->>scenario"), "the list asks for the real scenario too");
      return Response.json(rows.map((row) => ({ id: row.id, scenario_id: row.scenario_id, scenario: row.profile.scenario ?? null, status: row.status, report: null })));
    }
    if (url.includes("/practice_sessions?")) return Response.json([]);
    throw new Error(`Unexpected URL ${url}`);
  };
  const handle = createCoachService({ supabase: "https://db.example.test", publicKey: "public", groqKey: "k", coachModel: "test-model", sarvamKey: "v" }, fetchImpl);
  return { handle, rows, context: { token: "t", user } };
}

test("the server's list of scenarios the database accepts is the database's own list", () => {
  assert.deepEqual([...DB_SCENARIOS].sort(), [...allowed].sort());
});

test("every call topic starts, whatever the database's list, and keeps its own name", async () => {
  for (const scenario of SCENARIOS) {
    const h = harness();
    const { session } = await h.handle("/api/coach/start", { sessionId, scenarioId: scenario.id }, h.context);
    assert.ok(allowed.includes(h.rows[0].scenario_id), `${scenario.id} was saved as ${h.rows[0].scenario_id}`);
    assert.equal(session.scenario_id, scenario.id, "the app is told the real topic");
    assert.equal((await h.handle("/api/coach/session", { sessionId }, h.context)).session.scenario_id, scenario.id);
    const overview = await h.handle("/api/coach/overview", {}, h.context);
    assert.equal(overview.sessions[0].scenario_id, scenario.id);
    assert.equal("scenario" in overview.sessions[0], false);
  }
});
