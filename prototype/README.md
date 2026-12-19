# HIERA School Management

Prototype for daily income and expense reporting at Al-Hoda Public School (Halli) and Al-Hoda Hearing & Speech Center (Abbottabad).

**Demonstration only. Never enter real financial, child, staff, donor, bank or receipt data into this public project or browser demo.** There is no authentication or secure database yet.

## Run locally
Requires Node.js 18+ for tests and Python 3 for the local web server.
```sh
node --test tests/ledger.test.mjs
python3 -m http.server 8000 --bind 127.0.0.1
```
Open http://127.0.0.1:8000/ . No external libraries or remote services are required. Do not open the HTML directly as ES modules need an HTTP origin.

## What works
- Enter PKR income and expenses separately for Halli and Abbottabad HSC, with receipt reference and payment method.
- Submit, approve or return entries in a simulated workflow. Approval is not secure; this only demonstrates the intended experience.
- Monthly approved income, expenses, net movement, opening and closing balance; pending items displayed separately. Opening balances start at zero in the demo; production must use verified opening balances.
- Daily WhatsApp-ready totals for each school, CSV export and browser-local persistence. No WhatsApp message is sent automatically.
- Fictional example transactions and automated ledger tests.

## Next steps
See existing issues #1–#6. Production needs server-side roles and school isolation, database, immutable audit logs, authenticated receipt storage, offline queue/synchronisation, reconciliation, backups, and security and privacy review. Do not deploy the demo for real data collection. English/Urdu localisation and PDF/Excel reports are planned. See docs/controls.md.
