Phase 5 pipeline. Параллельный multi-agent review изменений квеста.

## Что делать

1. Определи изменения: под git — `git diff <BASE_SHA>...HEAD --stat` (+ untracked); без git — список затронутых узлов/секций из плана. 0 изменений — abort «нечего ревьюить».

2. **Состав по масштабу** (review не скипается НИКОГДА — меняется глубина):
   - Содержательное изменение (новая ветка/механика/концовка) → `Agent(code-reviewer, …)` — полный multi-agent (quest-architect + quest-tester + lore-keeper + balance-designer + ux-reviewer, + art-director если тронут SVG).
   - Тривиальный дифф (правка опечатки в тексте, ≤ ~20 строк, без новых `go`/механик) → один `quest-architect` с тем же форматом severity-таблицы.

3. После возврата:
   - Покажи юзеру таблицу (P0/P1/P2).
   - P0 (битая ссылка, soft-lock, недостижимая концовка) → «фиксить через `/implement` или принять risk explicit».
   - Только P2 → «можно continue к `/verify`, P2 отложить в backlog».

## Принципы

- Не сглаживай выводы reviewer'ов, не делай свой review поверх.
- Не запускай review на пустых изменениях.
- **Конфликт reviewer'ов** (lore-keeper хочет один тон, ux — другой; architect vs balance) — не разрешай сам. AskUserQuestion с обеими позициями + твоей рекомендацией.
- **Scope drift:** reviewer нашёл проблему вне scope ветки → отдельной строкой + спроси юзера (`fix here / defer / отдельная задача`). Не расширяй молча.
