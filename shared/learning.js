// What Lia knows about a learner's progress, worked out from their finished
// calls. Nothing here is stored separately: every finished call's report carries
// its own evidence, and the mastery map, the review schedule, the weekly note
// and the speaking measures are all recomputed from those reports. So there is
// one source of truth and nothing to migrate.
import { COMMON_MISTAKES, SYLLABUS, mistakeById, patternName, topicFor } from "./tutor.js";

const KNOWN = new Set(COMMON_MISTAKES.map((mistake) => mistake.id));
const DAY = 86400000;

// Days until a pattern comes back after each successful review. A mistake
// resets it to the first step.
export const STEPS = [1, 3, 7, 16, 35];

const dayOf = (value) => new Date(value).toISOString().slice(0, 10);
const dayNumber = (day) => Math.floor(Date.parse(`${day}T00:00:00Z`) / DAY);
const addDays = (day, count) => new Date((dayNumber(day) + count) * DAY).toISOString().slice(0, 10);
const bump = (counts, pattern) => {
  if (KNOWN.has(pattern)) counts[pattern] = (counts[pattern] || 0) + 1;
};

// Reads one call's saved conversation and counts, per pattern, how often the
// learner got it wrong and how often right. Each learner turn can carry:
//   a hint or a correction with a pattern      -> wrong
//   a correction given after a failed retry    -> not counted again
//   self_corrected (fixed it after a hint)     -> right
//   good (used a pattern correctly, unprompted)-> right
//   review { pattern, ok }                     -> right or wrong
export function evidenceFromTranscript(transcript) {
  const wrong = {};
  const right = {};
  for (const turn of Array.isArray(transcript) ? transcript : []) {
    const mark = turn?.role === "user" ? turn.correction : null;
    if (!mark || typeof mark !== "object") continue;
    if (mark.review) {
      bump(mark.review.ok === true ? right : wrong, mark.review.pattern);
      continue;
    }
    if (mark.self_corrected) bump(right, mark.self_corrected);
    if (mark.good) bump(right, mark.good);
    if (mark.pattern && (mark.corrected || mark.stage === "hint") && !mark.retry && !mark.asked) bump(wrong, mark.pattern);
  }
  return { wrong, right };
}

// Finished calls as the server returns them -> [{ day, evidence, report }], oldest first.
export function historyFrom(sessions) {
  return (Array.isArray(sessions) ? sessions : [])
    .filter((session) => session?.status === "completed" && session.report)
    .map((session) => ({
      day: dayOf(session.completed_at || session.created_at),
      // `patterns` is this call's per-pattern count; older reports do not have it.
      evidence: session.report.patterns || { wrong: {}, right: {} },
      report: session.report,
    }))
    .sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0));
}

// The mastery map: for each pattern the learner has met, the totals and where it
// sits in the review schedule.
export function mastery(history, today = dayOf(Date.now())) {
  const map = {};
  for (const { day, evidence } of history) {
    const patterns = new Set([...Object.keys(evidence?.wrong || {}), ...Object.keys(evidence?.right || {})]);
    for (const pattern of patterns) {
      if (!KNOWN.has(pattern)) continue;
      const entry = (map[pattern] ||= { pattern, name: patternName(pattern), wrong: 0, right: 0, step: -1, streak: 0, last: day, due: day });
      const wrong = evidence.wrong?.[pattern] || 0;
      const right = evidence.right?.[pattern] || 0;
      entry.wrong += wrong;
      entry.right += right;
      entry.last = day;
      if (wrong > 0) {
        // Any mistake that day sends the pattern back to the start.
        entry.step = 0;
        entry.streak = 0;
      } else if (right > 0 && entry.step >= 0) {
        entry.step = Math.min(entry.step + 1, STEPS.length - 1);
        entry.streak += 1;
      }
      // A pattern only ever used correctly is not scheduled for review.
      entry.due = entry.step >= 0 ? addDays(day, STEPS[entry.step]) : null;
    }
  }
  for (const entry of Object.values(map)) {
    const total = entry.wrong + entry.right;
    entry.accuracy = total ? Math.round((entry.right / total) * 100) : 0;
    entry.status = entry.step < 0 ? "strong" : entry.streak >= 3 ? "mastered" : entry.streak >= 1 ? "improving" : "learning";
    entry.overdue = entry.due && entry.due <= today ? dayNumber(today) - dayNumber(entry.due) : -1;
    delete entry.step;
  }
  return map;
}

// The patterns whose review day has come, most overdue first.
export function dueReviews(map, limit = 1) {
  return Object.values(map)
    .filter((entry) => entry.overdue >= 0 && entry.status !== "mastered")
    .sort((a, b) => b.overdue - a.overdue || b.wrong - a.wrong)
    .slice(0, limit);
}

// For the Progress screen: the patterns worth showing, weakest first.
export function patternList(map, limit = 6) {
  const order = { learning: 0, improving: 1, mastered: 2, strong: 3 };
  return Object.values(map)
    .sort((a, b) => order[a.status] - order[b.status] || b.wrong - a.wrong)
    .slice(0, limit);
}

// Plain-language lines comparing the last seven days with the seven before.
// Only patterns with evidence in both weeks are compared, so every line is a
// like-for-like statement.
export function weeklyNote(history, today = dayOf(Date.now())) {
  const end = dayNumber(today);
  const sum = (from, to) => {
    const totals = {};
    for (const { day, evidence } of history) {
      const n = dayNumber(day);
      if (n < from || n > to) continue;
      for (const kind of ["wrong", "right"])
        for (const [pattern, count] of Object.entries(evidence?.[kind] || {})) {
          if (!KNOWN.has(pattern)) continue;
          totals[pattern] ||= { wrong: 0, right: 0 };
          totals[pattern][kind] += count;
        }
    }
    return totals;
  };
  const now = sum(end - 6, end);
  const before = sum(end - 13, end - 7);
  const lines = [];
  for (const [pattern, week] of Object.entries(now)) {
    const total = week.wrong + week.right;
    const prior = before[pattern];
    if (!prior || total === 0) continue;
    const priorTotal = prior.wrong + prior.right;
    if (priorTotal === 0) continue;
    lines.push({
      pattern,
      text: `${patternName(pattern)}: right ${prior.right} of ${priorTotal} last week, ${week.right} of ${total} this week.`,
      change: week.right / total - prior.right / priorTotal,
    });
  }
  return lines.sort((a, b) => b.change - a.change).slice(0, 4);
}

const FILLERS = /\b(um+|uh+|er+|hmm+|you know|i mean|basically|actually|like)\b/gi;
const wordsIn = (value) => (String(value).trim().match(/[A-Za-z0-9']+/g) || []).length;

// Pace, pauses and fillers for one call. `speech` is what the phone measured for
// each spoken answer; the words come from the saved conversation, so a client
// cannot claim words that were never said. Typed answers are left out.
export function speakingMeasures(transcript, speech) {
  const timed = new Map();
  for (const item of Array.isArray(speech) ? speech.slice(0, 40) : []) {
    const ms = Number(item?.ms);
    if (typeof item?.turnId !== "string" || !Number.isFinite(ms) || ms < 500 || ms > 30000) continue;
    const pause = Number(item.longestPauseMs);
    timed.set(item.turnId, { ms, pause: Number.isFinite(pause) && pause >= 0 && pause <= ms ? pause : 0 });
  }
  let answers = 0, words = 0, ms = 0, longest = 0, fillers = 0;
  for (const turn of Array.isArray(transcript) ? transcript : []) {
    // An answer given in another language has no English pace to measure.
    if (turn?.role !== "user" || !timed.has(turn.turn_id) || turn.correction?.stage === "translated") continue;
    const measure = timed.get(turn.turn_id);
    answers += 1;
    words += wordsIn(turn.content);
    ms += measure.ms;
    longest = Math.max(longest, measure.pause);
    fillers += (String(turn.content).match(FILLERS) || []).length;
  }
  if (answers === 0 || words < 5 || ms < 3000) return null;
  return {
    answers,
    words,
    words_per_minute: Math.round(words / (ms / 60000)),
    longest_pause_seconds: Math.round(longest / 100) / 10,
    fillers_per_100_words: Math.round((fillers / words) * 1000) / 10,
  };
}

// A sentence said again after a hint is the one moment the app knows the learner
// is repeating something on purpose, so that is what gets a pronunciation score.
export function awaitingRepeat(transcript) {
  const last = [...(Array.isArray(transcript) ? transcript : [])].reverse().find((turn) => turn?.role === "user");
  return last?.correction?.stage === "hint";
}

// Pronunciation of repeated sentences in one call: score out of 10 and the
// words that were unclear. The phone passes the scores along, so each one is
// tied to a saved answer that really was a repeat, and a "weak" word must be a
// word of that answer.
export function repeatScores(transcript, speech, limit = 5) {
  const scored = new Map();
  for (const item of Array.isArray(speech) ? speech.slice(0, 40) : []) {
    const score = Number(item?.pron?.score);
    if (typeof item?.turnId !== "string" || !Number.isFinite(score) || score < 0 || score > 100) continue;
    scored.set(item.turnId, { score, weak: Array.isArray(item.pron.weak) ? item.pron.weak.slice(0, 4) : [] });
  }
  const repeats = [];
  let previous = null;
  for (const turn of Array.isArray(transcript) ? transcript : []) {
    if (turn?.role !== "user") continue;
    const wasRepeat = previous?.correction?.stage === "hint";
    previous = turn;
    if (!wasRepeat || !scored.has(turn.turn_id)) continue;
    const { score, weak } = scored.get(turn.turn_id);
    const said = new Set((String(turn.content).toLowerCase().match(/[a-z'’-]+/g) || []));
    repeats.push({
      sentence: String(turn.content).slice(0, 300),
      score: Math.round(score / 10),
      words: [...new Set(weak.filter((word) => typeof word === "string" && said.has(word)))],
    });
  }
  return repeats.slice(-limit);
}

// Pace over the learner's recent calls, oldest first, for the Progress screen.
export function paceTrend(history, limit = 8) {
  return history
    .filter((item) => item.report?.speaking?.words_per_minute)
    .slice(-limit)
    .map((item) => ({ day: item.day, words_per_minute: item.report.speaking.words_per_minute }));
}

// The latest level check, if the learner has done one.
export function lastLevelCheck(history) {
  const found = [...history].reverse().find((item) => item.report?.level_check?.level);
  return found ? { day: found.day, ...found.report.level_check } : null;
}

export const today = () => dayOf(Date.now());
export const daysBetween = (from, to) => dayNumber(to) - dayNumber(from);

// How fast Lia speaks, as a multiple of the voice's natural speed. A good tutor
// talks a little slower to a slow speaker and at normal speed to a fluent one.
// There is nothing to train: the voice service takes a speed, and this picks it
// from how fast the learner themself speaks.
export const PACE_LIMITS = { min: 0.75, max: 1.05 };
const LEVEL_PACE = { "Getting started": 0.82, "Building confidence": 0.9, "Comfortable speaking": 0.98 };
export function liaPace({ wordsPerMinute = null, level = "", setting = "auto" } = {}) {
  if (setting === "slow") return 0.8;
  if (setting === "normal") return 1;
  const base = LEVEL_PACE[level] ?? 0.9;
  if (!Number.isFinite(wordsPerMinute) || wordsPerMinute <= 0) return base;
  // 70 words a minute or slower -> 0.78; 150 or faster -> 1.02; a straight line between.
  const matched = 0.78 + ((Math.min(Math.max(wordsPerMinute, 70), 150) - 70) * 0.24) / 80;
  // Two parts the learner's own pace, one part their level, so a single rushed
  // or halting answer does not swing her speed.
  const pace = (matched * 2 + base) / 3;
  return Math.round(Math.min(Math.max(pace, PACE_LIMITS.min), PACE_LIMITS.max) * 100) / 100;
}

// True when most of the letters are in an Indian script (or Urdu's), i.e. the
// learner used their own language rather than English.
export function mostlyNativeScript(value) {
  const letters = String(value).match(/\p{L}/gu) || [];
  if (letters.length < 2) return false;
  const native = letters.filter((ch) => /[\u0600-\u06FF\u0900-\u0DFF]/.test(ch)).length;
  return native / letters.length >= 0.3;
}

// The learner's path: the topics of their level, in order, and how each one
// stands. A topic counts as practised once any of its patterns has turned up in
// a finished call, and as strong when every pattern met so far is under control.
export function learningPath(level, todayId, map = {}, stage = "") {
  return SYLLABUS.filter((item) => item.level === level).map((entry) => {
    const item = topicFor(entry, stage);
    const met = item.watch.map((id) => map[id]).filter(Boolean);
    const strong = met.length > 0 && met.every((entry) => entry.status === "strong" || entry.status === "mastered");
    return {
      id: item.id,
      title: item.title,
      today: item.id === todayId,
      state: strong ? "strong" : met.length ? "practised" : "new",
    };
  });
}

// Points, worked out from finished calls like everything else: 10 for a call,
// 2 for each time a pattern was used correctly, 5 for fixing a sentence after a
// hint, 3 for a repeated sentence that sounded clear. Showing up and getting
// things right are rewarded; mistakes never cost anything.
export const POINTS = { call: 10, right: 2, fixed: 5, clear: 3 };
export function pointsFrom(history) {
  let total = 0;
  for (const { evidence, report } of Array.isArray(history) ? history : []) {
    const right = Object.values(evidence?.right || {}).reduce((sum, count) => sum + (Number(count) || 0), 0);
    const fixed = Number(report?.self_corrected) || 0;
    const clear = (Array.isArray(report?.repeats) ? report.repeats : []).filter((item) => item?.score >= 8).length;
    total += POINTS.call + POINTS.right * Math.min(right, 20) + POINTS.fixed * Math.min(fixed, 5) + POINTS.clear * Math.min(clear, 5);
  }
  return total;
}

// The warm-up before a call: for today's topic, the sentences to see and say
// first. Each card is a pattern from the guide: its rule, the usual wrong
// sentence, and the right one to say aloud.
export function warmupCards(focusId, limit = 3) {
  const item = SYLLABUS.find((entry) => entry.id === focusId);
  return (item?.watch || [])
    .map((id) => mistakeById(id))
    .filter(Boolean)
    .slice(0, limit)
    .map((mistake) => ({ id: mistake.id, name: patternName(mistake.id), rule: mistake.rule, wrong: mistake.wrong, right: mistake.right }));
}

// Did the learner say the model sentence? Most of its words must be in what was
// heard; speech-to-text slips on a word or two should not fail a good attempt.
export function saidIt(heard, target) {
  const words = (value) => String(value || "").toLowerCase().replace(/['’]/g, "").match(/[a-z0-9]+/g) || [];
  const want = words(target);
  if (!want.length) return false;
  const got = new Set(words(heard));
  return want.filter((word) => got.has(word)).length / want.length >= 0.75;
}

// The learner's plan: the topics of their level, ordered by what they need now
// rather than by the calendar. Topics whose patterns they are getting wrong
// come first, then topics they have not met, then ones that are improving, and
// last the ones they already have. A topic practised today steps back so the
// next call of the day brings something else.
export function planFor(level, map = {}, day = dayOf(Date.now()), stage = "") {
  const rank = { needs: 0, new: 1, improving: 2, strong: 3 };
  return SYLLABUS.filter((item) => item.level === level)
    .map((entry, order) => {
      const item = topicFor(entry, stage);
      const met = item.watch.map((id) => map[id]).filter(Boolean);
      const weak = met.filter((entry) => entry.status === "learning").sort((a, b) => b.wrong - a.wrong);
      const kind = weak.length ? "needs" : !met.length ? "new" : met.some((entry) => entry.status === "improving") ? "improving" : "strong";
      const reason =
        kind === "needs" ? `You slipped on this recently: ${weak[0].name.toLowerCase()}.`
        : kind === "new" ? "New for you."
        : kind === "improving" ? "Getting better. One more round."
        : "You are strong here. A quick refresh.";
      return { id: item.id, title: item.title, kind, reason, order, doneToday: met.some((entry) => entry.last === day), weight: weak.reduce((sum, entry) => sum + entry.wrong, 0) };
    })
    .sort((a, b) => Number(a.doneToday) - Number(b.doneToday) || rank[a.kind] - rank[b.kind] || b.weight - a.weight || a.order - b.order)
    .map(({ id, title, kind, reason }) => ({ id, title, kind, reason }));
}

// Days from today until a date the learner is working towards (an interview,
// an exam, a trip); null when there is none or it has passed.
export function daysUntil(date, day = dayOf(Date.now())) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) return null;
  const left = dayNumber(date) - dayNumber(day);
  return left >= 0 && left <= 366 ? left : null;
}

// How a call is run, chosen by the learner before it starts.
export const CALL_STYLES = ["talk", "lesson", "push"];
