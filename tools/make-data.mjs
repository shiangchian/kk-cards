import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const VOWELS = { AA: "ɑ", AE: "æ", AO: "ɔ", AW: "aʊ", AY: "aɪ", EH: "ɛ", EY: "e", IH: "ɪ", IY: "i", OW: "o", OY: "ɔɪ", UH: "ʊ", UW: "u" };
const REST = { B: "b", CH: "tʃ", D: "d", DH: "ð", F: "f", G: "g", HH: "h", JH: "dʒ", K: "k", L: "l", M: "m", N: "n", NG: "ŋ", P: "p", R: "r", S: "s", SH: "ʃ", T: "t", TH: "θ", V: "v", W: "w", Y: "j", Z: "z", ZH: "ʒ" };
const STARTS = new Set(["", ..."B CH D DH F G HH JH K L M N P R S SH T TH V W Y Z ZH".split(" "), "P R", "T R", "K R", "B R", "D R", "G R", "F R", "TH R", "SH R", "P L", "K L", "B L", "G L", "F L", "S L", "S P", "S T", "S K", "S M", "S N", "S W", "T W", "K W", "D W", "P Y", "B Y", "K Y", "F Y", "HH Y", "M Y", "V Y", "S P R", "S T R", "S K R", "S P L", "S K W"]);

const FIXED = {
  president: "ˋprɛzədənt", thirty: "ˋθɝtɪ", hospital: "ˋhɑspɪtḷ", houses: "ˋhaʊzɪz", japanese: "ˏdʒæpəˋniz", chinese: "ˋtʃaɪˋniz", wh_: "",
  chicken: "ˋtʃɪkɪn", kitchen: "ˋkɪtʃɪn", women: "ˋwɪmɪn", a: "ə", the: "ðə", an: "ən", english: "ˋɪŋglɪʃ", taiwan: "ˋtaɪˋwɑn", taiwanese: "ˏtaɪwəˋniz",
  favorite: "ˋfevərɪt", interesting: "ˋɪntərɪstɪŋ", interested: "ˋɪntərɪstɪd", every: "ˋɛvrɪ", everyone: "ˋɛvrɪˏwʌn", everything: "ˋɛvrɪˏθɪŋ", evening: "ˋivnɪŋ", chocolate: "ˋtʃɔkəlɪt",
  seafood: "ˋsiˏfud", internet: "ˋɪntɚˏnɛt", our: "aʊr", ours: "aʊrz", with: "wɪð", human: "ˋhjumən", wanted: "ˋwɑntɪd", twenty: "ˋtwɛntɪ", again: "əˋgɛn", against: "əˋgɛnst", often: "ˋɔfən", temperature: "ˋtɛmprətʃɚ", vegetable: "ˋvɛdʒtəbḷ", comfortable: "ˋkʌmfɚtəbḷ", restaurant: "ˋrɛstərənt", different: "ˋdɪfərənt", family: "ˋfæməlɪ", library: "ˋlaɪˏbrɛrɪ", february: "ˋfɛbruˏɛrɪ", wednesday: "ˋwɛnzde", yesterday: "ˋjɛstɚde", sentence: "ˋsɛntəns", breakfast: "ˋbrɛkfəst", police: "pəˋlis", orange: "ˋɔrɪndʒ", biscuit: "ˋbɪskɪt", minute: "ˋmɪnɪt", women_s: ""
};
delete FIXED.women_s;
delete FIXED.wh_;

function syllables(phones) {
  const list = [];
  let waiting = [];
  for (const phone of phones) {
    const name = phone.replace(/\d/, "");
    if (name === phone) { waiting.push(phone); continue; }
    if (list.length) {
      let cut = 0;
      while (!STARTS.has(waiting.slice(cut).join(" "))) cut++;
      list[list.length - 1].end = waiting.slice(0, cut);
      waiting = waiting.slice(cut);
    }
    list.push({ start: waiting, vowel: name, stress: phone.slice(-1), end: [] });
    waiting = [];
  }
  if (!list.length) return null;
  list[list.length - 1].end = waiting;
  return list;
}

export function toKK(word, phones) {
  const list = syllables(phones);
  if (!list) return null;
  const main = list.findIndex(s => s.stress === "1");
  const before = i => i > 0 ? list[i - 1] : null;
  if (main > 0 && list[main - 1].stress === "2") list[main - 1].stress = "0";
  if (/days?$/.test(word) && list.length > 1 && list[list.length - 1].vowel === "EY") list[list.length - 1].stress = "0";
  const last = list[list.length - 1], first = list[0];
  if (list.length > 1 && last.vowel === "IY" && last.stress === "2" && /(y|ies|ied)$/.test(word)) last.stress = "0";
  if (/rrow/.test(word)) for (const s of list) if (s.vowel === "OW" && s.stress === "2") s.stress = "0";
  list.forEach((s, i) => { if (i && i < list.length - 1 && (s.vowel === "IH" || s.vowel === "IY") && s.stress === "2" && list[i - 1].stress === "1") s.stress = "0"; });

  if (last.vowel === "ER" && last.stress === "0" && list.length > 1 && !last.start.length && ((/ire[sd]?$/.test(word) && before(list.length - 1).vowel === "AY") || (/(^|[^aeiou])ours?$/.test(word) && before(list.length - 1).vowel === "AW"))) {
    list.pop();
    list[list.length - 1].end = ["R", ...last.end];
  }
  if (main > 0 && first.stress === "0") {
    if (/^(re|de|be|pre|e)[^aeiou]/.test(word) && !first.end.length && ["AH", "IY", "IH", "EH"].includes(first.vowel) && !/^er/.test(word)) first.sign = "ɪ";
    if (/^e[nmx]/.test(word) && ["EH", "IH", "AH"].includes(first.vowel)) first.sign = "ɪ";
  }

  return list.map((s, i) => {
    const final = i === list.length - 1, tail = s.end.join(" "), sound = [...s.start].pop(), ahead = before(i);
    let vowel = s.sign || VOWELS[s.vowel];
    if (s.vowel === "ER") vowel = s.stress === "0" ? !final && !s.end.length && !list[i + 1].start.length ? "ər" : "ɚ" : "ɝ";
    if (s.vowel === "AH" && !s.sign) vowel = s.stress === "0" ? "ə" : "ʌ";
    if (s.vowel === "IY" && s.stress === "0") vowel = "ɪ";
    if (s.vowel === "EH" && s.stress !== "0" && /arr|arity|arathon|^(char[aio]|para|paris|carib|carol|caram|clari|guar|comparison|apparel|transpar)/.test(word) && !/^transpar|^parent/.test(word) && (tail.startsWith("R") || list[i + 1]?.start[0] === "R")) vowel = "æ";
    let end = s.end.map(p => REST[p]).join("");
    if (s.vowel === "AH" && s.stress === "0" && !s.sign) {
      if (final && sound && ((/^T/.test(tail) && /(et|ate|ite)s?$/.test(word)) || (tail === "S" && /(ness|less|ace|ice)$/.test(word)) || (tail === "D" && /ed$/.test(word)) || (tail === "S T" && /est$/.test(word)) || (tail === "Z" && /es$/.test(word)))) vowel = "ɪ";
      if (tail.startsWith("JH")) vowel = "ɪ";
      if (/^L( |$)/.test(tail) && sound && !["R", "W", "Y"].includes(sound)) { vowel = "ḷ"; end = end.slice(1); }
      const open = ahead && ahead.stress !== "0" && s.start.length === 1 && (!ahead.end.length || ahead.end.join() === "R" || (/tains?$/.test(word) && ahead.end.join() === "N"));
      if (/^N( |$)/.test(tail) && ["T", "D", "S", "Z"].includes(sound) && open) { vowel = "ṇ"; end = end.slice(1); }
    }
    const mark = list.length === 1 ? "" : s.stress === "1" ? "ˋ" : s.stress === "2" ? "ˏ" : "";
    return mark + s.start.map(p => REST[p]).join("") + vowel + end;
  }).join("");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const source = process.argv[2];
  if (!source) { console.error("Usage: node tools/make-data.mjs <cmudict.dict>"); process.exit(2); }
  const out = join(dirname(fileURLToPath(import.meta.url)), "../skills/kk-cards/data/kk"), words = new Map();
  for (const line of readFileSync(source, "utf8").split("\n")) {
    const [name, ...phones] = line.split("#")[0].trim().split(/\s+/), word = name.replace(/\(\d+\)$/, "");
    if (!/^[a-z]+(['-][a-z]+)*$/.test(word) || !phones.length) continue;
    const sign = toKK(word, phones);
    if (sign && words.get(word)?.length && (sign.match(/ˋ/g) || []).length > 1) continue;
    if (!sign || /'s?$/.test(word)) continue;
    if (!words.has(word)) words.set(word, FIXED[word] ? [FIXED[word]] : []);
    const list = words.get(word);
    if (!FIXED[word] && !list.includes(sign) && list.length < 2) list.push(sign);
  }
  for (const [word, list] of words) if (/days?$/.test(word)) list.sort((a, b) => /ez?$/.test(b) - /ez?$/.test(a));
  for (const [word, sign] of Object.entries(FIXED)) if (!words.has(word)) words.set(word, [sign]);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const groups = {};
  for (const word of [...words.keys()].sort()) (groups[word[0]] ||= []).push(`${word}\t${words.get(word).join(",")}`);
  for (const [letter, lines] of Object.entries(groups)) writeFileSync(join(out, `${letter}.txt`), lines.join("\n") + "\n");
  console.log(`${words.size} words`);
}
