# Japanese Learning Sources（日語學習資料來源）

以下連結指向原始 GitHub 專案或官方提供方。本倉庫是學習索引與原創筆記，不是對原始專案的複製。

| Resource（資源） | Original Source（原始來源） | Purpose（用途） | Notes（備註） |
|---|---|---|---|
| Japanese Grammar Notes（日語語法筆記） | https://github.com/Ralphbupt/japanese-grammar | N5–N2 grammar notes, furigana, examples（N5–N2 語法、振假名與例句） | 使用前核對目前課程範圍與功能 |
| Japanese Learning Web（日語學習網站） | https://github.com/TUGOhost/japanese_learning_web | Textbook-oriented learning resource（教材導向的學習資源） | 先確認教材版本與課次對應 |
| Awesome Japanese（日語學習資源大全） | https://github.com/yudataguy/awesome-japanese | Grammar, vocabulary, listening, reading, and tools（語法、詞彙、聽力、閱讀與工具索引） | 資源目錄，不是單一完整課程 |
| JLPT N5/N4 Vocabulary（OpenJLPT） | https://github.com/evanclan/OpenJLPT | N5 674 條、N4 630 條詞彙及日語例句 | CC BY-SA 4.0；分級依 Jonathan Waller 社群詞表，非 JLPT 官方完整詞表；例句來源 Tatoeba（CC BY 2.0 FR） |
| Chinese Vocabulary Glosses（JUDict-cn 日中詞庫） | https://github.com/lxl66566/Japanese-Chinese-thesaurus | 中文詞義交叉核對 | Unlicense；原始整合詞庫約 12,716 條，僅用於詞義參考 |
| Japanese Pronunciation MP3（Tofugu / WaniKani） | https://github.com/tofugu/japanese-vocabulary-pronunciation-audio | 877 個 N5/N4 精確匹配真人單詞錄音 | CC BY-SA 4.0；固定使用 commit `9725e0e7d628ab616e8b14e126d3daa33eba8d36`，详见 AUDIO_CREDITS.md |

## How to Evaluate a Resource（如何評估資料品質）

1. 優先使用作者的原始倉庫或官方網站。
2. 檢查最近提交、Release 版本與 Issues 活動。
3. 核對語法解釋、例句與假名是否正確。
4. 記錄最後核對日期。
5. 社群筆記不等同於 JLPT 官方考試大綱。

## Source Verification Log（來源核對紀錄）

- Initial links checked: 2026-11-23（首次連結核對日期：2026-11-23）。
- 備考前請重新確認連結、課程內容與專案狀態。


## Vocabulary Dataset Notice（詞彙資料集授權與範圍）

- `data/words.json` 收錄 OpenJLPT 的 N5/N4 詞彙與部分 Tatoeba 例句，OpenJLPT 衍生資料依 CC BY-SA 4.0 發布；請保留 OpenJLPT、JMdict、KANJIDIC2、Jonathan Waller 與 Tatoeba 的上游署名，並遵守相同方式共享要求。
- 中文釋義部分優先參照 JUDict-cn（日中詞庫，Unlicense）；未匹配到可靠中文詞條的少數詞義，依 OpenJLPT 英文釋義整理並保留 `meaningEn`、`meaningSource` 供核查。
- 真人 MP3 只保存來源 URL，不把音訊二進位檔複製進本倉庫；各錄音仍依對應來源許可與署名要求使用。
- JLPT 自 2010 年起未公開官方完整詞彙表；N5/N4 分級屬社群參考估算，不能視為官方考試保證範圍。
