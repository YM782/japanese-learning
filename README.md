# Japanese Learning（日語學習）

> A bilingual, source-linked Japanese study workspace.
> 中英／中日對照的日語學習資料庫，保留教材、課程與開源專案的原始來源。

## Learning Goals（學習目標）

- Build a solid foundation from JLPT N5 to N4（建立 JLPT N5 至 N4 的穩固基礎）。
- Follow 新標準日本語（第二版）初級上、下冊 where appropriate（盡量配合《新標準日本語》第二版初級上、下冊）。
- Study vocabulary, grammar, listening, reading, speaking, and writing（同步學習詞彙、語法、聽力、閱讀、口說與寫作）。
- Add furigana above kanji and provide Traditional Chinese translations（漢字盡量標註振假名，並提供繁體中文翻譯）。
- Preserve the original source link for every external resource（每份外部資料都保留原始來源連結）。

## Repository Map（資料夾導覽）

| Folder / file（英文名稱） | 中文說明 |
|---|---|
| `01-kana-and-pronunciation/` | 五十音、清音、濁音、半濁音、拗音、促音、長音與發音 |
| `02-vocabulary/` | 高頻詞彙、主題詞彙、單字卡與複習表 |
| `03-grammar-n5/` | N5 語法、助詞、句型與動詞變化 |
| `data/study-items.json` | 30个生活与职场场景的重点词汇、语法与间隔复习卡片 |
| `04-grammar-n4/` | N4 語法、複合句型與進階表達 |
| `05-textbook-notes/` | 《新標準日本語》各課筆記 |
| `06-listening-and-speaking/` | 聽力、跟讀、日常會話與角色扮演 |
| `07-reading-and-writing/` | 分級閱讀、短文、寫作與翻譯練習 |
| `08-jlpt-practice/` | N5/N4 詞彙、語法、閱讀與模擬題 |
| `09-mistakes-and-review/` | 錯題本、易混語法與間隔複習 |
| `SOURCES.md` | 原始資料來源、作者與連結 |
| `STUDY-ROADMAP.md` | 分階段學習路線 |

以上為規劃中的資料夾；隨著學習進度逐步加入原創課程筆記與練習。

## Recommended Learning Order（建議學習順序）

1. Kana and pronunciation（五十音與發音）。
2. Core N5 vocabulary and textbook lessons（N5 高頻詞彙與教材課次）。
3. N5 particles, verb forms, and adjective forms（N5 助詞、動詞與形容詞變化）。
4. Listening and short daily conversations（聽力與日常短對話）。
5. N4 grammar and longer sentences（N4 語法與較長句型）。
6. Reading, writing, and JLPT practice（閱讀、寫作與 JLPT 練習）。

## Japanese Notation Standard（日語標註規範）

- Prefer ruby-style furigana above kanji where supported: `<ruby>日本<rt>にほん</rt></ruby>`.
- If ruby display is unavailable, use 日本（にほん）.
- Add a natural Traditional Chinese translation after each example sentence（每個例句後附自然的繁體中文翻譯）。
- Explain formation, meaning, usage, and common mistakes（說明接續方式、意思、用法與常見錯誤）。
- Distinguish 一類動詞、二類動詞、三類動詞（五段、上一段／下一段與不規則動詞）。
- Distinguish い形容詞 and な形容詞（い形容詞與な形容詞）。

## Lesson Template（課程筆記格式）

1. Topic（主題）與 Learning Objectives（學習目標）
2. Vocabulary（詞彙：漢字、假名、詞性、中文意思與例句）
3. Grammar（語法：接續、意思、用法與易錯點）
4. Example Sentences（例句：日文、振假名與繁體中文）
5. Listening / Speaking（聽力或口說練習）
6. Exercises and Answers（練習題與答案）
7. Sources（資料來源）

## Copyright and Attribution（版權與來源）

本倉庫用於整理原創學習筆記與第三方資料索引，不代表擁有外部教材或課程的版權。請勿複製整本付費教材、答案冊或受著作權保護的課程內容；整理時請撰寫自己的說明並標註來源。

Start with [COURSE-INDEX.md](COURSE-INDEX.md)（課程索引），再閱讀 [STUDY-ROADMAP.md](STUDY-ROADMAP.md)（學習路線）與 [SOURCES.md](SOURCES.md)（資料來源）。


## Japanese Pronunciation Flashcards（日语发音卡片网站）

- Website: https://ym782.github.io/japanese-learning/
- Open the site to review Japanese words with the kanji on the first line and hiragana directly underneath.
- Each card includes a Chinese meaning, word class, a Japanese example sentence, its hiragana reading, and a Chinese translation.
- Pronunciation uses the Japanese voice supplied by the browser or operating system through Web Speech API. It is not a set of pre-recorded native-speaker MP3 files; available voice quality depends on the device.
- Search by kanji, hiragana, or Chinese; filter by N5/N4/拓展; mark words as mastered; save favorites; add personal words; export personal words as JSON.
- Learning progress and custom words are stored locally in the current browser.
- GitHub Pages publishes the static site from the source configured under Settings → Pages. After a commit, allow a few minutes for deployment and check the Pages status if the page has not updated.

The vocabulary deck now contains 1,367 entries: 735 N5 and 632 N4 (1,304 from OpenJLPT plus 63 previously curated additions). JLPT labels are unofficial community-level approximations, not an official exhaustive list. The deck has 945 human-audio links. There are 307 Chinese example translations; where a new source example has no Chinese translation, the card shows its original English reference rather than inventing a translation.


## Japanese Daily-life Scenario Training（日语生活场景训练）

- Training page: https://ym782.github.io/japanese-learning/scenarios.html
- The current release includes 30 practical dialogues and 201 dialogue lines across eight themes: family, work, going out, dining, social life, shopping, IT workplace, and independent living and worker rights.
- Each dialogue line provides Japanese text, hiragana reading, and Chinese translation. Ruby furigana is shown above many kanji, with a full hiragana reading underneath.
- Listen to individual lines or the full dialogue, hide/reveal translations, and complete a short listening quiz for each scene.
- Ten dialogue-line placements currently use verified open-license human MP3 recordings (five distinct expressions); lines with a verified open-license recording play the credited human MP3. Other lines use the Japanese voice available from the browser or operating system; these are clearly labeled as device speech, not human recordings.
- The shadowing button uses browser Japanese speech recognition when supported. Microphone access is requested by the browser; recognition accuracy depends on the device, environment, and pronunciation.
- Scene completion is stored in the current browser using local storage. It is not automatically synchronized across devices.
- Audio attribution and license details are documented in [AUDIO_CREDITS.md](AUDIO_CREDITS.md).

The expanded course now includes hotel check-in, clothing shopping, Shinkansen tickets, entry-level IT job interviews, workplace network troubleshooting, rental-contract questions, six dedicated N3 IT workplace dialogues, and six independent-living and worker-rights dialogues covering social insurance, payslips and taxes, employment conditions, clinic visits, moving procedures, and labour consultation. Each of the 30 scenes has four focused vocabulary cards and two grammar cards (120 vocabulary items and 60 grammar points total). Twenty-two scene vocabulary-card placements reuse licensed human word MP3s from the existing vocabulary collection; the rest are clearly labelled as device speech. The ten dialogue MP3 placements are exact short-phrase recordings, not stitched word audio; other full dialogue sentences still use the browser/device Japanese voice until matching licensed sentence recordings are found. A spaced-repetition queue now covers 180 vocabulary and grammar cards and uses Again (10 minutes), Hard (1 day), Good (1/3/7 days and then increasing intervals), and Easy (4/8 days and then increasing intervals). Review scheduling, daily progress, the three-scene daily goal, study streaks, and listening-quiz mistakes are stored locally in the current browser.
