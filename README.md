# KK Cards

[中文說明](README.zh-TW.md) | **[Try a finished set](https://shiangchian.github.io/kk-cards/)**

Turn an English article into study cards for learners in Taiwan, with KK phonetics that come from a dictionary and not from a guess.

![A set of cards about a night market](docs/share.png)

Paste a text and say "make word cards, junior high level". You get one page for your phone:

- Flip cards with KK phonetics, the meaning in this text, an easy example and sound
- A quiz: choose the meaning, fill the gap, or listen and choose
- Review after 1, 2, 4, 8 and 16 days for the words you remember
- A list to print, and a CSV for Anki or Quizlet

## Install

You need [Node.js](https://nodejs.org) 18 or later.

**Claude Code**

```
claude plugin marketplace add shiangchian/kk-cards
claude plugin install kk-cards@kk-cards
```

**ChatGPT Codex**

```
codex plugin marketplace add shiangchian/kk-cards
codex plugin add kk-cards@kk-cards
```

**Gemini CLI**

```
gemini extensions install https://github.com/shiangchian/kk-cards
```

**Any other assistant that reads skills:** copy the folder `skills/kk-cards` into its skills folder.

## The phonetics

KK phonetics are what schools in Taiwan teach. The data covers 118,000 words of American English from the [CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict), written the way schoolbooks in Taiwan write them: happy [ˋhæpɪ], apple [ˋæpḷ], garden [ˋgɑrdṇ], market [ˋmɑrkɪt].

- A word that is missing gets a note on its card, "音標未經字典核對".
- For words such as *read*, *tear* and *record*, the assistant has to choose the sound that fits the meaning.
- Books differ in small things. The [rules and limits](skills/kk-cards/references/kk.md) are written down.

Look up words without an assistant:

```
node skills/kk-cards/scripts/kk.mjs vegetable patience "night market"
```

## What the builder checks

`build.mjs` makes no page until each example contains its word, each quoted sentence is really in the article, no two words share one answer, and there are no Simplified characters. The meanings and translations are written by your assistant, so read them once.

## Files

| Path | What it is |
| --- | --- |
| `skills/kk-cards/SKILL.md` | The steps the assistant follows |
| `skills/kk-cards/data/kk` | Phonetics, one file for each letter |
| `skills/kk-cards/scripts` | The tools. No packages to install. |
| `tools/make-data.mjs` | Turns the CMU dictionary into KK |
| `docs` | The website and the sample set |

The plugin runs on your computer and sends nothing anywhere. See [PRIVACY.md](PRIVACY.md).

MIT license. The pronunciation data keeps [its own license](skills/kk-cards/data/CMUDICT-LICENSE.txt).
