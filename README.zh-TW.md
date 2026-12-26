# KK 單字卡

[English](README.md) | **[試用做好的單字卡](https://shiangchian.github.io/kk-cards/)**

貼一篇英文文章，做成有 KK 音標的單字卡。音標查自字典，不是 AI 猜的。

![夜市主題的單字卡](docs/share.png)

貼上文章，說「做成單字卡，國中程度」，就會得到一個手機能用的網頁：

- 單字卡：KK 音標、在這篇文章裡的意思、簡單的例句、發音
- 小考：選意思、填空、聽發音選字
- 複習：記得的字隔 1、2、4、8、16 天再出現
- 可以列印，也能匯出到 Anki、Quizlet

## 安裝

電腦要先有 [Node.js](https://nodejs.org) 18 以上的版本。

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

**其他讀得懂 skill 的 AI：**把 `skills/kk-cards` 資料夾複製到它的 skills 資料夾。

## 音標怎麼來的

資料來自 [CMU 發音字典](https://github.com/cmusphinx/cmudict)的十一萬八千個美式英文單字，再換成台灣課本的寫法：happy [ˋhæpɪ]、apple [ˋæpḷ]、garden [ˋgɑrdṇ]、market [ˋmɑrkɪt]。

- 字典裡沒有的字，卡片上會寫「音標未經字典核對」。
- read、tear、record 這種有兩種唸法的字，AI 必須依照意思選。
- 各家課本會有小差異，[規則和限制](skills/kk-cards/references/kk.md)都寫出來了。

不用 AI 也能查：

```
node skills/kk-cards/scripts/kk.mjs vegetable patience "night market"
```

## 做卡片前會檢查什麼

例句裡一定要有那個字、引用的句子真的在文章裡、小考不會有兩個正確答案、沒有簡體字，都通過才會做出網頁。中文意思和翻譯是 AI 寫的，請自己看過一次。

這個插件只在你的電腦上執行，不會把資料傳出去。詳見 [PRIVACY.md](PRIVACY.md)。

MIT 授權。發音資料有[自己的授權條款](skills/kk-cards/data/CMUDICT-LICENSE.txt)。
