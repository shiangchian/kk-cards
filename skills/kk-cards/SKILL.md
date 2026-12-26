---
name: kk-cards
description: Turns an English article, photo text or word list into a study page for Taiwanese learners. It has flip cards, a quiz, spaced review and sound, with KK phonetics from a dictionary, Traditional Chinese meanings and example sentences. Use when someone wants vocabulary cards, KK phonetics, "幫我做單字卡", "這篇文章的單字", "KK 音標", "背單字", "英文小考", or asks to learn the words in an English text.
license: MIT
compatibility: Needs Node.js 18 or later. Without a shell, follow "No shell" at the end.
---

# KK cards

Make one HTML file that a learner in Taiwan can open on a phone and study from. The words, meanings and examples are yours. The phonetics come from the dictionary in this skill, never from memory.

`scripts/` below is inside this skill's own folder. Use its full path when you run it.

## 1. Pick the words

- Use the level the person gives. If there is none, guess it from the text and how they write, and say which level you used. Do not stop to ask.
- 10 to 20 words is right for one text. A word list from the person is kept whole.
- Pick words that are useful in other texts, not only rare ones. Skip names, numbers and words the learner surely knows.
- Phrases such as "pack up" or "at first" count when the parts do not explain the whole.

## 2. Write `cards.json`

```json
{
  "title": "夜市撈金魚",
  "source": "一篇介紹台灣夜市的短文",
  "cards": [
    {
      "word": "tear",
      "kk": "tɛr",
      "part": "動詞",
      "meaning": "撕破、破掉",
      "note": "唸 [tɪr] 時是名詞「眼淚」。",
      "forms": ["tears", "tore"],
      "sentence": "Each child tries to scoop up a goldfish before the paper tears.",
      "example": "Be careful, or the bag will tear.",
      "translation": "小心，不然袋子會破掉。"
    }
  ]
}
```

| Field | Rule |
| --- | --- |
| `word` | The form found in a dictionary: `scoop`, not `scooped`. |
| `kk` | Leave it out. It is filled in for you. Add it only when `build.mjs` asks, because a word is said in two ways. |
| `part` | 名詞、動詞、形容詞、副詞、介系詞、連接詞、片語. |
| `meaning` | The meaning **in this text**, in the words people use in Taiwan. At most 12 characters. |
| `note` | Optional. One short line that helps: a trap, an opposite, a common partner word. |
| `forms` | Optional. Irregular forms used in the sentences. |
| `sentence` | Optional. The sentence from the text, copied exactly. |
| `example` | A new sentence of at most 12 words, easier than the text, that shows the meaning. True and natural. |
| `translation` | The example in Taiwan's Traditional Chinese, the way a person would say it. |

Say things once. If a word has a second common meaning, put it in `note`, not in `meaning`.

## 3. Build

```
node scripts/build.mjs cards.json cards.html --text article.txt
```

`--text` compares every `sentence` with the article. Add `--csv cards.csv` when the person uses Anki, Quizlet or a spreadsheet.

Fix every `fix` line and run it again. Read every `note` line. A word that is not in the dictionary needs `kk` from you, and its card says that the sound was not checked.

To look up phonetics alone: `node scripts/kk.mjs patience "night market"`

The phonetics are American English in the KK style of Taiwan's schoolbooks: `ˋ` for the main stress, `ˏ` for the second one, `ḷ` and `ṇ` where a syllable has no vowel, and `ɪ` at the end of words such as *happy*. `references/kk.md` lists the rules and the known limits.

## 4. Hand it over

Give the file, the number of words and the level. Say that sound comes from the phone's own voice, and that progress stays on that device. If the text belongs to someone else, keep only the sentences on the cards, not the whole article.

Then offer one thing: more words from the same text, or an easier or harder set.

## No shell

When you cannot run commands, write the cards as a table: word, part, meaning, example, translation. Look each word up in `data/kk/<first letter>.txt` if you can read files, and copy its phonetics. If you cannot, mark every phonetic as "未核對".
