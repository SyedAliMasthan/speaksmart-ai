// What each screen shows, worked out from the server's data (or the sample
// content). No React and no network here, so it can be unit tested.
import { LEVELS, GOALS, SCENARIOS, scenarioById, scenariosFor, recommendedScenario } from "../../shared/coach.js";
import { STAGES } from "../../shared/tutor.js";
import { LESSON_POINTS } from "../../shared/lesson.js";
import { DEFAULT_SETUP, SETUP_OPTIONS, TODAY, REPORT, PRACTICE, PROGRESS } from "./sample.js";
import { daysBetween, dueReviews, historyFrom, lastLevelCheck, daysUntil, learningPath, mastery, paceTrend, patternList, planFor, pointsFrom, today as todayKey, warmupCards, weeklyNote } from "../../shared/learning.js";

export const LEVEL_MAP = Object.fromEntries(SETUP_OPTIONS.level.map((label, i) => [label, LEVELS[i]]));
export const GOAL_MAP = Object.fromEntries(SETUP_OPTIONS.goal.map((label, i) => [label, GOALS[i]]));
// "At school" and so on, as the setup screen says it -> what the server stores.
export const STAGE_MAP = Object.fromEntries(SETUP_OPTIONS.stage.map((label, i) => [label, STAGES[i]]));
export const stageLabel = (stage) => Object.keys(STAGE_MAP).find((label) => STAGE_MAP[label] === stage) || "";
const reverse = (map, value, fallback) => Object.keys(map).find((key) => map[key] === value) || fallback;

// The server's level name as the learner sees it on the setup screen.
export const levelLabel = (level) => Object.keys(LEVEL_MAP).find((label) => LEVEL_MAP[label] === level) || level;

export function setupFromProfile(profile) {
  if (!profile) return { ...DEFAULT_SETUP };
  return {
    language: SETUP_OPTIONS.language.includes(profile.native_language) ? profile.native_language : DEFAULT_SETUP.language,
    level: reverse(LEVEL_MAP, profile.level, DEFAULT_SETUP.level),
    goal: reverse(GOAL_MAP, profile.goal, DEFAULT_SETUP.goal),
  };
}

const dayKey = (value) => {
  const date = new Date(value);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
};
const plural = (count, word, many = `${word}s`) => `${count} ${count === 1 ? word : many}`;
const minutesOf = (session) => Math.round((session.duration_seconds || 0) / 60);
const correctionsOf = (session) => session.report?.corrections || [];

function whenLabel(value) {
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(value).setHours(0, 0, 0, 0)) / 86400000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function streakDays(completed) {
  const days = new Set(completed.map((session) => dayKey(session.completed_at || session.created_at)));
  const cursor = new Date();
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while (days.has(dayKey(cursor))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

const CATEGORY = { grammar: "Grammar", vocabulary: "Word choice", clarity: "Clearer sentences" };

// Turns the server's overview into what each screen shows. Anything the server
// does not measure yet (pronunciation score, allowance, saved words) is left out
// rather than filled with an invented value.
export function liveViews(overview) {
  const profile = overview.profile;
  const completed = overview.sessions.filter((session) => session.status === "completed" && session.report);
  const latest = completed[0] || null;
  const recentFixes = completed.slice(0, 5).flatMap(correctionsOf);
  const stage = overview.you?.stage || "";
  const scenario = scenarioById(recommendedScenario(profile?.goal, stage)) || SCENARIOS[0];
  const title = (session) => scenarioById(session.scenario_id)?.title || "Practice call";

  const week = [];
  for (let back = 6; back >= 0; back -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - back);
    const minutes = completed
      .filter((session) => dayKey(session.completed_at || session.created_at) === dayKey(date))
      .reduce((sum, session) => sum + minutesOf(session), 0);
    const day = date.toLocaleDateString("en-IN", { weekday: "long" });
    week.push({ day, short: day[0], minutes });
  }
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 6);
  weekStart.setHours(0, 0, 0, 0);
  const thisWeek = completed.filter((session) => new Date(session.completed_at || session.created_at) >= weekStart);

  const byCategory = {};
  for (const fix of recentFixes) byCategory[fix.category] = (byCategory[fix.category] || 0) + 1;

  // Progress that is worked out from the learner's own finished calls.
  const history = historyFrom(overview.sessions);
  const map = mastery(history);
  const due = dueReviews(map)[0] || null;
  const levelCheck = lastLevelCheck(history);
  const pace = paceTrend(history);
  const lessons = new Set(overview.you?.lessons || []);
  const steps = (profile?.level ? learningPath(profile.level, overview.focus?.id, map, stage) : []).map((step) => ({ ...step, lesson: lessons.has(step.id) }));
  const path = steps.length
    ? { level: levelLabel(profile.level), steps, practised: steps.filter((step) => step.state !== "new").length, total: steps.length }
    : null;
  const points = pointsFrom(history) + LESSON_POINTS * lessons.size;
  // The lesson to do next: today's topic if it has not been done, else the first one not done.
  const nextLesson = steps.find((step) => step.today && !step.lesson) || steps.find((step) => !step.lesson) || steps.find((step) => step.today) || null;
  const cards = warmupCards(overview.focus?.id);
  const goalDays = daysUntil(overview.you?.goalDate);
  const words = [...new Map(completed.slice(0, 5).flatMap((session) => session.report?.words || []).filter((item) => item?.word).map((item) => [item.word.toLowerCase(), item.word])).values()].slice(0, 8);

  return {
    capabilities: overview.capabilities,
    today: {
      heading: completed.length ? "Welcome back" : "Welcome",
      streakDays: streakDays(completed) || null,
      scenario: { id: scenario.id, title: scenario.title, minutes: scenario.minutes },
      focus: overview.focus ? { title: overview.focus.title, aim: overview.focus.aim } : null,
      // One pattern whose review day has come: Lia opens the call with it.
      review: due ? { name: due.name } : null,
      // Offered before the first check, and again two weeks after the last one.
      levelCheck: {
        due: !levelCheck || daysBetween(levelCheck.day, todayKey()) >= 14,
        last: levelCheck ? { level: levelLabel(levelCheck.level), when: whenLabel(`${levelCheck.day}T12:00:00Z`) } : null,
      },
      warmupCount: Math.min(recentFixes.length, 3),
      points,
      path,
      name: overview.you?.name || "",
      // A four-minute lesson on one topic, before (or without) a call.
      lesson: nextLesson ? { id: nextLesson.id, title: nextLesson.title, done: nextLesson.lesson, finished: steps.filter((step) => step.lesson).length, total: steps.length } : null,
      // The next three topics, chosen by what the learner needs, and why.
      plan: profile?.level ? planFor(profile.level, map, todayKey(), stage).slice(0, 3) : [],
      goal: goalDays !== null ? { days: goalDays } : null,
      // "Tell it again": the last call's story, told again and better.
      retell: overview.memory?.last_call ? { line: overview.memory.last_call } : null,
      // See the pattern and say it before the call. Suggested for the first
      // level, where starting cold is hardest; offered to everyone.
      warmup: cards.length ? { cards, suggested: profile?.level === LEVELS[0] } : null,
      lastReport: latest
        ? { id: latest.id, label: `${whenLabel(latest.completed_at || latest.created_at)}'s report`, text: `${plural(correctionsOf(latest).length, "thing")} to fix` }
        : null,
      allowance: null,
    },
    practice: {
      drills: recentFixes.map((fix) => fix.corrected).filter(Boolean).slice(0, 10),
      mistakes: Object.entries(byCategory).map(([category, count]) => ({
        title: CATEGORY[category] || "Other",
        note: `${plural(count, "correction")} in your recent calls`,
      })),
      words: words.length ? words : null,
      scenarios: scenariosFor(stage).map((item) => ({ id: item.id, title: item.title })),
      canListen: !!overview.capabilities?.voice,
    },
    progress: {
      stats: [
        { value: thisWeek.length, label: "Calls this week" },
        { value: thisWeek.reduce((sum, session) => sum + minutesOf(session), 0), label: "Minutes spoken" },
        { value: thisWeek.reduce((sum, session) => sum + correctionsOf(session).length, 0), label: "Corrections" },
      ],
      week,
      score: null,
      points,
      path,
      weekly: weeklyNote(history).map((line) => line.text),
      patterns: patternList(map).map((entry) => ({ name: entry.name, right: entry.right, total: entry.right + entry.wrong, status: entry.status })),
      pace: pace.length
        ? { now: pace.at(-1).words_per_minute, before: pace.length > 1 ? pace[0].words_per_minute : null, calls: pace.length }
        : null,
      calls: completed.slice(0, 5).map((session) => ({
        id: session.id,
        title: title(session),
        note: `${whenLabel(session.completed_at || session.created_at)} · ${plural(minutesOf(session), "minute")} · ${plural(correctionsOf(session).length, "fix", "fixes")}`,
      })),
      reminder: null,
      plan: null,
    },
  };
}

// A call as plain text, for the learner (or a parent) to copy and share when
// something felt wrong. Built on the phone from what it already has.
export function callText(session) {
  const report = session.report || {};
  const lines = [
    `SpeakSmart call · ${scenarioById(session.scenario_id)?.title || "Practice call"}`,
    `${new Date(session.completed_at || session.created_at || Date.now()).toLocaleString("en-IN")} · ${Math.round((session.duration_seconds || 0) / 60)} min · level: ${session.profile?.level || "?"} · style: ${session.profile?.mode || session.profile?.style || "lesson"}${session.profile?.stage ? ` · learner: ${session.profile.stage}` : ""}${session.profile?.focus?.title ? ` · topic: ${session.profile.focus.title}` : ""}`,
    "",
  ];
  for (const turn of session.transcript || []) {
    if (turn.role === "assistant") lines.push(`Lia: ${turn.content}`);
    else {
      const mark = turn.correction || {};
      const note = mark.stage === "hint" ? ` [hint given: ${mark.hint || ""}]`
        : mark.stage === "translated" ? ` [said in another language: ${mark.native || ""}]`
        : mark.stage === "asked" ? " [a question to Lia]"
        : mark.corrected ? ` [${mark.silent ? "kept for the report" : "corrected to"}: ${mark.corrected}]`
        : mark.self_corrected ? " [fixed it themselves]" : "";
      lines.push(`Learner: ${turn.content}${note}`);
    }
  }
  if (report.summary) lines.push("", `Summary: ${report.summary}`);
  return lines.join("\n");
}

export function reportView(session) {
  const report = session.report || {};
  return {
    scenario: scenarioById(session.scenario_id)?.title || "Practice call",
    minutes: minutesOf(session),
    when: whenLabel(session.completed_at || session.created_at).toLowerCase(),
    summary: report.summary || "",
    wentWell: report.strengths || [],
    fixes: (report.corrections || []).map((fix) => ({ wrong: fix.original, right: fix.corrected, rule: fix.explanation })),
    nextSteps: report.next_steps || [],
    repeats: report.repeats?.length ? report.repeats : null,
    selfCorrected: report.self_corrected || 0,
    text: callText(session),
    words: (report.words || []).filter((item) => item?.word && item.meaning),
    style: session.profile?.style || "",
    translated: (report.translated || []).filter((item) => item.english),
    speaking: report.speaking || null,
    levelCheck: report.level_check ? { level: levelLabel(report.level_check.level), reason: report.level_check.reason || "" } : null,
    isLevelCheck: session.profile?.mode === "level",
  };
}

const SAMPLE_STEPS = learningPath(LEVELS[1], "bc-experience", {}).map((step, i) => ({ ...step, state: i < 2 ? "strong" : i < 4 ? "practised" : "new" }));
const SAMPLE_PATH = { level: levelLabel(LEVELS[1]), steps: SAMPLE_STEPS, practised: 4, total: SAMPLE_STEPS.length };
export const SAMPLE_VIEWS = {
  capabilities: { chat: false, voice: false, pronunciation: false },
  today: {
    heading: "Welcome back",
    streakDays: TODAY.streakDays,
    scenario: { id: "interview", title: TODAY.scenario, minutes: TODAY.minutes },
    focus: { title: "Interview basics", aim: "Answer Tell me about yourself and Why this job in four or five clear sentences." },
    review: { name: "Simple past with a finished time" },
    levelCheck: { due: true, last: null },
    warmupCount: TODAY.warmupCount,
    points: 140,
    path: SAMPLE_PATH,
    lesson: { id: "bc-experience", title: "Your experience so far", done: false, finished: 0, total: SAMPLE_STEPS.length },
    name: "",
    plan: [
      { id: "bc-experience", title: "Your experience so far", kind: "needs", reason: "You slipped on this recently: since and for with have been." },
      { id: "bc-story", title: "Telling a story in order", kind: "new", reason: "New for you." },
      { id: "bc-opinions", title: "Giving an opinion with a reason", kind: "improving", reason: "Getting better. One more round." },
    ],
    goal: { days: 18 },
    retell: { line: "Last time you told me about fixing a server problem at work." },
    warmup: { cards: warmupCards("bc-experience"), suggested: false },
    lastReport: { id: "sample", label: "Yesterday's report", text: TODAY.lastReport },
    allowance: { left: TODAY.freeMinutesLeft, perDay: TODAY.freeMinutesPerDay },
  },
  practice: {
    drills: PRACTICE.drills,
    mistakes: PRACTICE.mistakes,
    words: PRACTICE.words,
    scenarios: PRACTICE.scenarios.map((title) => ({ id: "sample", title })),
    canListen: false,
  },
  progress: {
    stats: PROGRESS.stats,
    week: PROGRESS.week,
    score: PROGRESS.score,
    points: 140,
    path: SAMPLE_PATH,
    weekly: ["Simple past with a finished time: right 4 of 10 last week, 8 of 10 this week."],
    patterns: [
      { name: "Simple past with a finished time", right: 12, total: 20, status: "improving" },
      { name: "Since and for with have been", right: 3, total: 9, status: "learning" },
      { name: "Discuss without about", right: 6, total: 7, status: "mastered" },
    ],
    pace: { now: 108, before: 92, calls: 6 },
    calls: PROGRESS.calls.map((call) => ({ ...call, id: "sample" })),
    reminder: PROGRESS.reminder,
    plan: PROGRESS.plan,
  },
};

export const SAMPLE_REPORT = {
  scenario: REPORT.scenario,
  minutes: REPORT.minutes,
  when: REPORT.when,
  summary: "",
  wentWell: REPORT.wentWell,
  fixes: REPORT.fixes,
  nextSteps: [],
  repeats: REPORT.repeats,
  selfCorrected: 1,
  words: [{ word: "look into", meaning: "to check or investigate something", example: "I will look into the server problem today." }],
  style: "",
  translated: [{ english: "I reached the office late yesterday.", native: "मैं कल दफ़्तर देर से पहुँचा", language: "hi-IN" }],
  speaking: { answers: 6, words: 142, words_per_minute: 108, longest_pause_seconds: 2.4, fillers_per_100_words: 3.5 },
  levelCheck: null,
  isLevelCheck: false,
};


// The sample build with the lessons finished during this visit ticked off.
export function sampleViews(done = []) {
  if (!done.length) return SAMPLE_VIEWS;
  const steps = SAMPLE_STEPS.map((step) => ({ ...step, lesson: done.includes(step.id) }));
  const next = steps.find((step) => !step.lesson) || steps[0];
  const path = { ...SAMPLE_PATH, steps };
  return {
    ...SAMPLE_VIEWS,
    today: { ...SAMPLE_VIEWS.today, path, points: 140 + LESSON_POINTS * done.length, lesson: { id: next.id, title: next.title, done: next.lesson, finished: done.length, total: steps.length } },
    progress: { ...SAMPLE_VIEWS.progress, path, points: 140 + LESSON_POINTS * done.length },
  };
}
