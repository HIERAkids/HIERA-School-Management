# Financial controls — implementation plan

## Operating process (proposed)
1. Each school's designated staff records every income/expense with date, category, PKR, payment method and a unique receipt/voucher reference.
2. For Halli when internet is unreliable: keep a numbered paper voucher list and share a daily summary through the approved private WhatsApp channel. Never share child data or confidential bank details. A designated person enters the records when connected and verifies voucher numbers to prevent duplicates.
3. School reviewer checks cash count/bank movements, receipt completeness and amounts. Return discrepancies with an explanation. Swiss oversight reviews monthly reconciliations.
4. Monthly close: compare opening balances, approved receipts/payments and closing balances against independently verified cash and bank statements. Review unresolved and returned entries. Production must lock closed periods and record adjustments rather than overwrite history.

## Production architecture backlog
- Authenticated API with server-enforced separate roles: school clerk, school reviewer and Swiss oversight. Prevent self-approval and cross-school access. Require distinct identities.
- Transaction table: UUID, school ID, date, category, type, integer paisa, payment channel, receipt reference, status, creator and server timestamps. Enforce unique school/reference and idempotency key; use database transactions.
- Audit table for append-only submission, approval, return, correction/reversal events and authorised actor. No destructive edits. Attachments stored privately and linked by opaque identifiers; validate type and size.
- Opening balances by school and cash/bank account, transfers without double counting, ledger reconciliation and period closure. Verify production totals and local accounting requirements.
- Offline mode: authenticated encrypted/device-protected queue, durable IDs, retry/backoff, duplicate prevention and explicit acknowledgement; test conflicts and device loss. Local demo storage is not an implementation of secure synchronisation.
- Backup and restore drills, data retention, consent/privacy review, least privilege and secure hosting. Real records, secrets and receipts must never be committed to GitHub (public repo).
- Reporting: school-level monthly reports plus Swiss consolidated view, Excel/PDF, Urdu localisation and authorised Google Drive/Sheets integration. Use synthetic data exclusively in public issues/tests.

## Review gates
Before real use: threat model, authorisation tests, independent reconciliation, data-protection review, receipt security, backup restore, field pilot with fictional data, owner approval. Current demonstration is not production accounting software; no authenticated or shared access and no upload functionality.
