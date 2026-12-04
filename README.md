# Mission AIR 1

Mission AIR 1 is a GATE 2027 study workspace with student accounts, original lessons,
adaptive practice, timed examination simulations, and persistent revision schedules.

## Start locally

Install Node.js 24 or newer. The server and tests use built-in Node.js modules and
need no npm dependencies. From the project directory, run:

```sh
cp .env.example .env
npm test
npm start
```

Open http://localhost:3000. You can start a guest workspace by saving a profile,
starting practice, or completing a lesson. Register with an email and passphrase
to attach that guest workspace to an account and recover it after sign-out.

The server creates the SQLite schema automatically. By default, the database is
at `data/study.sqlite`. Set `DB_PATH` to a persistent writable volume for
deployment. Keep its SQLite WAL files with the database and use SQLite's backup
mechanism for live backups. The application is designed for a single Node.js
process and a persistent disk. Do not use an ephemeral serverless filesystem.

## Model-backed instruction

Set `OPENAI_API_KEY` and `OPENAI_MODEL` on the server and restart. Use an
OpenAI Responses API-compatible model available to the account. The app sends
the selected educational context, recent mistakes, and the student's relevant
conversation to the provider with response storage disabled via `store:false`.
Do not enter personal identifying information in study questions or notes you
send to the tutor. The application does not send account email or passwords.
The assistant is instructed to diagnose, offer a hint, teach from a worked
example, and check understanding before recommending progression. Guided lesson
content and deterministic scoring do not depend on the provider.

## Deploy with HTTPS

Run `npm start` behind an HTTPS reverse proxy, configure `PUBLIC_ORIGIN` to the
exact external origin, and set `COOKIE_SECURE=1`. Forward the external host or
configure the external origin explicitly. Set `PORT` and `HOST` as needed.
Keep the SQLite volume private. Use application backups and set a proxy request
limit in addition to the per-process API rate limits. Only enable
`SOURCE_ARCHIVE` for a private preview handoff with a clean, tracked-source ZIP.

Passwords are salted and derived with scrypt, session cookies contain random
tokens whose digests are stored on the server, and student mutations authorize
through the session. The workspace stores student data and history as JSON
scoped to a student ID inside SQLite. The integration tests cover cross-account
isolation, CSRF origin checks, and persistence through logout and server restart.
Email verification, password recovery, federated sign-in, institutional roles,
and distributed operation require additional implementation before broad rollout.

## Educational coverage

- The official syllabus directory links to all 30 revised 2027 papers, General
  Aptitude, and the published XE, XH and XL sections. The original in-app
  library contains 15 lessons and worked examples. Its coverage is displayed
  separately from syllabus completion.
- The adaptive bank uses authored templates and deterministic keys. Recent
  performance, declared weaknesses, and reviews due influence the next set.
  The original questions are identified separately from the past papers.
- Full-length simulations transcribe 12 official GATE 2026 answer keys
  (CS1, CS2, DA, ME, CE1, CE2, EC, EE, CH, IN, MA, and PH). Students open the
  official master PDF alongside the response sheet. Simulations use official
  question numbering, a 180-minute timer, and exact integer thirds in scoring.
  Imported NAT ranges and Marks to All items are supported. Published keys are
  linked in reports. Worked solutions are included for original questions.
- The planner uses the daily budget, target date, recent attempts and scheduled
  recalls. Explicit time logs drive its activity charts. The revision queue
  uses expanding intervals, and incorrect attempts link to saved reports.
- The admissions page links to official sources. It omits cutoff-based
  predictions until verified data is available. The website provides official
  archive access without claiming unindexed PYQ years or historical trends.

## Remaining coverage

A primary preparation service needs complete course materials for all papers,
expert review of those materials, broader indexed PYQs, full coverage of
paper-specific optional sections in the simulator, verified admission datasets,
and a configured model with evaluation. The current build has text tutoring
when configured, browser read-aloud, a matrix lab and scientific calculator.
File/image tutoring, push reminders, a complete calendar, cohort rank
estimation, and an administration console are outside this build.

## Official references

- [IIT Madras GATE 2027 test papers and syllabus](https://gate2027.iitm.ac.in/exam_papers_and_syllabus)
- [IIT Madras GATE 2027 exam pattern](https://gate2027.iitm.ac.in/question_paper_pattern)
- [IIT Guwahati GATE 2026 master papers and answer keys](https://gate2026.iitg.ac.in/QPs-answer-keys.html)
