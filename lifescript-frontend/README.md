# LifeScript frontend

The editor for LifeScript, a small language for planning a week. You write a plan, see mistakes underlined
while you type, and get a schedule from the backend.

Built with React, Vite, Tailwind and the Monaco editor. The language, the API and the scheduler live in the
backend: see `../lifescript-backend/README.md`.

## Running it

Requires Node.js 22.22.2+, 24.15+ or 26+ (what Vitest and jsdom support) and the backend running on
`http://localhost:8080` (in `../lifescript-backend`: `./mvnw spring-boot:run`, or `mvnw.cmd` on Windows).

```
npm install
npm run dev       # http://localhost:5173; /api is proxied to the backend
```

| Script                  | Does                                            |
| ----------------------- | ----------------------------------------------- |
| `npm run dev`           | start the dev server                            |
| `npm test`              | run the unit tests, rerunning on changes        |
| `npm run test:contract` | run the contract tests once (needs the backend) |
| `npm run test:all`      | run all tests once (needs the backend)          |
| `npm run lint`          | check the code with ESLint                      |
| `npm run format`        | format the code with Prettier                   |
| `npm run format:check`  | check the formatting without changing files     |
| `npm run build`         | build for production into `dist/`               |
| `npm run preview`       | serve the production build locally              |

## Tests

| Folder            | Contains                                                                            |
| ----------------- | ----------------------------------------------------------------------------------- |
| `tests/unit/`     | tests of single files, no backend needed; mirrors `src/`                            |
| `tests/contract/` | checks the frontend against the real backend, so a change on either side fails here |
| `tests/support/`  | shared test plans and backend setup                                                 |

The contract tests check the API responses the frontend reads, that the templates, snippets and cheat sheet
example are valid plans, that the landing page shows the week the backend really makes of its example, and
that the keywords match the backend's lexer (read from `../lifescript-backend`). They call the backend on
`http://localhost:8080` directly and stop with a clear error if it isn't running. Their plans start tomorrow
or later, because a period can't start in the past.

## What it does

- Highlights LifeScript, shows docs when you hover over a keyword, and offers context-aware autocomplete,
  snippets and Tidy up (Shift+Alt+F), which re-indents the plan.
- Checks the plan about 0.5 s after you stop typing (`/api/validate`): errors are underlined in the editor
  and listed below it; click one to jump to it. Where the backend suggests a fix, it is offered as a quick fix.
- Three views: **Plan** (the editor), **Calendar** (a week grid) and **Table**. Wide screens show two side by
  side, smaller ones one at a time.
- Schedules the plan (`/api/compile`) by itself while a schedule view is open: right away, or 1 s after you
  stop typing when the plan is visible too. While a newer schedule is on its way, it says "Updating…"; while
  the plan has errors or the request failed, the last schedule greys out. It shows notes, warnings, and tasks
  that couldn't be scheduled with a hint why. The algorithm (greedy, constraint-based or hybrid) is picked
  next to the Schedule button; a schedule that fits everything gets confetti.
- A cheat sheet of cards in the sidebar; its ⊕ buttons insert a snippet where it belongs in the plan.
- Accounts and saved plans: log in or sign up, open and delete plans in the Explorer, rename the open
  plan by clicking its title, save with Ctrl+S.
- Export: add the schedule to a calendar app (`.ics`) or print the Calendar or Table as a PDF.
- A landing page at `#about`, a guided tour on the first visit, and a light and a dark theme.

Validating, scheduling and saving a plan send the browser's time zone, so "today" and "now" are the user's,
not the server's.

## Layout

| Path                                               | Contains                                                                                                      |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `src/App.jsx`                                      | the page: toolbar, sidebar, the open views and the dialogs                                                    |
| `src/api/`                                         | the calls to the backend: `http.js` (CSRF header, errors), compiling, accounts, saved plans                   |
| `src/hooks/`                                       | state and side effects kept out of components: login, the open plan, validation, scheduling, printing, theme  |
| `src/components/sidebar/`                          | the activity bar with the Explorer (saved plans) and the cheat sheet                                          |
| `src/components/Editor.jsx`                        | the Monaco editor and its error markers                                                                       |
| `src/components/OutputPanel.jsx`                   | the list of errors under the editor                                                                           |
| `src/components/WeekGrid.jsx`, `ScheduleTable.jsx` | the Calendar and Table views                                                                                  |
| `src/components/ScheduleFrame.jsx`                 | around both views: messages for an empty plan, errors and pending updates                                     |
| `src/components/Print*.jsx`                        | the schedule laid out for paper                                                                               |
| `src/components/Template*.jsx`                     | the template cards and menu                                                                                   |
| `src/components/LandingPage.jsx`                   | the `#about` page; its content is in `src/landing.js`                                                         |
| `src/language/`                                    | LifeScript in the editor: keywords, highlighting, hover docs, autocomplete, formatting, quick fixes, snippets |
| `src/views.js`, `src/screen.js`                    | which views are open and how many fit the window                                                              |
| `src/calendarLayout.js`, `scheduleRows.js`         | turn a schedule into calendar blocks and table rows                                                           |
| `src/ics.js`                                       | the `.ics` calendar export                                                                                    |
| `src/tour.js`                                      | the steps of the guided tour                                                                                  |
| `src/templates.js`                                 | the starter plans                                                                                             |
| `src/diagnostics.js`                               | turns backend diagnostics into editor markers; builds the error shown when a request fails                    |
