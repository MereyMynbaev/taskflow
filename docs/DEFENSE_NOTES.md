# Шпаргалка к защите (5–7 минут)

**Тема:** фронтенд модуля тестирования и экспериментальной оценки FRL-архитектуры (федеративное обучение с подкреплением для управления светофорами) — по теме магистерской диссертации. Бэкенд (Python + PyTorch + SUMO/TraCI) заменён mock REST API с тем же контрактом, цифры в приложении синтетические.

## План демонстрации (≈3 мин)
1. `npm install && npm run dev` → на странице входа кнопки **Admin / Researcher / Viewer**.
2. **Overview** (Researcher) — сравнение fixed-time / independent DQN / FRL: среднее время ожидания ± 95% ДИ (усы на графике), кривые обучения, таблица частоты агрегации FedAvg. Фильтр «Peak demand».
3. **Experiments** → *Bologna · fixed-time · directional* (Draft) → **Start 5 runs** → вкладка *Runs*: прогресс в реальном времени (polling 2 с); по завершении — метрики с ДИ и +уведомления в колокольчике (связь независимых модулей).
4. Эксперимент с упавшим seed → **Retry** (optimistic update). Вкладка *Validation checks* — проверки входных данных, обмена обновлениями, допустимости действий, расчёта метрик (как в ИПР).
5. **Settings → Network simulation** 80% → скелетоны, ошибки, «Try again», откат действия. Вернуть 0%.
6. **Admin** (войти как Admin) — смена роли, отключение сценария (он пропадает из формы нового эксперимента), журнал аудита.
7. **Viewer** — нет ссылки Admin и кнопок запуска, `/admin` → «Access denied (403)».
8. Терминал: `npm test` (26 тестов), `npm run lint` (границы архитектуры).

## Ключевые тезисы (≈2–3 мин)
- **Feature-based**: 6 модулей в `src/features` (auth, dashboard, experiments, notifications, settings, admin), у каждого `api / model / hooks / ui / containers` и публичный `index.ts`.
- **Правило зависимостей** `app → features → core → shared`; фича не импортирует другую фичу — проверяет ESLint.
- **Container/Presenter**: `ui/` — чистые компоненты, `containers/` — подключение через хуки-фасады (`useExperimentDetails`, `useAdmin`…).
- **Redux Toolkit** — доменное состояние (7 слайсов), **Context API** — тема и права доступа (`useCan`).
- **DI**: `HttpClient` → `FetchHttpClient` (будущий Python API) или `MockHttpClient`; выбор в `app/services.ts`, внедрение через `thunk.extraArgument`.
- **Асинхронность**: статусы `idle/loading/succeeded/failed`; optimistic update + rollback (runs, админка); тихий polling; `condition` против дублей; `requestId` против устаревших ответов.
- **Связь модулей**: `app/listeners.ts` (Mediator): runs → notifications + dashboard; admin → каталог сценариев experiments; 401 → signOut.
- **Роли**: политика в `app/AccessBridge.tsx`, маршрут защищён `RequireRole`, сервер отвечает 403 — UI не единственная защита.
- **Статистика**: `shared/lib/stats.ts` — среднее, выборочное СКО, 95% ДИ по t-Стьюденту (df = n − 1), ≥ 5 запусков, как в протоколе диссертации.

## Вероятные вопросы
- **Как это связано с диссертацией?** Это интерфейс программного модуля оценки: конфигурация эксперимента, запуск серий, проверки, сравнение методов с ДИ. Контракт REST готов для подключения Python/SUMO-модуля.
- **Почему не Streamlit/Dash на Python?** Быстрее, но UI связан с процессом обучения, нет ролей, модульности, optimistic-обновлений.
- **Почему не только Context?** Перерисовывает всех потребителей, нет async-модели и middleware.
- **Сравнение с альтернативой?** Layer-by-type — фича размазана по папкам; Angular — DI «из коробки», здесь сделан вручную; микрофронтенды — избыточно для одной команды.
- **Проблемы масштабирования?** Рост `listeners.ts` (решение: `register()` от каждой фичи), boilerplate thunks (RTK Query), polling длинных симуляций (WebSocket/SSE), большие объёмы прогонов (агрегация на сервере, пагинация).
- **Как добавить фичу?** Папка с подслоями → reducer в `store.ts` → маршрут в `router.tsx` → имя в `FEATURES` в `eslint.config.js`.
