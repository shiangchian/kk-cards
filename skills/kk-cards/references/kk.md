# How the phonetics are made

The words come from the CMU Pronouncing Dictionary, which describes American English. `tools/make-data.mjs` in the repository turns its codes into KK symbols, the way schoolbooks in Taiwan write them.

| Rule | Example |
| --- | --- |
| `e` and `o` are single symbols | baby [ˋbebɪ], window [ˋwɪndo] |
| A last y sounds like `ɪ` | happy [ˋhæpɪ] |
| `ɝ` with stress, `ɚ` without | bird [bɝd], teacher [ˋtitʃɚ] |
| `ḷ` after a consonant | apple [ˋæpḷ], final [ˋfaɪnḷ] |
| `ṇ` after t, d, s, z when the syllable before it has stress | garden [ˋgɑrdṇ], lesson [ˋlɛsṇ] |
| `ɪ` in the endings -et, -ate, -age, -ice, -ness, -less, -est, -ed, -es | market [ˋmɑrkɪt], damage [ˋdæmɪdʒ] |
| No stress mark on a word with one syllable | scoop [skup] |

## Known limits

- Books differ. *student* may be [ˋstjudṇt] in one book and [ˋstudṇt] in another. This data follows American speech, so it has no `j` after t, d and n.
- *what* and *white* have no `h` sound here.
- Rare names may sound odd.
- Two-way words are not decided for you: *read*, *live*, *record*, *tear*, *close* and others need `kk` on the card.
- A phrase joins the sounds of its words. Real speech links them.

If the person's schoolbook says something else, follow the book: put its version in `kk` and add `"kkBook": true` to that card. Without `kkBook`, the build keeps the version from the dictionary.
