# Japanese Learning（日語學習）

> A bilingual, source-linked Japanese study workspace.
> 中英／中日對照的日語學習資料庫，保留教材、課程與開源專案的原始來源。

## Learning Goals（學習目標）

- Build a progressive pathway from JLPT N5 through N1（建立從 JLPT N5 到 N1 的分階段學習路線）。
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
| `data/study-items.json` | 37个生活与职场场景的重点词汇、语法与间隔复习卡片 |
| `04-grammar-n4/` | N4 語法、複合句型與進階表達 |
| `05-textbook-notes/` | 《新標準日本語》各課筆記 |
| `06-listening-and-speaking/` | 聽力、跟讀、日常會話與角色扮演 |
| `07-reading-and-writing/` | 分級閱讀、短文、寫作與翻譯練習 |
| `08-jlpt-practice/` | N5–N1 詞彙、語法、閱讀與模擬題 |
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
- Search by kanji, hiragana, or Chinese; filter by N5/N4/N3/N2/N1/拓展; mark words as mastered; save favorites; add personal words; export personal words as JSON.
- Learning progress and custom words are stored locally in the current browser.
- GitHub Pages publishes the static site from the source configured under Settings → Pages. After a commit, allow a few minutes for deployment and check the Pages status if the page has not updated.

The vocabulary deck now contains 1,551 entries: 740 N5, 639 N4, and 172 expansion entries (110 life/IT entries plus 62 original N3/N2/N1 entries: 20 N3, 21 N2, 21 N1). JLPT labels are unofficial community-level approximations, not an official exhaustive list. The deck has 945 human-audio links. There are 380 Chinese example translations; where a new source example has no Chinese translation, the card shows its original English reference rather than inventing a translation.


## Japanese Daily-life Scenario Training（日语生活场景训练）

- Training page: https://ym782.github.io/japanese-learning/scenarios.html
- The current release includes 37 practical dialogues, including new N2 and N1 scenarios, and 234 dialogue lines across eight themes: family, work, going out, dining, social life, shopping, IT workplace, and independent living and worker rights.
- Each dialogue line provides Japanese text, hiragana reading, and Chinese translation. Ruby furigana is shown above many kanji, with a full hiragana reading underneath.
- Listen to individual lines or the full dialogue, hide/reveal translations, and complete a short listening quiz for each scene.
- Fifteen dialogue-line placements currently use verified open-license human MP3 recordings (ten distinct expressions); lines with a verified open-license recording play the credited human MP3. Other lines use the Japanese voice available from the browser or operating system; these are clearly labeled as device speech, not human recordings.
- The shadowing button uses browser Japanese speech recognition when supported. Microphone access is requested by the browser; recognition accuracy depends on the device, environment, and pronunciation.
- Scene completion is stored in the current browser using local storage. It is not automatically synchronized across devices.
- Audio attribution and license details are documented in [AUDIO_CREDITS.md](AUDIO_CREDITS.md).

The expanded course now includes hotel check-in, clothing shopping, Shinkansen tickets, entry-level IT job interviews, workplace network troubleshooting, rental-contract questions, six dedicated N3 IT workplace dialogues, six independent-living and worker-rights dialogues, plus N2 incident review and N1 policy-effectiveness scenarios. Topics include social insurance, payslips and taxes, employment conditions, clinic visits, moving procedures, labour consultation, IT incident prevention, and public accountability. The original 32 scenes contain 128 vocabulary items and 65 grammar points in total; three additional original scenes cover clinic registration, opening a bank account, and reporting IT incident progress in a meeting, for 37 scenes total; two advanced scenes cover IT incident review (N2) and policy effectiveness and public accountability (N1). Twenty-two scene vocabulary-card placements reuse licensed human word MP3s from the existing vocabulary collection; the rest are clearly labelled as device speech. The fifteen dialogue MP3 placements are exact short-phrase recordings, not stitched word audio; other full dialogue sentences still use the browser/device Japanese voice until matching licensed sentence recordings are found. A spaced-repetition queue now covers 228 vocabulary and grammar cards and uses Again (10 minutes), Hard (1 day), Good (1/3/7 days and then increasing intervals), and Easy (4/8 days and then increasing intervals). Review scheduling, daily progress, the three-scene daily goal, study streaks, and listening-quiz mistakes are stored locally in the current browser.

## 词汇扩展与语法练习（2026-12-01）

- 新增 `data/vocabulary-expansion.json`：110 个生活与 IT 职场词汇，统一标为“拓展”，均有假名、中文、原创日语例句、例句读音和中文翻译。主卡片页合并加载，可按“拓展词汇”与“IT职场”筛选；没有声称新增真人录音。
- 新增 [语法学习与练习](https://ym782.github.io/japanese-learning/grammar.html)：47 个 N5–N1 参考主题、71 道原创练习，提供接续、说明、例句、读音、翻译与易错提醒。
- 2026-12-02 新增 8 个高频生活语法框架：许可、请求、进行／状态、经历、建议、推测、表达观点与动作先后。
- 同日新增 30 个生活高频拓展词汇，以及 38 条日常交流、购物、交通、医疗、银行和职场固定表达。新扩展内容标记为拓展，不冒充官方 JLPT 词表；无真人录音的项目继续使用设备语音并明确标注。
- 第二批新增 6 个 N4～N3 过渡语法主题：のに、ために、ように、ながら、传闻そうです、ようになる／ようにする／てもらう等进阶表达。语法等级标为本站学习阶段参考，不声称是官方完整 N3 清单。
- 第二批新增 20 个高频词汇，覆盖工作时间、带薪休假、工资、银行账户、文件提交、IT故障、服务恢复和工作汇报；另增加 10 条自然对话与职场礼貌表达。
- 新增 3 个原创生活对话场景：诊所初诊、银行开户、IT 故障进度会议；均含逐句假名读音、中文释义、重点提示和听力理解题，并新增对应词汇与语法间隔复习卡。未匹配到授权真人句子录音的内容明确使用设备语音，不伪称真人录音。
- 支持搜索、等级筛选、错题本和到期复习。答错后 10 分钟复习，到期前马上改对仍保留原复习时间；到期答对后逐步延长至最多 30 天。
- 语法进度使用独立浏览器存储键；原词条 ID、已有音频和正常的收藏/掌握/自定义词汇记录保留。旧格式或异常的记录会作容错处理；扩展词库加载失败时显示提示，基础词库仍可使用。

## 高频句型组合训练（2026-12-02）

- 页面：https://ym782.github.io/japanese-learning/sentence-practice.html
- 累计新增 109 个原创生活与职场交流句型框架，覆盖 N5、N4、N3 前置、N3、N2、N1，分为日常交流、请求许可、询问信息、购物餐饮、交通出行、医疗手续、工作沟通、IT职场、计划观点、原因条件等主题。
- 每个框架包含日语原文、汉字振假名、平假名读音、中文提示、可替换词块、中文释义和 ja-JP 设备语音朗读；设备语音明确不标为真人录音。
- N5／N4／N3前为本站学习阶段参考，不代表官方完整 JLPT 句型清单；学习记录独立保存在当前浏览器。

## 真实场景角色对话（2026-12-02）

- 累计新增 13 个原创完整对话：便利店、车站、餐厅、租房、市政府迁入手续、医院、银行开户、日本企业面试、IT故障报告和居酒屋交流。
- 每段 8 句，共 104 句；学习阶段覆盖 N5 至 N1。
- 日语原文逐字检查汉字振假名覆盖；每句另附完整平假名读音和中文释义。
- 可选择角色 A 或 B，先根据中文提示自己说，再显示参考答案；支持播放整段、只播放对方台词、逐句朗读和完成记录。
- 朗读使用浏览器／设备 ja-JP 语音，不是真人录音；进度保存在当前浏览器。
- 每段另有 2 道日语理解检查题，共 20 题；答题结果和场景完成情况保存在当前浏览器，可重做。

## 日常交流常用语（2026-12-02）

- [日常交流入口](https://ym782.github.io/japanese-learning/daily.html)：60 条场景表达、10 类日常主题、60 道情境选句题。每条提供自然回应、中文翻译、使用对象和礼貌程度；日语附完整假名读音。
- `advanced.html` 内嵌常用语预览，按场景切换并直接进入对应表达。原有高级课程和练习保留。
- 支持搜索、收藏、掌握标记、错题本及到期复习；答错后 10 分钟复习，到期前立即改对不会推迟复习，到期答对后安排次日复习。记录保存在本浏览器的独立键中。
- 两轮示例对话可按慢速或正常速度朗读，使用设备合成语音，未新增真人录音。
- 场景表达模块独立于词汇总量；部分基础表达可能在既有课程出现，此处提供专门的日常使用情境与回应训练。
