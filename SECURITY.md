# Security

## Reporting a vulnerability

Please don't open a public issue for security problems. Use GitHub's
[private vulnerability reporting](../../security/advisories/new) for this repository instead.

## Security model

InvoProof (open source) is a single-user app **with no login**. It's designed to be reachable only from the computer it runs on:

- `npm run dev` and `npm start` bind to `127.0.0.1`, so other devices can't connect.
- No third-party scripts or network requests. A strict Content-Security-Policy is set in `next.config.ts`.
- All data is in a local SQLite file (`data/invoproof.db`), and every query is parameterized.

If you expose the app beyond `127.0.0.1` (binding to `0.0.0.0`, port-forwarding, tunnels, or a public server), **anyone who can reach it can read and change all of your data.** That's outside the supported setup.

Things we'd consider vulnerabilities: a way to reach the app from another machine in the default setup, SQL injection, script injection through invoice or client fields, or a malicious web page being able to change your data while the app runs locally.
