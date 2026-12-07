# InvoProof (open source)

A simple invoice generator that runs on your own computer. Add your clients, create invoices, and download them as PDFs.

- **No account, no login, no payments.** Just run it.
- **Your data stays on your machine** in a single SQLite file. Nothing is sent anywhere.
- **Nothing to set up:** no database server, no API keys, no environment variables.

> Want reviews, client payment confirmations, and a public portfolio too? That's the hosted version at [invoproof.com](https://www.invoproof.com).

## Features

- Clients: name, company, email, phone, address
- Invoices: line items (with qty and unit price, or a flat amount), subject, issue and due dates, PO number, USD or INR, tax rate, shipping and other fees, plus optional notes, terms, additional info, and contact details
- Two PDF templates, picked per invoice: **Minimal** (black and white, serif title) and **Classic** (green table and total box)
- Title as "Invoice" or "Pro forma invoice" (Classic shows an "Estimated total" for pro forma)
- Automatic invoice numbering (`INV-2026-001`, `INV-2026-002`, …)
- One-click PDF download
- Settings for your name, business, address, logo (PNG/JPEG) and bank/payment details, shown on every PDF, plus a default currency, template and tax rate

## Requirements

- [Node.js](https://nodejs.org) **22.13 or newer** (it uses Node's built-in SQLite)

## Run it

```bash
git clone https://github.com/lmas3009/invoproof-oss.git
cd invoproof-oss
npm install
npm run build
npm start
```

Open **http://127.0.0.1:3000**. Start in **Settings** to add your details, then add a client and create your first invoice.

For development with hot reload, use `npm run dev` instead of build + start.

## Your data

Everything is stored in `data/invoproof.db`, created automatically on first run.

- **Back up:** copy that file (with the app stopped).
- **Move to another computer:** copy the file into the same place there.
- **Use a different location:** set `INVOPROOF_DB_PATH`, e.g. `INVOPROOF_DB_PATH=/path/to/invoices.db npm start`.

The `data/` folder is gitignored, so your invoices are never committed by accident.

## Privacy and security

There's no login, so the app relies on being reachable **only from your own computer**. `npm run dev` and `npm start` listen on `127.0.0.1`, which other devices on your network can't connect to.

**Don't** expose it to the internet or your local network (for example by changing `-H 127.0.0.1` to `0.0.0.0`, port-forwarding, or a tunnel). Anyone who can reach it can read and change all your invoices.

## Tech

[Next.js 16](https://nextjs.org) (App Router, server actions), React 19, Tailwind CSS v4, `node:sqlite`, and [@react-pdf/renderer](https://react-pdf.org) for PDFs, generated in your browser.

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

[MIT](./LICENSE)
