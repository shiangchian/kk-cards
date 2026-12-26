import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DATA = join(dirname(fileURLToPath(import.meta.url)), "../data/kk"), pages = {};
const MEANING_DECIDES = new Set("bow close conduct conflict content contract contrast desert digest excuse export house import increase invalid lead live minute object perfect permit present produce progress project protest read rebel record refuse separate subject suspect tear transport use wind wound".split(" "));

function page(letter) {
  if (!pages[letter]) {
    const path = join(DATA, `${letter}.txt`);
    pages[letter] = new Map(existsSync(path) ? readFileSync(path, "utf8").trim().split("\n").map(l => { const [word, signs] = l.split("\t"); return [word, signs.split(",")]; }) : []);
  }
  return pages[letter];
}
const find = word => page(word[0]).get(word);

function built(word) {
  const last = sign => [...sign].pop();
  const plural = sign => sign + (/[szʃʒ]$/.test(sign) ? "ɪz" : /[ptkfθ]$/.test(sign) ? "s" : "z");
  const past = sign => sign + (/[td]$/.test(sign) ? "ɪd" : /[pkfθsʃ]$/.test(sign) || sign.endsWith("tʃ") ? "t" : "d");
  const ways = [
    [/(?:'s|s)$/, "", plural], [/es$/, "", plural], [/ies$/, "y", plural],
    [/ed$/, "", past], [/ed$/, "e", past], [/ied$/, "y", past], [/([bdgklmnprt])\1ed$/, "$1", past],
    [/ing$/, "", s => s + "ɪŋ"], [/ing$/, "e", s => s + "ɪŋ"], [/([bdgklmnprt])\1ing$/, "$1", s => s + "ɪŋ"],
    [/ly$/, "", s => (last(s) === "ḷ" ? s.slice(0, -1) + "l" : s) + "lɪ"]
  ];
  for (const [end, back, add] of ways) {
    if (!end.test(word)) continue;
    const base = find(word.replace(end, back));
    if (base) return [add(base[0])];
  }
  return null;
}

export function kk(text) {
  const words = text.toLowerCase().replaceAll("’", "'").split(/[\s-]+/).filter(Boolean), signs = [];
  let sure = true;
  for (const word of words) {
    const known = /^[a-z']+$/.test(word) && (find(word) || (sure = false, built(word)));
    if (!known) return { word: text, signs: [], sure: false, choose: false };
    signs.push(known);
  }
  if (!signs.length) return { word: text, signs: [], sure: false, choose: false };
  if (signs.length > 1) return { word: text, signs: [signs.map(s => s[0]).join(" ")], sure, choose: words.some(w => MEANING_DECIDES.has(w)) };
  return { word: text, signs: signs[0], sure, choose: signs[0].length > 1 && MEANING_DECIDES.has(words[0]) };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const words = process.argv.slice(2);
  if (!words.length) { console.error('Usage: node kk.mjs word "two words" ...'); process.exit(2); }
  for (const word of words) {
    const { signs, sure, choose } = kk(word);
    console.log(`${word}\t${signs.map(s => `[${s}]`).join(" ") || "not in the dictionary"}${signs.length && !sure ? "\tbuilt from its base word" : ""}${choose ? "\tthe meaning decides" : ""}`);
  }
}
