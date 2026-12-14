// Measures the sentence checker on the real model, exactly as the server asks it.
//
//   node evals/grammar.mjs <file with OPENROUTER_API_KEY=...>
//   MODEL=openai/gpt-oss-120b node evals/grammar.mjs <file>     another model
//   EFFORT=medium node evals/grammar.mjs <file>                  more thinking
//
// Prints sentences and results only; never prints the key.
import { readFile } from "node:fs/promises";
import { checkerMessages, safeCorrection } from "../server/coach/service.mjs";
import { MORE_RIGHT, MORE_WRONG, RIGHT as FIRST_RIGHT, WRONG as FIRST_WRONG } from "./grammar-cases.mjs";
// SET=first (the original hundred), SET=more (the wider grammar) or both (default).
const set = process.env.SET || "both";
const WRONG = set === "first" ? FIRST_WRONG : set === "more" ? MORE_WRONG : [...FIRST_WRONG, ...MORE_WRONG];
const RIGHT = set === "first" ? FIRST_RIGHT : set === "more" ? MORE_RIGHT : [...FIRST_RIGHT, ...MORE_RIGHT];

const key = (await readFile(process.argv[2], "utf8")).match(/^\s*OPENROUTER_API_KEY\s*=\s*(\S+)/m)?.[1];
if (!key) throw new Error("give the path of a file that has OPENROUTER_API_KEY=...");
const model = process.env.MODEL || "openai/gpt-oss-20b";
const effort = process.env.EFFORT || "low";
const profile = { native_language: "English", level: "Building confidence" };
const plain = (value) => String(value).toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();
let cost = 0, time = 0, slowest = 0, asked = 0;

async function check(question, sentence) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const started = Date.now();
    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: { data_collection: "deny", require_parameters: true, sort: "throughput" },
          model, messages: checkerMessages(profile, question, sentence), temperature: 0, max_tokens: 900,
          reasoning_effort: effort, response_format: { type: "json_object" },
        }),
        signal: AbortSignal.timeout(30000),
      });
      if (!response.ok) continue;
      const data = await response.json();
      const raw = JSON.parse(data.choices[0].message.content);
      const took = Date.now() - started;
      time += took; slowest = Math.max(slowest, took); asked += 1; cost += Number(data.usage?.cost) || 0;
      return raw;
    } catch {
      // try once more
    }
  }
  return null;
}

// A few at a time keeps the run short without flooding the service.
async function inBatches(items, size, work) {
  const results = [];
  for (let i = 0; i < items.length; i += size) results.push(...(await Promise.all(items.slice(i, i + size).map(work))));
  return results;
}

const wrong = await inBatches(WRONG, 5, async ([question, sentence, must, pattern]) => {
  const raw = await check(question, sentence);
  const fix = raw ? safeCorrection(raw, sentence) : null;
  return { sentence, must, pattern, failed: !raw, fix, good: !!fix && (!must || must.split("|").some((part) => plain(fix.corrected).includes(plain(part)))), labelled: fix?.pattern === pattern };
});
const right = await inBatches(RIGHT, 5, async ([question, sentence]) => {
  const raw = await check(question, sentence);
  return { sentence, failed: !raw, fix: raw ? safeCorrection(raw, sentence) : null };
});

const caught = wrong.filter((x) => x.fix).length;
const fixedWell = wrong.filter((x) => x.good).length;
const labelled = wrong.filter((x) => x.labelled).length;
const alone = right.filter((x) => !x.failed && !x.fix).length;
const failed = [...wrong, ...right].filter((x) => x.failed).length;

console.log(`model ${model}, effort ${effort}, sentences: ${set}\n`);
for (const x of wrong.filter((x) => !x.fix && !x.failed)) console.log(`MISSED     ${x.sentence}   [${x.pattern}]`);
for (const x of wrong.filter((x) => x.fix && !x.good)) console.log(`WRONG FIX  ${x.sentence}\n           -> ${x.fix.corrected}   (wanted "${x.must}")`);
for (const x of right.filter((x) => x.fix)) console.log(`FALSE FIX  ${x.sentence}\n           -> ${x.fix.corrected}`);
console.log(`\nmistakes noticed:        ${caught}/${WRONG.length}`);
console.log(`fixed correctly:         ${fixedWell}/${WRONG.length}`);
console.log(`right pattern named:     ${labelled}/${WRONG.length}`);
console.log(`correct sentences left:  ${alone}/${RIGHT.length}`);
console.log(`no answer from model:    ${failed}`);
console.log(`average ${(time / Math.max(1, asked)) | 0} ms, slowest ${slowest} ms, cost for ${asked} checks $${cost.toFixed(4)}`);
