Phase 7 pipeline. Финальный commit (+ push/PR, если есть remote). ВЫЗЫВАЕТСЯ ТОЛЬКО ПО ЯВНОМУ ЗАПРОСУ ЮЗЕРА после ручного прохождения ветки в браузере.

Заголовок: $ARGUMENTS

## Pre-flight (ОБЯЗАТЕЛЬНО)

1. **Чеклист прохождения.** Найди ручной чеклист этого прогона (verify Phase D) и спроси через AskUserQuestion, ПЕРЕЧИСЛИВ ключевые пункты: «Прошёл ли ты: <пункт 1…N>?». Ответ «нет/частично» → abort (без ручного прохождения ветки не коммитим — сломанный граф = мёртвое прохождение).

2. **Под git?** `git rev-parse --is-inside-work-tree` — нет → сообщи юзеру «проект без git; изменения уже в файле. Инициализировать репозиторий для истории?» и заверши (коммитить нечего).

3. **Sanity:**
   - `git status --short` — что закоммитим.
   - `git diff` (или `--cached`) | `grep -nE 'https?://|console\.log|TODO|FIXME'` — внешние ссылки/мусор. Найдено — abort.
   - `node tools/check-graph.mjs` — последний раз: 0 FAIL.
   - `git log -3 --oneline` — стиль prev commits.

## Что делать

4. **Append в `docs/LOG.md`** (ДО стейджинга — едет в тот же коммит):
   ```
   ## <YYYY-MM-DD> — <задача/ветка>
   - <3-7 буллетов: что добавлено/изменено, ключевые решения>
   - Граф: <Достижимо N/N, 0 FAIL>; Прохождение: <ветка пройдена в браузере>
   ```

5. **Stage selectively** — НЕ `git add .` (git-guard заблокирует). Перечисли файлы по логике плана (`holodny_neon.html`, `css/styles.css`, `js/**`, `docs/…`, при изменении — `tools/check-graph.mjs`). Untracked вне scope → спроси.

6. **Commit message** — `-F` файл:
   ```
   <type>(<scope>): <one line>

   <2-4 строки: что за ветка/механика, что меняется>

   Co-Authored-By: Claude <текущая модель> <noreply@anthropic.com>
   ```
   `<type>` ∈ feat/content/fix/art/balance/refactor/docs/chore. `<scope>` = акт/зона (dock, bar, archive…).

7. **Push/PR (если есть remote):** `git remote -v` пуст → стоп на локальном commit, сообщи юзеру. Есть remote → `git push -u origin <branch>` (git-guard не пустит main/force), затем PR через `gh` или REST API. Нет remote/не просили PR — только локальный commit.

8. Верни юзеру SHA коммита (и PR URL, если был).

## Принципы

- Никогда `git add .`/`-A`; никогда `--no-verify`; никогда force-push (git-guard дублирует).
- Pre-commit hook упал — фикси причину, не обходи.
- Не уверен в ручном прохождении — шаг 1 решает; «вроде проходил» не считается.
- Для соло-HTML-игры PR не обязателен — локального коммита достаточно, если юзер не просил remote.
