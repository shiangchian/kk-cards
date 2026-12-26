import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { kk } from "../skills/kk-cards/scripts/kk.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), ".."), temp = mkdtempSync(join(tmpdir(), "kk-cards-test-"));
let failed = 0, count = 0;
const expect = (ok, title, more = "") => { count++; if (!ok) { failed++; console.log(`FAIL  ${title}\n${more}`); } };

const SIGNS = `happy ˋhæpɪ|apple ˋæpḷ|coffee ˋkɑfɪ|movie ˋmuvɪ|city ˋsɪtɪ|baby ˋbebɪ|table ˋtebḷ|final ˋfaɪnḷ|garden ˋgɑrdṇ|button ˋbʌtṇ|student ˋstudṇt|important ɪmˋpɔrtṇt|lesson ˋlɛsṇ|person ˋpɝsṇ|mountain ˋmaʊntṇ|sentence ˋsɛntəns|market ˋmɑrkɪt|damage ˋdæmɪdʒ|happiness ˋhæpɪnɪs|careless ˋkɛrlɪs|office ˋɔfɪs|private ˋpraɪvɪt|review rɪˋvju|decide dɪˋsaɪd|enjoy ɪnˋdʒɔɪ|example ɪgˋzæmpḷ|fire faɪr|hour aʊr|power ˋpaʊɚ|flower ˋflaʊɚ|carry ˋkærɪ|parent ˋpɛrənt|character ˋkærɪktɚ|teacher ˋtitʃɚ|bird bɝd|computer kəmˋpjutɚ|beautiful ˋbjutəfḷ|president ˋprɛzədənt|biggest ˋbɪgɪst|boxes ˋbɑksɪz|wanted ˋwɑntɪd|quiet ˋkwaɪət|understand ˏʌndɚˋstænd|camera ˋkæmərə|dangerous ˋdendʒərəs|hurry ˋhɝɪ|general ˋdʒɛnərəl|april ˋeprəl|equal ˋikwəl|monday ˋmʌnde|rainbow ˋrenˏbo|window ˋwɪndo|scoop skup|thirty ˋθɝtɪ|night market naɪt ˋmɑrkɪt|scooping ˋskupɪŋ|stopped stɑpt|wishes ˋwɪʃɪz`;
for (const line of SIGNS.split("|")) { const cut = line.match(/^([a-z ]+?) (?=[^a-z ]|[a-z]+$|[a-z]*[ɑ-ʒæðŋəɚɛɝɪʊʌ])/)[1], want = line.slice(cut.length + 1), got = kk(cut).signs[0]; expect(got === want, `${cut} is [${want}]`, `      got [${got}]`); }
expect(kk("read").choose && kk("tear").choose && !kk("apple").choose, "words said in two ways ask for a choice");
expect(!kk("blorptastic").signs.length, "an unknown word has no made-up sound");

const card = (word, more = {}) => ({ word, part: "名詞", meaning: `意思${word}`, example: `This is a ${word}.`, translation: "這是一個例子。", ...more });
const good = [card("stall"), card("squid"), card("vendor"), card("corner")];
function build(cards, article) {
  const from = join(temp, "cards.json"), to = join(temp, "cards.html"), args = [join(root, "skills/kk-cards/scripts/build.mjs"), from, to, "--csv", join(temp, "cards.csv")];
  writeFileSync(from, JSON.stringify({ title: "測試 </script> & <b>", cards }));
  if (article) { writeFileSync(join(temp, "text.txt"), article); args.push("--text", join(temp, "text.txt")); }
  try { return { code: 0, text: execFileSync(process.execPath, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }), page: readFileSync(to, "utf8") }; } catch (e) { return { code: e.status, text: e.stdout + e.stderr }; }
}
const fine = build(good);
expect(fine.code === 0 && fine.page.includes("[") && !fine.page.includes("__DATA__") && fine.page.split("</script>").length === 3, "a good set becomes one safe page", fine.text);
expect(readFileSync(join(temp, "cards.csv"), "utf8").split("\r\n").length === 6, "the CSV has one line for each card");
for (const [title, cards, words, article] of [
  ["too few cards", good.slice(0, 3), "at least 4"],
  ["the same word twice", [...good, card("Stall")], "on two cards"],
  ["Simplified characters", [...good, card("river", { meaning: "河边" })], "Simplified characters: 边"],
  ["an example without the word", [...good, card("river", { example: "It is long." })], "does not use the word"],
  ["a sentence that is not in the article", [...good, card("river", { sentence: "The river is old." })], "not in the article", "The river is wide."],
  ["a word said in two ways", [...good, card("tear")], "the meaning decides"],
  ["an unknown word without phonetics", [...good, card("blorptastic")], "not in the dictionary"],
  ["the same meaning twice", [...good, card("booth", { meaning: "意思stall" })], "two right answers"],
  ["an English meaning", [...good, card("river", { meaning: "water" })], "must be in Chinese"]
]) { const r = build(cards, article); expect(r.code === 1 && r.text.includes(words), `build.mjs finds ${title}`, r.text); }
for (const [title, more, words] of [["a choice of sound", card("tear", { kk: "[tɛr]" }), '"kk":"tɛr"'], ["a schoolbook sound", card("student", { kk: "ˋstjudṇt", kkBook: true }), '"kk":"ˋstjudṇt"'], ["the dictionary over a guess", card("apple", { kk: "ˋæpəl" }), '"kk":"ˋæpḷ"'], ["an irregular form", card("run", { forms: ["ran"], example: "She ran home." }), '"at":[4,3]']]) { const r = build([...good, more]); expect(r.code === 0 && r.page.includes(words), `build.mjs keeps ${title}`, r.text); }

rmSync(temp, { recursive: true, force: true });
console.log(failed ? `\n${failed} of ${count} failed.` : `All ${count} checks passed.`);
process.exit(failed ? 1 : 0);
