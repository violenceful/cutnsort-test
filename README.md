# CUT & SORT! V7.9 — Analytics & Quality (latest baseline)

Standalone: `python build.py` → `dist/cut-and-sort-v7.9.html`. Current checks: `npm test`, `npm run test:quality`, `npm run test:native`, `npm run test:monetization`, `python tests/v79-campaign-browser.py`, `python tests/v79-dashboard-browser.py`, `python tests/v79-ads-browser.py` (Playwright + Chromium; browser test executable path may need adapting on Windows). Evidence: `tests/v79-results.json`. See `FINAL_HANDOFF_REPORT.md` for deferred work and review scope. `NATIVE_BUILD.md` describes the first local native build. Native platform projects and SDK bundles are not built; `node scripts/native-build.mjs --stage-only` is only a staging check. Earlier README sections and reports are historical, not instructions to downgrade.

# V7.9 — Mobile Native preparation

See `NATIVE_BUILD.md` for Windows Android and iOS setup. Autonomous HTML: `python build.py`. Native bridge tests: `npm run test:native`; browser integration with mock: `python tests/native77-browser.py`. Native dependencies, generated Android/iOS projects and binaries are NOT included; npm DNS, Android SDK and Xcode unavailable here.

# V7.6 — Bright Studio (Economy & Retention)

Build: `python build.py` → `dist/cut-and-sort-v7.6.html`. Run `npm test` for logical regressions and economy scenarios; `python tests/v76-browser.py` for Chromium screenshots, purchase/claim/migration checks and CPU lighting comparisons. The baseline V7.5 HTML is included for comparison. The new economy has 29 permanent goals, accessible from Shop or Achievements, and an optional four-tier factory storage upgrade. Campaign rewards, prices of modes and assistance, and ad rules remain unchanged. No live ad SDK or native builds. GPU rendering and physical devices were not verified. See `tests/v76-results.json` and `ROAD_TO_RELEASE.md`.

## Historical notes (previous versions)

# V7.5 — Ultimate Satisfaction (incremental offline update)

Current release: `dist/cut-and-sort-v7.5.html`. Build using `python build.py`. Puzzle revision CW71 unchanged. Run `npm test` for rewards, physics, ads and full puzzle regression. Browser tests: `python tests/v75-browser.py` and `python tests/v75-visual.py` (Playwright + Chromium required).

- Campaign base first-clear rewards: levels 1–5 $5, 6–50 $10, 51–100 $20, 101–1000 $25, 1001–2000 $30, then +$10 per subsequent thousand. After level 100 add max(0,floor((par-5)/5)), capped at $10. No repeat payout for campaign replays. Existing world/chapter bonuses remain separate, ad doubling remains once per victory. Existing balances unchanged. Other modes unchanged.
- Material-specific mesh radii, irregular bubbles, granular sand, wood grain, softer reflections; cached sprites for large boards during gestures; angular visual physics, material-specific landing particles, and 12 procedural Foley profiles. No new external samples. No native haptic bridge yet.
- Network DNS unavailable for npm and audio resources. Browser WebGL2 and EGL initialization unavailable; hardware renderer changes are unverified. Software ray-march and Canvas 2D verified. Real device audio, FPS, native haptics and actual material recordings remain future work.
- Full generator regression and first 30 touch levels passed; final minor bubble/particle refinements checked using separate material and animated-cut test. See `tests/v75-results.json`.

## Historical notes below

# V7.4 — First Impression (2026-12-08)

Current release: `dist/cut-and-sort-v7.4.html`. Build using `python build.py`. The puzzle revision remains CW71 so existing codes and saves work.

- First launch uses browser language (Russian or English) for new profiles only. First-cut action and inline progressive guidance, no forced modal. Context tips on authored levels 1–30 and milestone cards on wins 1, 3, 5, 10, 16, 20, 30.
- Initial campaign levels 1–10: no compulsory interstitials (including losses); rewarded ads still optional; Zen retains its existing rule.
- Quick 2D/3D switch preserves last 3D quality preference; bounded nudge and reduced motion. Fix move count grammar, guided first-cut hint label, compact English layouts.
- Same generator, core, solver, economy, prices, puzzles and code format. Ads remain explicitly simulated. No live SDK or native builds.
- Regression: `node tests/freeform.mjs`, `node tests/ads72.mjs`, `python tests/v74-browser.py`, `python tests/v74-migration.py`. Browser tests use Chromium, in-memory localStorage shim, offline content loading, touch emulation and reduced motion. Physical smartphones and GPU not verified.
- Next: V7.5 Ultimate Satisfaction; see ROAD_TO_RELEASE.md.

---

# CUT & SORT! V7.2 — Studio Economy & Ads

Autonomous HTML test release. Build: `python build.py`. Run `dist/cut-and-sort-v7.2.html`.

- Paid rescue cuts: $50, $100, $300 per attempt, no perk discounts. Optional test ad awards one cut with no count limit. Retry/undo remain free. Overflow losses cannot be resolved by extra cuts.
- Paid mode unlocks are permanent. Previously used modes are retained; old campaign is removed from visible navigation, with old save data kept. Retired rescue perks are refunded once.
- Rewarded ad preview: one cut, double a positive win reward once, or $50 in shop (maximum five completed previews in a rolling 60-minute window). All money is virtual, nontransferable and not withdrawable.
- Interstitial preview: after every third Zen win; after losses with a 60-second cooldown; after five non-Zen wins and 180 seconds since last ad. Never automatically during a puzzle; custom/shared tests are excluded.
- `src/ads.js` implements local scheduling/ledger; `demoAd` in `src/ui.js` is explicitly a local test preview, not a real ad. No ad SDK, real ads, revenue, tracking or purchases. Future integration must replace preview completion with verified SDK reward callbacks and handle consent, availability, age rules and test ad units. Local clock/storage are not tamper-proof.
- Tests: `node --experimental-default-type=module tests/ads72.mjs`, `node --experimental-default-type=module tests/freeform.mjs`, `python tests/v72-browser.py` (Playwright Chromium; mocked storage in browser tests).

# CUT & SORT! V7.0 — Sweet Studio / Interface & Identity Overhaul

## Run and build

Open `dist/cut-and-sort-v7.0.html` directly in a modern browser. No network or server is required at runtime. To regenerate from modular sources, run `python3 build.py`; to regenerate the SVG icon catalog and individual SVG exports, run `node tests/icon-catalog.mjs`. The normal modular entry point is `index.html` served via a local HTTP server. The game is still a web build, not a native App Store or Google Play package.

## Design changes

Original vector artwork: 62 illustrated icons and 6 functional symbols in `src/identity.js`, with the catalog `dist/icon-catalog.html` and individual files in `assets/identity/`. Not every gallery variant is used in the UI. No external icon or font downloads; typography uses the device's system font stack with a shared size/weight/spacing hierarchy. The old emoji-based menu icons were replaced; small rule/accessibility glyphs are deliberately retained for recognition. The primary next-level action stays large, centered and visible. The collection grid and tabs, factory, settings, worlds, mode menu, editor, game HUD and results were polished. Sharing codes are expandable; editor import/export has a collapsible panel; the home screen shows V7.0.0.

The existing `profile.coins` field is preserved intentionally. All balances, rewards and prices use the same units, now displayed as virtual game dollars. The home balance is clearly labeled and opens a disclosure that these are not real money, cannot be withdrawn or exchanged. The local statistics show amounts for the bounded recent event log only. No real-money services were added. Cash art is fictional and original. Gameplay and save logic are byte-identical to V6.9; revision 69 and legacy code formats are unchanged.

## Actual validation

- `node tests/mosaic.mjs`: 10,000 campaign levels + 1,000 worldmix; 189,463 simulated cuts, 10,000 distinct serialized layouts, all solved and exact within the supported discrete action set.
- `node tests/core.mjs`, `node tests/revolution.mjs`, `node tests/economy.mjs`: exit code 0. The game logic was unchanged during the final visual refinements.
- `python tests/identity-browser.py`: 128 layout cases (8 screens × 8 viewport sizes × 2 locales); 38 screenshots, including baseline and small-screen comparisons. Tests include currency persistence, one-tap continuation, no duplicate award, editor code import/export, and currency information. Screenshots use seeded sample progress and emulated storage.
- `python tests/identity-gestures.py`: five representative levels completed via emulated touch, 76 cuts total, including final 20×20; state compared after each move; legacy codes and saved games tested. Zero page errors or external HTTP(S) requests in these tests.
- Actual device fonts, GPU, iOS/Android native wrappers, Safari, app store review, user testing and subjective sound remain unverified. A full multi-game visual benchmark and all visual variants of every screen at all sizes were not completed. Beyond Juice remains deferred.

See `tests/v70-*.json` for results and `tests/screens-v70/` for screenshots. The V6.9 original archive is preserved outside this package; its standalone snapshot is in `baseline/`.

---

# CUT & SORT! V6.9 — Mosaic Revolution

This version replaces the axis-only V6.8 extended campaign with a diagonal-rich, seed-stable generator. The player can cut along all supported H/V/A/B lines. New puzzles use irregular silhouettes, diagonal intersections, small color regions and randomly distributed frost. Every planned cut has a witness bond; the sets of legal actions hitting distinct witnesses are disjoint, proving a lower bound equal to the constructive solution length. A subset of levels adds compatible chain bonds and ordered storage; special mechanics are still based on the 18 lab templates. The proof applies to the actual discrete legal action set, not arbitrary angle cuts. Hints replay a valid residual plan and try a bounded search when necessary; a post-mistake solution is not always guaranteed exact.

Revision 69 is the default for new games; old active runs keep their original revision. CW64/CW66/CW68 share codes remain valid, and CW69 identifies the new layouts. Completed campaign progress is preserved. No server, npm dependency or asset download is required.

Build: `python3 build.py` -> `dist/cut-and-sort-v6.9.html`. New tests: `node tests/mosaic.mjs` (10,000 campaign + 1,000 worldmix), `node tests/mosaic-comparison.mjs`, `python tests/mosaic-browser.py`. Prior test scripts are pinned to their historical recipe revisions where necessary. See tests/v69-*.json. Chromium touch tests use emulated viewport and injected localStorage; real devices, Safari, GPU and live player experience remain untested. Some lab mechanics can be bypassed with new diagonal alternatives; this is not a new fully dynamic generator. The 10,000 unique configurations are not 10,000 hand-designed levels.

---

## Historical notes from V6.8 and earlier

# CUT & SORT! V6.8 — Grand Journey

- 10,000 sequential campaign levels: first 100 identical to V6.7; 9,900 fixed-by-number procedural levels, grouped into 99 chapters of 100 and six recurring themes. Levels are generated on demand; the picker renders 25 at a time, with a direct level jump.
- 20×20 maximum for the new campaign, world mix and editor. Other legacy modes retain their recipes. Late mosaics use randomized region colors, rotated/flipped silhouettes, localized random cells and independently frozen bonds. Periodic short puzzles and selected dynamic/diagonal challenges provide relief and variety. Five detected duplicate special recipes were replaced by deterministic mosaics.
- Most new mosaics use horizontal and vertical cuts only; one action uniquely crosses each ordinary edge. The exact lower bound is the sum, over lines, of the maximum remaining HP of differently colored bonds. The path attaining this bound is verified against the actual game rules. Other puzzles use the existing exact solver. Move slack and rescue caps retain V6.6 rules.
- Revision 68 for new recipes; CW68.A.9999 opens level 10,000 as a non-rewarded shared puzzle. CW64/CW66 codes and existing revisions remain compatible. Save progress supports 10,000 levels; completed adventure slots are not retained, while stars and reward records persist.
- Mobile: larger 48 CSS px controls, safe-area padding, compact large-board HUD, larger board area, landscape layout, numeric keyboard for level selection, representative sorting particles preserving exact counts. Native platform controls use points/dp, not CSS px: this is a web adaptation, not native certification.
- Build: `python build.py` -> `dist/cut-and-sort-v6.8.html`. Modular entry: `index.html` served via local HTTP. No external runtime resources. Tests: `node tests/journey.mjs`, `python tests/journey-browser.py` (Playwright/Chromium), historical logical tests via `npm test`.
- Results: all 10,000 campaign levels and 1,000 additional world-mix samples solved with exact flags, 10,000 distinct serialized configurations, 686 full 400-cell boards. First 100 compare exactly to V6.7. Full level 10,000 played using emulated touch at 320×568 (31 cuts). Six viewport layouts, 100→101, V6.7 and late save restoration, editor, codes and weighted sorting passed. Legacy core/revolution/worlds/economy suites passed; the separate legacy challenge suite timed out, so it is not claimed complete. Browser loads HTML with injected storage, not real native storage; physical phones, real Safari/Android WebView, device GPU/FPS, native packages and long-term human playtests remain unverified. No real store packaging, ads or payment integration. Beyond Juice remains deferred.

## Historical notes — V6.7 and earlier

# CUT & SORT! V6.7 — Perfect Touch

UI/UX refinement on V6.6. Main victory action is centered and fixed outside the scrollable rewards area (58–64 CSS px tall), with mode-specific labels, green visual treatment, and secondary actions below. Shared modal header has a 44×44 CSS px close target and pinned controls. Frozen seams now use tinted frosted capsules, subtle cracks and frost texture; accessible patterns remain. A short synthesized frost sound and shard particles respond to first frozen-bond damage. No changes to puzzle generation, solver, scoring, economy, or storage; game recipe revision stays 66, preserving existing save and share code semantics.

Build: `python build.py` → `dist/cut-and-sort-v6.7.html`. Native modular entry: `index.html` served via local HTTP. No npm dependencies; `npm test` executes the logic regression. Browser tests: `python tests/perfect-touch.py`, `python tests/perfect-campaign.py`, `python tests/perfect-modes.py` (Playwright and Chromium required). Historical tests use historical paths. The current results files are prefixed `v67-`. Offline Chromium tests use injected localStorage; physical iOS, hardware WebGL, subjective sound and touch feel remain unverified. Graphics references: Apple HIG Buttons and Accessibility; publicly available Royal Match and Toon Blast victory screenshots; original assets, no copied graphics. The broader screen-by-screen visual redesign and additional research are not complete; shared components were refined instead. Beyond Juice remains deferred.

## History of V6.6

# CUT & SORT! V6.6 — Challenge & Comfort

Новая ревизия V6.5: сложность, случайный лёд и удобная навигация.

- Случайные ледяные связи по всей обычной фигуре, включая одноцветные области; цвет и расположение разрезов не раскрываются льдом. Обучающие и специальные демонстрации сохраняют свои сценарии.
- Новые детерминированные конфигурации, поле до 16×16, редактор 8×8/16×16 (динамические модификаторы редактора по-прежнему ограничены 24 клетками).
- Для новой генерации требуется доказанный минимум в дискретном наборе доступных линий и фактическое воспроизведение решения. При исчерпании поиска кандидат отбрасывается; резервный вариант имеет конструктивно подтверждённое решение. Обычный запас: ceil(par/5), от 1 до 3; первый обучающий, идеальный и мастерский уровни без начального запаса. Дополнительные бесплатные разрезы: ceil(par/4), от 1 до 3. Дзен без лимита.
- Верхняя закреплённая панель модальных меню и крестик, действия фабрики, редактора, карты, коллекций и результатов наверху. Кнопки выбора отдельных элементов остаются в содержимом. Игровая панель не прокручивается и оставлена внизу для управления большим пальцем.
- Старые сохранения без поля revision используют неизменённый генератор 6.5; новая партия использует revision 66. CW64 сохраняет прежнюю головоломку, CW66 — новый рецепт. Старые CS64 коды поддерживаются. Новый CS64 может содержать 16 строк.

Запуск: открыть dist/cut-and-sort-v6.6.html. Сборка: `python build.py`. Логические тесты: `npm test` (Node.js, без установки зависимостей). Браузерные проверки новой версии: `python tests/challenge-browser.py` (полный выборочный прогон, при достаточном времени) и `python tests/challenge-small-browser.py` (узкий экран). Предыдущие тестовые скрипты и отчёты сохранены как история, их V6.5-специфичные UI-ожидания не относятся к V6.6.

Проверки текущей ревизии: tests/v66-challenge-results.json, tests/v66-small-browser.json, tests/v66-legacy-results.json, tests/v66-lab-results.json, tests/v66-world-results.json, tests/v66-economy-results.json. Длинный браузерный тест остановлен лимитом среды после сообщения о 20 успешно пройденных уровнях; отдельный тест уровня 100 на 320×568 завершился успешно. Прогресс и редактор 16×16 проверены до остановки. Хранилище имитировалось. Реальный iPhone, Safari и аппаратный WebGL не проверены. Отложенные задачи Beyond Juice остаются.

## История V6.5 (сохранена ниже)

# CUT & SORT! V6.5 — Masterpiece

Открыть `dist/cut-and-sort-v6.5.html` в браузере. Для модульной версии: `python -m http.server 8000` в каталоге проекта, открыть `http://localhost:8000`. Сборка: `python build.py`. Сетевые зависимости не требуются. Модульный исходник — единственный источник истины. Старый HTML V6.4 сохранён в baseline; исходный ZIP V6.4 не изменён.

## Изменения
- Фабрика: одна визуальная производственная линия из четырёх последовательно открываемых станций, 12 уровней улучшений, накопление дохода максимум за 4 часа, производственные заказы за оплачиваемые победы в кампании и испытаниях. Первое улучшение после 5 уровней, следующие требуют дополнительного прогресса. Старые деньги и накопления сохранены, даже если накопления выше нового лимита. Награды за заказ выдаются один раз на выполненный заказ.
- Баланс: новая ставка фабрики 1 + уровень монет в час; 90 монет в день суммарно за пять процедурных режимов, включая бесконечный и микс миров. Кампания, дневные/недельные награды и бонусы не менялись. Повторный дневной уровень не выдаёт повторную награду. Все помощники без обязательных платежей. Прямые изменения системных часов и localStorage не являются защищёнными сервером; это автономный прототип.
- Меню режимов сгруппировано; добавлены метки пройденных испытаний, подсказка разблокировки фабрики, награда за новую фигурку, 3 достижения. Сохранены все прежние режимы и 100 уровней, коллекции, редактор, материалы и механики.
- Настройки → Локальная статистика: агрегаты событий и активного времени, экспорт последних 250 событий и агрегатов. Данные не отправляются. Время активности приблизительное, вариант эксперимента зарезервирован (`control`); реальный A/B-тест не запущен. Дополнительный разрез — бесплатная демонстрация, без рекламы и платежей. Межстраничная реклама, покупки, удвоение наград за рекламу, пропуски и реальные интеграции отложены до выбора платформы и тестов пользователей.

## Проверки
`npm test` (Node.js) — прежнее ядро, лаборатория, миры, экономика. `python tests/world-browser.py` — полный браузерный тест кампании; `python tests/world-smoke.py` — финальная выборка и редактор/коды/сохранения; `python tests/masterpiece-browser.py` — фабрика, экономика, миграция, достижения, статистика, настройки и повторные награды; `python tests/modes-masterpiece.py` — доступность 11 режимов и touch. Требуется Playwright и Chromium. Старые браузерные сценарии в архиве исторические, а не приёмочные для нового меню и экономики. Фактические результаты: `tests/results.json`. Снимки: `tests/screens/v65-final-*`. Симуляция 30 дней: `tests/economy-results.json`, предположения о поведении зашиты в `tests/economy.mjs`, это не измерения реальных игроков.

Полный браузерный прогон 100 уровней (314 жестов) выполнен до окончательного изменения ставки фабрики и вёрстки. На финальной сборке — все логические тесты, 10 представительных уровней (31 жест), новые сценарии и 11 режимов. Непосредственная навигация file:// заблокирована средой; браузер тестировал содержимое HTML, имитацию localStorage и ES-модули через import map. Аппаратный WebGL недоступен. Измерение интервалов rAF в покое не является измерением FPS рендера. Нативный Safari, физические смартфоны, субъективное качество ASMR и реальная аудитория не проверены. Перспективные задачи Beyond Juice остаются в FUTURE_BEYOND_JUICE.md.

Статус: рабочая интегрированная браузерная версия для дальнейшей пользовательской оценки; не коммерческий релиз.

## V7.1 — Shape & Studio

- Revision 71 (CW71) for new long-campaign and world-mix puzzles. Seeded connected frontier growth creates independent irregular masks, and enclosed holes are carved only when connectivity is preserved. The first 100 levels retain their exact V7.0 designs; old CW64/CW66/CW68/CW69 codes and in-progress saves keep the corresponding revision. Random abstract figures do not add fictional named objects to the existing album.
- Economy: existing balances are retained 1:1. Hints and rescue cuts have visible prices scaled by the certified minimum, with discounts for permanent workshop perks. Rescue is free in the first ten campaign/classic levels and special non-economic modes; replay and undo remain free. Lab/custom/shared/Zen assistance is not charged. Additional cuts keep the original limit and star penalty. No ads or real money transactions.
- New studio shop is accessible from the home balance. Three permanent perk tracks (5 tiers each), five purchasable home themes plus the existing free theme, six additional blade colors (10 total). Factory development extended from 12 to 24 levels, progressive gates, revised prices and bounded production-order targets, increasing payments. First campaign wins from level 101 gain up to $40 for difficulty; a first sequential completion of every 100 levels from 200 grants a chapter bonus of $160–600. No retroactive reward on migration.
- `npm run build` makes the offline HTML. `npm test` runs current logical and economy tests; `npm run test:legacy` retains the longer historical challenge/journey/mosaic checks. Run `python tests/v71-shop-browser.py` and `python tests/v71-gestures.py` with Playwright and local Chromium for UI and gesture checks. Browser tests use an emulated mobile viewport and a localStorage shim, not physical phones. Full historical challenge/journey/mosaic scripts were not rerun for this release. Test details in `tests/v71-*.json`.
- Proposed monetization, NOT implemented: opt-in rewarded ads for a limited extra cut or hint, optional capped bonus after a win, no forced ads during puzzles, Zen or editor; experiment with an interstitial at a natural break only after introductory levels and at least 4–6 wins / 3–5 active minutes (whichever takes longer), compare against a no-interstitial group. No ads if unavailable/offline, never block progress. Virtual dollars are not real money or redeemable. Use age-appropriate ads, visible close controls, consent/privacy requirements and store policy verification before release. See https://support.google.com/admob/answer/6201350 and https://support.google.com/googleplay/android-developer/answer/9857753 and https://developer.apple.com/app-store/review/guidelines/ .

## V7.4.1 — Quiet Home
Compact one-tap 2D/3D button with decorative arrows; dismissible, once-only onboarding at startup and level entry; home progress card moved out of sight (world map retained). Transient gameplay feedback retained. Browser checks: 30 levels, 98 touch gestures, 12 home layouts and 48 additional menu layouts.
