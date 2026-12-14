// Writes shared/exercises.js: practice items for every pattern in the guide.
// A model drafts them; every item is then screened by the app's own sentence
// checker, and only items it agrees with are kept:
//   a "wrong" sentence must be flagged, its "right" sentence must not be;
//   a gap filled with the answer must not be flagged, each other option must be.
// Screening is not proof. Read the output before learners see it.
//
//   node evals/make-exercises.mjs <file with OPENROUTER_API_KEY=...>          only patterns that have no items yet
//   node evals/make-exercises.mjs <file with OPENROUTER_API_KEY=...> --all    every pattern again
//   node evals/make-exercises.mjs <file with OPENROUTER_API_KEY=...> --thin   add to patterns with fewer than 3 pairs or 2 gap items; nothing already there is changed
//
// Prints progress only; never prints the key.
import { readFile, writeFile } from "node:fs/promises";
import { checkerMessages, safeCorrection } from "../server/coach/service.mjs";
import { COMMON_MISTAKES, patternName } from "../shared/tutor.js";

const key = (await readFile(process.argv[2], "utf8")).match(/^\s*OPENROUTER_API_KEY\s*=\s*(\S+)/m)?.[1];
if (!key) throw new Error("give the path of a file that has OPENROUTER_API_KEY=...");
const profile = { native_language: "English", level: "Building confidence" };
let cost = 0;

async function ask(model, messages, temperature, maxTokens) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ provider: { data_collection: "deny", require_parameters: true, sort: "throughput" }, model, messages, temperature, max_tokens: maxTokens, reasoning_effort: "low", response_format: { type: "json_object" } }),
        signal: AbortSignal.timeout(45000),
      });
      if (!response.ok) continue;
      const data = await response.json();
      cost += Number(data.usage?.cost) || 0;
      return JSON.parse(data.choices[0].message.content);
    } catch {
      // try again
    }
  }
  return null;
}
const flagged = async (sentence) => {
  const raw = await ask("openai/gpt-oss-20b", checkerMessages(profile, "", sentence), 0, 900);
  return raw ? !!safeCorrection(raw, sentence) : null;
};
const clean = (value) => String(value || "").replace(/\s+/g, " ").trim();
const words = (value) => clean(value).split(" ").length;
const ADULT = /\b(work|working|works|worked|job|office|company|manager|colleague|interview|career|salary|boss|customer|client)\b/i;
const usable = (sentence) => sentence && words(sentence) >= 4 && words(sentence) <= 12 && sentence.length <= 90 && !ADULT.test(sentence) && /^[A-Za-z0-9 ,.'’?!-]+$/.test(sentence);

async function draft(mistake, have) {
  return ask("openai/gpt-oss-120b", [
    { role: "system", content: `You write short practice items for English learners in India, aged 12 to adult. Every sentence is about everyday life that a school student and an adult both know: home, family, friends, school or college, food, shopping, travel, weekends, hobbies. Never mention jobs, offices, managers, salaries or interviews. No real people or brands. Simple words, 5 to 10 words a sentence, British or neutral spelling, a full stop or question mark at the end.
Return JSON {"pairs":[{"wrong":"...","right":"..."}],"fills":[{"text":"...","answer":"...","options":["...","...","..."]}]}.
pairs: 7 items. "wrong" contains exactly the mistake described and no other mistake; "right" is the same sentence corrected, changing as few words as possible.
fills: 5 items. "text" is a correct sentence with exactly one gap written as ___ ; "answer" is the only option that makes it correct; "options" has exactly three entries, the answer and two others that would each make this same kind of mistake. Options are one to three words each.
Do not reuse the model sentences${have.pairs.length || have.fills.length ? " or any sentence in already_written" : ""}.` },
    { role: "user", content: JSON.stringify({ grammar_point: patternName(mistake.id), rule: mistake.rule, model_wrong: mistake.wrong, model_right: mistake.right, ...(have.pairs.length || have.fills.length ? { already_written: [...have.pairs.map((p) => p.right), ...have.fills.map((f) => f.text)] } : {}) }) },
  ], 0.6, 2500);
}

async function build(mistake, have = { pairs: [], fills: [] }) {
  const raw = await draft(mistake, have);
  const pairs = [...have.pairs];
  const fills = [...have.fills];
  for (const item of Array.isArray(raw?.pairs) ? raw.pairs : []) {
    const wrong = clean(item?.wrong), right = clean(item?.right);
    // Punctuation alone is not a grammar mistake, and a doubled word is a typing slip, not the pattern.
    const letters = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (!usable(wrong) || !usable(right) || letters(wrong) === letters(right) || /\b(\w+) \1\b/i.test(wrong) || pairs.some((p) => p.right === right)) continue;
    const [bad, good] = await Promise.all([flagged(wrong), flagged(right)]);
    if (pairs.length >= 4) break;
    if (bad === true && good === false) pairs.push({ wrong, right });
  }
  for (const item of Array.isArray(raw?.fills) ? raw.fills : []) {
    const text = clean(item?.text), answer = clean(item?.answer);
    const options = [...new Set((Array.isArray(item?.options) ? item.options : []).map(clean).filter(Boolean))];
    if (fills.length >= 3) break;
    if (fills.some((f) => f.text === text) || (text.match(/___/g) || []).length !== 1 || options.length !== 3 || !options.includes(answer) || options.some((o) => words(o) > 3)) continue;
    const filled = (option) => text.replace("___", option);
    if (!usable(filled(answer))) continue;
    const verdicts = await Promise.all(options.map((option) => flagged(filled(option))));
    if (options.every((option, i) => (option === answer ? verdicts[i] === false : verdicts[i] === true))) fills.push({ text, answer, options });
  }
  return { id: mistake.id, pairs, fills, drafted: { pairs: raw?.pairs?.length || 0, fills: raw?.fills?.length || 0 } };
}

// Items already written (and perhaps corrected by hand) are kept unless --all is given.
let existing = {};
try { existing = (await import("../shared/exercises.js")).EXERCISES; } catch { existing = {}; }
const redo = process.argv.includes("--all");
const thin = process.argv.includes("--thin");
const isThin = (bank) => bank.pairs.length < 3 || bank.fills.length < 2;
const todo = COMMON_MISTAKES.filter((mistake) => redo || !existing[mistake.id] || (thin && isThin(existing[mistake.id])));
console.log(`${todo.length} patterns to write, ${COMMON_MISTAKES.length - todo.length} kept as they are\n`);
const results = COMMON_MISTAKES.filter((mistake) => !todo.includes(mistake)).map((mistake) => ({ id: mistake.id, pairs: existing[mistake.id].pairs, fills: existing[mistake.id].fills, kept: true }));
for (let i = 0; i < todo.length; i += 4) {
  const batch = await Promise.all(todo.slice(i, i + 4).map((mistake) => build(mistake, !redo && existing[mistake.id] ? existing[mistake.id] : undefined)));
  for (const made of batch) {
    results.push(made);
    console.log(`${made.id.padEnd(24)} pairs ${made.pairs.length}/${made.drafted.pairs}   fills ${made.fills.length}/${made.drafted.fills}`);
  }
}
results.sort((a, b) => COMMON_MISTAKES.findIndex((m) => m.id === a.id) - COMMON_MISTAKES.findIndex((m) => m.id === b.id));
const body = results.map((r) => `  ${JSON.stringify(r.id)}: {\n    pairs: ${JSON.stringify(r.pairs)},\n    fills: ${JSON.stringify(r.fills)},\n  },`).join("\n");
await writeFile(new URL("../shared/exercises.js", import.meta.url), `// Practice items for each pattern in the guide, used by the lessons.
// GENERATED by evals/make-exercises.mjs: drafted by a model, then every item
// screened by the app's own sentence checker (wrong sentences must be flagged,
// right ones must not; in a gap, only the answer may pass). Screening is not a
// substitute for a person reading them. To change an item, edit it here.
export const EXERCISES = {
${body}
};
`);
const pairs = results.reduce((sum, r) => sum + r.pairs.length, 0), fills = results.reduce((sum, r) => sum + r.fills.length, 0);
console.log(`\nkept ${pairs} sentence pairs and ${fills} gap items for ${results.length} patterns; thin: ${results.filter((r) => r.pairs.length < 2).map((r) => r.id).join(", ") || "none"}; no gap items: ${results.filter((r) => !r.fills.length).map((r) => r.id).join(", ") || "none"}`);
console.log(`cost $${cost.toFixed(3)}`);
