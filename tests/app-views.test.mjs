import test from "node:test";
import assert from "node:assert/strict";
import { GOAL_MAP, LEVEL_MAP, liveViews, reportView, setupFromProfile } from "../src/app/views.js";
import { validateProfile } from "../server/coach/service.mjs";
import { SETUP_OPTIONS } from "../src/app/sample.js";

const daysAgo = (days, hour = 10) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
};
const fix = (category, corrected = "I fixed it last month.") => ({
  original: "I have fixed it last month.",
  corrected,
  explanation: "A finished time takes the simple past.",
  category,
});
const session = (id, days, seconds, corrections, extra = {}) => ({
  id,
  scenario_id: "interview",
  status: "completed",
  created_at: daysAgo(days),
  completed_at: daysAgo(days),
  duration_seconds: seconds,
  report: { summary: "Good call.", strengths: ["Clear answers."], next_steps: ["Practise the past tense."], corrections },
  ...extra,
});
const profile = { native_language: "Tamil", level: LEVEL_MAP["Getting there"], goal: GOAL_MAP.Interviews, daily_minutes: 10 };
const capabilities = { chat: true, voice: true, pronunciation: false };

test("every setup choice on screen maps to a value the server accepts", () => {
  for (const language of SETUP_OPTIONS.language)
    for (const level of SETUP_OPTIONS.level)
      for (const goal of SETUP_OPTIONS.goal)
        assert.doesNotThrow(() =>
          validateProfile({ native_language: language, level: LEVEL_MAP[level], goal: GOAL_MAP[goal], daily_minutes: 10 }),
        );
});

test("a saved profile reads back as the same setup answers", () => {
  assert.deepEqual(setupFromProfile(profile), { language: "Tamil", level: "Getting there", goal: "Interviews" });
  assert.deepEqual(setupFromProfile(null), { language: "Tamil", level: "Getting there", goal: "Interviews" });
  assert.equal(setupFromProfile({ ...profile, native_language: "Kannada" }).language, "Tamil");
});

test("a new learner sees no invented history", () => {
  const views = liveViews({ profile, sessions: [], legacySessions: [], capabilities });
  assert.equal(views.today.heading, "Welcome");
  assert.equal(views.today.streakDays, null);
  assert.equal(views.today.lastReport, null);
  assert.equal(views.today.allowance, null);
  assert.equal(views.today.warmupCount, 0);
  assert.equal(views.today.scenario.id, "interview");
  assert.deepEqual(views.practice.drills, []);
  assert.deepEqual(views.practice.mistakes, []);
  assert.equal(views.practice.words, null);
  assert.equal(views.progress.score, null);
  assert.equal(views.progress.plan, null);
  assert.deepEqual(views.progress.calls, []);
  assert.deepEqual(views.progress.stats.map((stat) => stat.value), [0, 0, 0]);
  assert.equal(views.progress.week.length, 7);
});

test("finished calls drive today, practice and progress", () => {
  const sessions = [
    session("a", 0, 480, [fix("grammar"), fix("vocabulary", "We resolved the issue.")]),
    session("b", 1, 600, [fix("grammar", "I have been working here since 2022.")]),
    session("c", 3, 300, []),
    session("old", 20, 900, [fix("clarity", "Old sentence.")]),
    { id: "open", scenario_id: "daily", status: "active", created_at: daysAgo(0), duration_seconds: 120, report: null },
  ];
  const views = liveViews({ profile, sessions, legacySessions: [], capabilities });
  assert.equal(views.today.heading, "Welcome back");
  assert.equal(views.today.streakDays, 2);
  assert.deepEqual(views.today.lastReport, { id: "a", label: "Today's report", text: "2 things to fix" });
  assert.equal(views.today.warmupCount, 3);
  assert.deepEqual(views.practice.drills.slice(0, 3), [
    "I fixed it last month.",
    "We resolved the issue.",
    "I have been working here since 2022.",
  ]);
  assert.deepEqual(
    views.practice.mistakes.find((mistake) => mistake.title === "Grammar"),
    { title: "Grammar", note: "2 corrections in your recent calls" },
  );
  assert.equal(views.practice.canListen, true);
  assert.deepEqual(views.progress.stats.map((stat) => stat.value), [3, 23, 3]);
  assert.equal(views.progress.week.at(-1).minutes, 8);
  assert.equal(views.progress.week.at(-2).minutes, 10);
  assert.equal(views.progress.calls.length, 4);
  assert.equal(views.progress.calls[0].note, "Today · 8 minutes · 2 fixes");
  assert.equal(views.progress.calls[1].note, "Yesterday · 10 minutes · 1 fix");
});

test("a streak counts back from yesterday when today has no call yet", () => {
  const sessions = [session("b", 1, 600, []), session("c", 2, 600, []), session("d", 4, 600, [])];
  assert.equal(liveViews({ profile, sessions, legacySessions: [], capabilities }).today.streakDays, 2);
});

test("the report shows the saved review and never a pronunciation score", () => {
  const view = reportView(session("a", 0, 95, [fix("grammar")]));
  assert.equal(view.scenario, "Your next interview");
  assert.equal(view.minutes, 2);
  assert.equal(view.when, "today");
  assert.equal(view.summary, "Good call.");
  assert.deepEqual(view.fixes, [
    { wrong: "I have fixed it last month.", right: "I fixed it last month.", rule: "A finished time takes the simple past." },
  ]);
  assert.deepEqual(view.nextSteps, ["Practise the past tense."]);
  assert.equal(view.repeats, null);
});

test("reviews, level checks, patterns and pace come from the learner's own calls", () => {
  const P = "past-finished-time";
  const sessions = [
    session("a", 1, 480, [], { report: { summary: "x", corrections: [], patterns: { wrong: {}, right: { [P]: 2 } }, speaking: { words_per_minute: 104 } } }),
    session("b", 3, 600, [], { report: { summary: "x", corrections: [], patterns: { wrong: { [P]: 3, "discuss-about": 1 }, right: {} }, speaking: { words_per_minute: 90 }, level_check: { level: LEVEL_MAP["Getting there"], reason: "Connected sentences." } } }),
  ];
  const views = liveViews({ profile, sessions, legacySessions: [], capabilities });
  assert.deepEqual(views.today.review, { name: "Discuss without about" });
  assert.equal(views.today.levelCheck.due, false);
  assert.equal(views.today.levelCheck.last.level, "Getting there");
  assert.deepEqual(views.progress.patterns[0], { name: "Discuss without about", right: 0, total: 1, status: "learning" });
  assert.deepEqual(views.progress.patterns[1], { name: "Simple past with a finished time", right: 2, total: 5, status: "improving" });
  assert.deepEqual(views.progress.pace, { now: 104, before: 90, calls: 2 });

  const fresh = liveViews({ profile, sessions: [], legacySessions: [], capabilities });
  assert.equal(fresh.today.review, null);
  assert.deepEqual(fresh.today.levelCheck, { due: true, last: null });
  assert.deepEqual(fresh.progress.patterns, []);
  assert.equal(fresh.progress.pace, null);

  const old = liveViews({ profile, sessions: [session("c", 20, 600, [], { report: { summary: "x", corrections: [], level_check: { level: LEVEL_MAP.Beginner, reason: "" } } })], legacySessions: [], capabilities });
  assert.equal(old.today.levelCheck.due, true, "offered again after two weeks");
});

test("a level-check report shows the level in the learner's own words", () => {
  const view = reportView({ ...session("a", 0, 300, []), profile: { mode: "level" }, report: { summary: "x", corrections: [], self_corrected: 2, speaking: { words_per_minute: 100 }, level_check: { level: LEVEL_MAP.Comfortable, reason: "Long accurate answers." } } });
  assert.deepEqual(view.levelCheck, { level: "Comfortable", reason: "Long accurate answers." });
  assert.equal(view.isLevelCheck, true);
  assert.equal(view.selfCorrected, 2);
  assert.equal(view.speaking.words_per_minute, 100);
});

test("Today and Progress carry the path, points and warm-up", async () => {
  const { liveViews, SAMPLE_VIEWS, LEVEL_MAP } = await import("../src/app/views.js");
  const overview = {
    profile: { native_language: "Tamil", level: LEVEL_MAP.Beginner, goal: "Everyday conversation" },
    focus: { id: "gs-routine", title: "Your daily routine", aim: "x" },
    capabilities: { chat: true, voice: true, pronunciation: true },
    sessions: [
      { id: "a", scenario_id: "daily", status: "completed", created_at: new Date().toISOString(), completed_at: new Date().toISOString(), duration_seconds: 300,
        report: { summary: "x", corrections: [], self_corrected: 1, patterns: { wrong: { "habit-continuous": 1 }, right: { "third-person-s": 2 } } } },
    ],
  };
  const views = liveViews(overview);
  assert.equal(views.today.points, 10 + 4 + 5);
  assert.equal(views.progress.points, views.today.points);
  assert.equal(views.today.path.total, 14);
  assert.equal(views.today.path.level, "Beginner");
  assert.ok(views.today.path.practised >= 1);
  assert.equal(views.today.path.steps.filter((step) => step.today).length, 1);
  assert.equal(views.today.warmup.suggested, true, "the first level is taken to the warm-up first");
  assert.equal(views.today.warmup.cards.length, 3);
  const later = liveViews({ ...overview, profile: { ...overview.profile, level: LEVEL_MAP.Comfortable } });
  assert.equal(later.today.warmup.suggested, false);
  const none = liveViews({ ...overview, focus: null, sessions: [] });
  assert.equal(none.today.warmup, null);
  assert.equal(none.today.points, 0);
  assert.ok(SAMPLE_VIEWS.today.path.steps.length >= 8 && SAMPLE_VIEWS.today.warmup.cards.length > 0);
});
