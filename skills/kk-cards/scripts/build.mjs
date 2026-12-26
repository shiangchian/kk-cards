import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { kk } from "./kk.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const { values, positionals } = parseArgs({ allowPositionals: true, options: { text: { type: "string" }, csv: { type: "string" } } });
const [from, to] = positionals;
if (!from || !to) { console.error("Usage: node build.mjs <cards.json> <cards.html> [--text <article.txt>] [--csv <cards.csv>]"); process.exit(2); }

const problems = [], notes = [];
let set;
try { set = JSON.parse(readFileSync(resolve(from), "utf8")); } catch (e) { console.error(`fix   ${from} cannot be read as JSON: ${e.message}`); process.exit(1); }
const simplified = new Set(readFileSync(join(here, "../data/simplified.txt"), "utf8").trim());
const flat = s => s.toLowerCase().replaceAll("’", "'").replace(/\s+/g, " ").trim();
const article = values.text && flat(readFileSync(resolve(values.text), "utf8"));
const chinese = s => /[\u4e00-\u9fff]/.test(s), cards = [], seen = new Set();
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

if (typeof set.title !== "string" || !set.title.trim()) problems.push('"title" is missing.');
if (!Array.isArray(set.cards) || set.cards.length < 4) problems.push('"cards" needs at least 4 words, or the quiz has too few answers.');
for (const [i, card] of (Array.isArray(set.cards) ? set.cards : []).entries()) {
  const word = typeof card.word === "string" ? card.word.trim() : "", name = word || `card ${i + 1}`, wrong = text => problems.push(`${name}: ${text}`);
  if (!/^[A-Za-z][A-Za-z' -]*$/.test(word)) { wrong('"word" must be an English word or phrase.'); continue; }
  if (seen.has(flat(word))) { wrong("this word is on two cards."); continue; }
  seen.add(flat(word));
  for (const field of ["part", "meaning", "example", "translation"]) if (typeof card[field] !== "string" || !card[field].trim()) wrong(`"${field}" is missing.`);
  if (problems.some(p => p.startsWith(`${name}:`))) continue;
  for (const field of ["part", "meaning", "translation"]) if (!chinese(card[field])) wrong(`"${field}" must be in Chinese.`);
  for (const field of ["part", "meaning", "note", "translation"]) { const bad = [...(card[field] || "")].filter(c => simplified.has(c)); if (bad.length) wrong(`"${field}" has Simplified characters: ${[...new Set(bad)].join("")}`); }

  const base = escape(flat(word)), stem = base.replace(/(?:e|y)$/, "");
  const forms = [word, ...(card.forms || [])].map(f => escape(flat(f)));
  const shape = new RegExp(`\\b(?:${forms.join("|")}|${base}(?:s|es|d|ed|ing|er|est|ly|'s)?|${stem}(?:ed|ing|ies|ied|ier|iest|ily)|${stem}${stem.slice(-1)}(?:ed|ing|er|est))\\b`, "i");
  const holds = text => shape.exec(text.replaceAll("’", "'"));
  if (!holds(card.example)) wrong(`the example does not use the word: "${card.example}". If it uses another form, add it to "forms".`);
  if (card.sentence) {
    if (!holds(card.sentence)) wrong('"sentence" does not use the word.');
    if (article && !article.includes(flat(card.sentence))) wrong(`"sentence" is not in the article. Copy it exactly, or leave it out.`);
    if (card.sentence.trim() === card.example.trim()) wrong('"example" repeats the sentence of the article. Write a new, easier one.');
  }
  if (card.example.split(/\s+/).length > 16) notes.push(`${name}: the example is long. Shorter ones are easier to remember.`);

  const found = kk(word), given = (card.kk || "").replace(/[[\]/\s]/g, "").replaceAll("ˈ", "ˋ").replaceAll("ˌ", "ˏ");
  let sign = found.signs[0], checked = found.sure;
  if (card.kkBook && given) { sign = given; checked = true; }
  else if (found.choose && !found.signs.includes(given)) { if (found.signs.length > 1) { wrong(`it is said in two ways, and the meaning decides. Put the right one in "kk": ${found.signs.join(" or ")}`); continue; } }
  else if (found.signs.includes(given)) sign = given;
  else if (!sign && given) { sign = given; checked = false; notes.push(`${name}: not in the dictionary, so the card says that its sound was not checked.`); }
  else if (!sign) { wrong('it is not in the dictionary. Add "kk" yourself. The card will say that it was not checked.'); continue; }
  else if (given && given !== sign.replace(/\s/g, "")) notes.push(`${name}: used [${sign}] from the dictionary, not [${card.kk}].`);
  if (sign && !card.kkBook && !found.sure && found.signs.length) notes.push(`${name}: [${sign}] was built from its base word. Look at it once.`);

  const hit = holds(card.example);
  cards.push({ word, kk: sign, checked, part: card.part.trim(), meaning: card.meaning.trim(), note: (card.note || "").trim(), example: card.example.trim(), at: hit ? [hit.index, hit[0].length] : [0, 0], translation: card.translation.trim(), sentence: (card.sentence || "").trim() });
}
const meanings = new Map();
for (const c of cards) { if (meanings.has(c.meaning)) problems.push(`${c.word}: same meaning text as "${meanings.get(c.meaning)}", so the quiz would have two right answers.`); meanings.set(c.meaning, c.word); }

for (const text of notes) console.log(`note  ${text}`);
if (problems.length) { for (const text of problems) console.log(`fix   ${text}`); console.log(`\n${problems.length} to fix. Nothing was made.`); process.exit(1); }

const id = [...set.title + cards.map(c => c.word).join()].reduce((h, c) => (Math.imul(h, 31) + c.codePointAt(0)) >>> 0, 7).toString(36);
const data = { id, title: set.title.trim(), source: (set.source || "").trim(), cards };
const page = readFileSync(join(here, "../assets/cards.html"), "utf8")
  .replace(/__TITLE__/g, () => data.title.replace(/&/g, "&amp;").replace(/</g, "&lt;"))
  .replace("__DATA__", () => JSON.stringify(data).replace(/</g, "\\u003c"));
writeFileSync(resolve(to), page);
console.log(`Made ${resolve(to)} with ${cards.length} cards.`);
if (values.csv) {
  const cell = s => /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  writeFileSync(resolve(values.csv), "\ufeff" + [["word", "kk", "part", "meaning", "example", "translation"], ...cards.map(c => [c.word, `[${c.kk}]`, c.part, c.meaning, c.example, c.translation])].map(r => r.map(cell).join(",")).join("\r\n") + "\r\n");
  console.log(`Made ${resolve(values.csv)} for Anki, Quizlet or a spreadsheet.`);
}
