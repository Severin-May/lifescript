# LifeScript

LifeScript is a small language for planning a week. A plan says when you are available, how your energy changes
during the day, your routines and appointments, and the tasks you need to get done. The editor checks the plan
while you type, and the backend schedules the tasks into your free time.

```
task: write_report
    duration: 2h
    priority: high
    effort: high
    deadline: 2027-01-15 17:00
```

This repository holds the implementation of the master's thesis *LifeScript: A Domain-Specific Language for
Personal Productivity Planning*.

| Folder | Contains | Built with |
|---|---|---|
| [`lifescript-backend`](lifescript-backend/README.md) | the grammar, the compiler and its error messages, three schedulers (greedy, constraint-based, hybrid), accounts and saved plans, the REST API | Java 17, Spring Boot, ANTLR, Choco, PostgreSQL |
| [`lifescript-frontend`](lifescript-frontend/README.md) | the editor: highlighting, live checking, autocomplete, quick fixes, calendar and table views, PDF and calendar export | React, Vite, Tailwind, Monaco |

The full language reference and the API are in the backend's README; the scripts and tests of the editor are in
the frontend's.

## Requirements

- JDK 17 or newer (Maven is not needed; the wrapper downloads it)
- Docker, running (for the database and for some backend tests)
- Node.js 22.22.2+, 24.15+ or 26+

## Running the app

Two terminals, from the repository root. On Windows, use `mvnw.cmd` instead of `./mvnw`.

```
# terminal 1: database and backend
cd lifescript-backend
docker compose up -d        # PostgreSQL; its data is kept in the Docker volume lifescript-data
./mvnw spring-boot:run      # the API on http://localhost:8080
```

```
# terminal 2: editor
cd lifescript-frontend
npm install                 # first time only
npm run dev                 # open http://localhost:5173
```

The editor forwards `/api` to the backend on port 8080, so start the backend first. If port 5173 is taken, Vite
uses the next free one and prints it.

To stop: `Ctrl+C` in both terminals, then `docker compose stop` in `lifescript-backend`
(`docker compose down -v` would also delete the saved plans and accounts).

## Running the tests

```
cd lifescript-backend
./mvnw test                 # needs Docker
```

```
cd lifescript-frontend
npm run test:all            # needs the backend running
```

The frontend's contract tests run its code on real backend responses and compare its keywords with the
backend's grammar, so the two folders must stay side by side under these names.
