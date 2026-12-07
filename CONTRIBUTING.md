# Contributing

Thanks for helping out! Bug reports, fixes, and small features are welcome.

- **Bugs and ideas:** open an issue.
- **Pull requests:** keep them focused. For anything bigger than a small fix, open an issue first so we can agree on the approach.

The goal of this project is to stay a **simple, local, zero-setup invoice generator**. Changes that add accounts, external services, or required configuration are out of scope.

## Setup

```bash
npm install
npm run dev     # http://127.0.0.1:3000
```

Before opening a PR:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## How the code is laid out

```
src/lib/db.ts        SQLite connection + schema (node:sqlite)
src/lib/data.ts      all queries — the only place SQL lives
src/app/actions/     server actions: validate input, call data.ts, revalidate
src/app/(app)/       pages: invoices, clients, settings
src/components/      forms, PDF template (InvoicePDF), PDF download button
```

## Conventions

- **SQL only in `src/lib/data.ts`.** Always use `?` placeholders. Never build SQL by concatenating strings.
- **Validate in server actions.** They're HTTP endpoints, so check types, lengths, and ranges with the helpers in `src/app/actions/validate.ts`, even if the form already did.
- **Schema changes must work on existing databases.** `db.ts` runs on every start against databases users already have. Add new tables with `create table if not exists`. To add a column, check `pragma table_info(...)` and then `alter table ... add column`. Never edit an existing `create table` and expect old databases to change.
- **Multi-statement writes use `transaction()`** from `db.ts`.
- **Keep it local.** Don't add third-party scripts, analytics, or network calls, and don't change the `127.0.0.1` binding in `package.json`.
- Brand colors are Tailwind tokens in `src/app/globals.css` (`bg-brand`, `text-brand`, …).

## License

By contributing, you agree your contributions are licensed under the [MIT License](./LICENSE).
