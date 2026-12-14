// A lesson: one topic taught in small, safe steps before the learner talks to
// Lia about it. For each pattern of the topic: see the rule, choose the right
// sentence, build a sentence from its words, fill a gap. Then say the sentences
// aloud, then use them in a call. No network and no React here.
import { EXERCISES } from "./exercises.js";
import { SYLLABUS, mistakeById, patternName, topicFor } from "./tutor.js";

export const LESSON_POINTS = 5;

// The same order every time for the same seed, so a lesson does not reshuffle
// while the learner is in it, and tomorrow's seed gives different items.
export function shuffled(items, seed = 0) {
  const list = [...items];
  let state = (Math.abs(Math.floor(seed)) * 9301 + 49297) % 233280;
  for (let i = list.length - 1; i > 0; i -= 1) {
    state = (state * 9301 + 49297) % 233280;
    const j = Math.floor((state / 233280) * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
const pick = (list, seed) => (list.length ? list[Math.abs(Math.floor(seed)) % list.length] : null);
const wordsOf = (sentence) => String(sentence).trim().split(/\s+/);

// Two answers are the same sentence if their letters and digits match: capitals,
// punctuation and extra spaces are not what is being practised.
export function sameSentence(a, b) {
  const plain = (value) => String(value || "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  return plain(a) !== "" && plain(a) === plain(b);
}

export function lessonFor(topicId, { stage = "", seed = 0 } = {}) {
  const entry = SYLLABUS.find((item) => item.id === topicId);
  if (!entry) return null;
  const topic = topicFor(entry, stage);
  const steps = [];
  const say = [];
  entry.watch.slice(0, 3).forEach((id, n) => {
    const mistake = mistakeById(id);
    if (!mistake) return;
    const bank = EXERCISES[id] || { pairs: [], fills: [] };
    const name = patternName(id);
    const pairs = bank.pairs.length ? bank.pairs : [{ wrong: mistake.wrong, right: mistake.right }];
    // The guide's own example is often about work; a school student is shown one
    // from the practice items, which are all about everyday life.
    const example = stage === "school" && bank.pairs.length ? bank.pairs[bank.pairs.length - 1] : mistake;
    steps.push({ type: "see", pattern: id, name, rule: mistake.rule, wrong: example.wrong, right: example.right });

    const chosen = pick(pairs, seed + n);
    steps.push({ type: "choose", pattern: id, name, options: shuffled([chosen.right, chosen.wrong], seed + n), answer: chosen.right });

    // A sentence to build: a different one from the choice when there is one,
    // short enough to arrange on a phone.
    const buildable = pairs.map((pair) => pair.right).filter((right) => right !== chosen.right && wordsOf(right).length >= 4 && wordsOf(right).length <= 9);
    const target = pick(buildable, seed + n) || (wordsOf(mistake.right).length <= 10 ? mistake.right : chosen.right);
    let jumbled = shuffled(wordsOf(target), seed + n + 3);
    if (jumbled.join(" ") === target) jumbled = [...jumbled.slice(1), jumbled[0]];
    steps.push({ type: "build", pattern: id, name, words: jumbled, answer: target });

    const fill = pick(bank.fills, seed + n);
    if (fill) steps.push({ type: "fill", pattern: id, name, text: fill.text, options: shuffled(fill.options, seed + n + 1), answer: fill.answer });

    say.push({ id, name, rule: mistake.rule, wrong: chosen.wrong, right: chosen.right });
  });
  return { id: topic.id, title: topic.title, aim: topic.aim, steps, say };
}

// Is this answer right? `given` is a string for choose and fill, and the list of
// words in the learner's order for build.
export function isRight(step, given) {
  if (!step) return false;
  if (step.type === "build") return sameSentence(Array.isArray(given) ? given.join(" ") : given, step.answer);
  if (step.type === "choose" || step.type === "fill") return given === step.answer;
  return true;
}
