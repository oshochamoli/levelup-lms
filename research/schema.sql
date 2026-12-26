-- LMS schema. Written for Postgres; also loads unchanged on SQLite 3.39+ (tested on 3.43).
-- SQLite only: run  PRAGMA foreign_keys = ON;  on every connection, or the references are ignored.
-- SQLite stores TIMESTAMPTZ as text and BOOLEAN as 0/1. Postgres may use JSONB for the *_json columns.
--
-- SEED RULES (the seed script must follow these)
--  * Content ids are stable slugs ('d4', 'q2', 'lab1'). Never renumber or reuse one.
--  * Upsert with  INSERT ... ON CONFLICT (...) DO UPDATE.  Never INSERT OR REPLACE, DELETE or TRUNCATE
--    on concepts, questions or labs: retire them with status='retired'.
--  * lesson_sections, lab_steps, concept_prereqs, concept_sources may be deleted and rewritten per parent.
--  * If a question's options or answer change meaning, retire it and add a new id.
--  * The seed script never writes learners, answers, mastery or lab_progress.
--  * One seed = one transaction.

CREATE TABLE IF NOT EXISTS concepts (
  id       TEXT PRIMARY KEY,
  role     TEXT NOT NULL CHECK (role IN ('dev','pm','pe')),
  level    TEXT NOT NULL CHECK (level IN ('rookie','beginner','intermediate','advanced')),
  kind     TEXT NOT NULL CHECK (kind IN ('concept','strategy','framework','skill','hard-skill')),
  title    TEXT NOT NULL,
  summary  TEXT NOT NULL,
  minutes  INTEGER NOT NULL CHECK (minutes > 0),
  weight   INTEGER NOT NULL CHECK (weight BETWEEN 1 AND 5),
  status   TEXT NOT NULL DEFAULT 'live' CHECK (status IN ('draft','live','retired')),
  UNIQUE (role, title)
);

CREATE TABLE IF NOT EXISTS concept_prereqs (
  concept_id TEXT NOT NULL REFERENCES concepts(id),
  needs_id   TEXT NOT NULL REFERENCES concepts(id),
  PRIMARY KEY (concept_id, needs_id),
  CHECK (concept_id <> needs_id)
);

CREATE TABLE IF NOT EXISTS lesson_sections (
  concept_id TEXT NOT NULL REFERENCES concepts(id),
  position   INTEGER NOT NULL,
  heading    TEXT NOT NULL,
  body       TEXT,
  code       TEXT,
  PRIMARY KEY (concept_id, position)
);

CREATE TABLE IF NOT EXISTS sources (
  url        TEXT PRIMARY KEY,
  title      TEXT NOT NULL,
  publisher  TEXT NOT NULL,
  licence    TEXT NOT NULL DEFAULT 'all-rights-reserved',
  checked_on TEXT
);

CREATE TABLE IF NOT EXISTS concept_sources (
  concept_id TEXT NOT NULL REFERENCES concepts(id),
  source_url TEXT NOT NULL REFERENCES sources(url),
  PRIMARY KEY (concept_id, source_url)
);

CREATE TABLE IF NOT EXISTS questions (
  id           TEXT PRIMARY KEY,
  concept_id   TEXT NOT NULL REFERENCES concepts(id),
  prompt       TEXT NOT NULL,
  options_json TEXT NOT NULL,            -- JSON array of strings
  answer       INTEGER NOT NULL CHECK (answer >= 0),  -- index into options
  why          TEXT NOT NULL,
  status       TEXT NOT NULL DEFAULT 'live' CHECK (status IN ('draft','live','retired'))
);

CREATE TABLE IF NOT EXISTS labs (
  id         TEXT PRIMARY KEY,
  concept_id TEXT NOT NULL REFERENCES concepts(id),
  title      TEXT NOT NULL,
  outcome    TEXT NOT NULL,
  minutes    INTEGER NOT NULL,
  status     TEXT NOT NULL DEFAULT 'live' CHECK (status IN ('draft','live','retired'))
);

CREATE TABLE IF NOT EXISTS lab_steps (
  lab_id       TEXT NOT NULL REFERENCES labs(id),
  position     INTEGER NOT NULL,
  title        TEXT NOT NULL,
  instruction  TEXT NOT NULL,
  code         TEXT,
  action       TEXT NOT NULL,            -- button label
  reply        TEXT,                     -- canned result shown after the action
  choices_json TEXT,
  correct      INTEGER,
  live         BOOLEAN NOT NULL DEFAULT FALSE,  -- TRUE: the app calls the real API (code lives in the app, not the DB)
  PRIMARY KEY (lab_id, position)
);

-- ---- learner data: written by the website only ----

CREATE TABLE IF NOT EXISTS learners (
  id         TEXT PRIMARY KEY,           -- random id made by the app; no personal details needed
  goal_role  TEXT NOT NULL CHECK (goal_role IN ('dev','pm','pe')),
  level      TEXT NOT NULL CHECK (level IN ('rookie','beginner','intermediate','advanced')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS answers (
  id          TEXT PRIMARY KEY,          -- made by the app, so a resend cannot count twice
  learner_id  TEXT NOT NULL REFERENCES learners(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions(id),
  chosen      INTEGER NOT NULL,
  is_correct  BOOLEAN NOT NULL,          -- stored as judged at the time
  answered_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS answers_by_learner ON answers (learner_id, answered_at);

CREATE TABLE IF NOT EXISTS mastery (
  learner_id TEXT NOT NULL REFERENCES learners(id) ON DELETE CASCADE,
  concept_id TEXT NOT NULL REFERENCES concepts(id),
  score      REAL NOT NULL CHECK (score BETWEEN 0 AND 1),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (learner_id, concept_id)
);

CREATE TABLE IF NOT EXISTS lab_progress (
  learner_id TEXT NOT NULL REFERENCES learners(id) ON DELETE CASCADE,
  lab_id     TEXT NOT NULL REFERENCES labs(id),
  steps_done INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (learner_id, lab_id)
);

-- ---- refresh history ----

CREATE TABLE IF NOT EXISTS refresh_runs (
  id          TEXT PRIMARY KEY,          -- e.g. '2026-12-26a'
  started_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  finished_at TIMESTAMPTZ,
  status      TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('running','seeded','no_change','failed','rejected')),
  added       INTEGER NOT NULL DEFAULT 0,
  updated     INTEGER NOT NULL DEFAULT 0,
  note        TEXT
);
