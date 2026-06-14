Phase 3 pipeline. Создаёт git-ветку для реализации плана (если проект под git).

Slug или название ветки: $ARGUMENTS

## Что делать

1. `git rev-parse --is-inside-work-tree 2>/dev/null` — проект под git?
   - **Нет git** → спроси юзера: «инициализировать репозиторий (`git init`) или работать без веток?». Проект теперь мультифайловый (`holodny_neon.html` + `css/` + `js/`) — ручной бэкап одного файла уже не покрывает; рекомендуй `git init`. Без согласия `git init` не делай. Если работаем без git — сделай бэкап всего рабочего набора (`cp -r holodny_neon.html css js tools .backup-<дата>/`), зафиксируй baseline и переходи к `/implement`.

2. `git status --short` — working tree dirty:
   - unstaged изменения → уточни у юзера (stash / commit / abort).
   - untracked docs/.md → ОК, переедут.

3. `git diff` — grep на случайные секреты/внешние ссылки в `js/ css/ holodny_neon.html` (`http://`, `https://` кроме `w3.org`, токены, `type="module"`/`import`/`fetch`). Найдено — abort с explanation (игра офлайн на `file://`, внешних ссылок и ES-модулей быть не должно).

4. Префикс ветки по slug: `feat/`, `fix/`, `content/` (новая ветка сюжета), `art/`, `balance/`, `refactor/`, `docs/`. Не очевидно — спроси.

5. `git checkout -b <prefix>/<slug>` (от текущей ветки или указанной базовой — спроси, если не `main`).

6. **Baseline-якорь** в plan-файле (секция `## Baseline`):
   - `BASE_SHA: $(git rev-parse HEAD)`;
   - `BASE_GRAPH: <вывод node tools/check-graph.mjs — "Достижимо N/N, 0 FAIL">` (красный baseline → STOP: сначала чиним граф).

7. Сообщи юзеру «готов к `/implement`».

## Принципы

- Никогда не создавай ветку поверх dirty tree без approval.
- Нет git — не навязывай его; работа без веток допустима для соло-проекта (но бэкап файла обязателен).
- Ветка с таким именем уже есть — спроси «checkout существующую или новое имя?».
