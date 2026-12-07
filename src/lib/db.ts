// Local SQLite database using Node's built-in `node:sqlite` (Node 22.13+).
// Server-only: imported by server components and server actions, never by
// client components.
//
// The database is a single file, created on first use:
//   data/invoproof.db   (override with INVOPROOF_DB_PATH)
// Back it up by copying that file.

import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import path from 'node:path'

const DB_PATH = process.env.INVOPROOF_DB_PATH || path.join(process.cwd(), 'data', 'invoproof.db')

// Each statement is idempotent so this runs safely on every startup. When
// adding a column later, append an `alter table` guarded by a check against
// `pragma table_info` — never edit an existing `create table` in place, since
// existing databases won't pick that change up.
const SCHEMA = `
create table if not exists settings (
  id               integer primary key check (id = 1),
  name             text not null default '',
  business_name    text not null default '',
  email            text not null default '',
  phone            text not null default '',
  address          text not null default '',
  default_currency text not null default 'USD'
);
insert or ignore into settings (id) values (1);

create table if not exists clients (
  id         text primary key,
  name       text not null,
  company    text not null default '',
  email      text not null default '',
  address    text not null default '',
  created_at text not null default (datetime('now'))
);

create table if not exists invoices (
  id                   text primary key,
  client_id            text not null references clients(id) on delete restrict,
  invoice_number       text not null,
  subject              text,
  issue_date           text not null,
  due_date             text,
  currency             text not null default 'USD',
  notes                text,
  terms_and_conditions text,
  additional_info      text,
  contact_details      text,
  total_amount         real not null default 0,
  created_at           text not null default (datetime('now')),
  updated_at           text not null default (datetime('now'))
);

create table if not exists invoice_items (
  id          integer primary key autoincrement,
  invoice_id  text not null references invoices(id) on delete cascade,
  position    integer not null,
  description text not null,
  quantity    real not null,
  unit_price  real not null,
  amount      real not null
);
create index if not exists invoice_items_by_invoice on invoice_items(invoice_id, position);
`

// Columns added after the first release. Existing databases get them via
// `alter table` on startup; append new entries here, never remove or reorder.
const ADDED_COLUMNS: Record<string, [column: string, definition: string][]> = {
  settings: [
    ['logo', "text not null default ''"], // data:image/png|jpeg;base64,…
    ['bank_name', "text not null default ''"],
    ['account_name', "text not null default ''"],
    ['account_number', "text not null default ''"],
    ['swift_bic', "text not null default ''"],
    ['routing_code', "text not null default ''"], // IFSC / routing / sort code
    ['default_template', "text not null default 'minimal'"],
    ['default_tax_rate', 'real not null default 0'],
  ],
  clients: [['phone', "text not null default ''"]],
  invoices: [
    ['template', "text not null default 'minimal'"], // minimal | classic
    ['title', "text not null default 'invoice'"], // invoice | proforma
    ['po_number', 'text'],
    ['tax_rate', 'real not null default 0'], // percent, e.g. 10 = 10%
    ['shipping_fee', 'real not null default 0'],
    ['other_fee', 'real not null default 0'],
  ],
}

function addMissingColumns(db: DatabaseSync) {
  for (const [table, columns] of Object.entries(ADDED_COLUMNS)) {
    const existing = new Set(
      (db.prepare(`pragma table_info(${table})`).all() as { name: string }[]).map((c) => c.name)
    )
    for (const [column, definition] of columns) {
      if (!existing.has(column)) db.exec(`alter table ${table} add column ${column} ${definition}`)
    }
  }
}

function open(): DatabaseSync {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true })
  const db = new DatabaseSync(DB_PATH)
  db.exec('pragma journal_mode = wal; pragma foreign_keys = on; pragma busy_timeout = 5000;')
  db.exec(SCHEMA)
  addMissingColumns(db)
  return db
}

// Reuse one connection per server process. In development Next.js re-evaluates
// modules on every change, so keep it on globalThis rather than module scope.
const globalForDb = globalThis as unknown as { __invoproofDb?: DatabaseSync }

export function getDb(): DatabaseSync {
  if (!globalForDb.__invoproofDb) globalForDb.__invoproofDb = open()
  return globalForDb.__invoproofDb
}

/** Runs fn inside a transaction; rolls back if it throws. */
export function transaction<T>(fn: (db: DatabaseSync) => T): T {
  const db = getDb()
  db.exec('begin')
  try {
    const result = fn(db)
    db.exec('commit')
    return result
  } catch (err) {
    db.exec('rollback')
    throw err
  }
}
