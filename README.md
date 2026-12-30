# 使用方式

1. 把壓縮檔解壓縮，得到 `mentaiko3_game` 資料夾。
2. 在這個資料夾裡開啟 Claude Code（資料夾內要直接看得到 `PROMPT.md`、`script.md`、`assets/`）。
3. 對 Claude Code 說：

> 請完整閱讀 PROMPT.md 和 script.md，依照 PROMPT.md 的指示製作遊戲。素材一律透過 assets/manifest.js 取得，完成後執行 node tools/check-assets.mjs 與驗收清單並回報結果。

## 之後要修改時

- **改劇本**：直接編輯 `script.md`，再請 Claude Code 執行 `node tools/parse-script.mjs`。
- **換音樂**：把 mp3 依曲目 id 命名後放進 `assets/bgm/`，例如 `assets/bgm/fight_theme.mp3`。曲目 id 列在 PROMPT.md 第 7.2 節。**放好後要再執行一次 `node tools/parse-script.mjs`**，遊戲才會改播 mp3（這樣沒有音樂檔時不會出現 404）。
- **換圖**：用完全相同的檔名覆蓋 `assets/` 裡的檔案即可。新增圖片時，要同時更新 `assets/manifest.json` 與 `assets/manifest.js`，再執行 `node tools/check-assets.mjs` 確認。

## 表情對照中的取捨

- 語柔綠色外套的「堅定」用「認真」那張；刑警裝的「害羞」「感動」共用一張溫柔微笑（yurou_cop_soft）。
- 玲玲只有「受傷」那張是受傷造型；被綁架期間的其他表情用一般造型。
