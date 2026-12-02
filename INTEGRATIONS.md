# INTEGRATIONS — NARALA PRIME DETAIL LISTING

## Inside the project

| Surface | Used? | Detail |
|---|---|---|
| `SpreadsheetApp` | yes | one workbook, one tab, read-only. `openById` on every call (no cache) |
| `HtmlService` | yes | single page `Index.html`, `setTitle`, viewport meta; no templating, no `include()`, no sandbox tricks |
| `google.script.run` | yes | the only client↔server channel: `listListings()`, `getListing(id)` |
| `LockService` | no | nothing to lock — no writes |
| `CacheService` / `PropertiesService` | no | no caching at all |
| `UrlFetchApp` | no | no outbound HTTP from Apps Script |
| `DriveApp` / `GmailApp` / `MailApp` / `CalendarApp` | no | photos are **links typed into the sheet**, never touched by code |
| Triggers | no | none installed |
| `console`/`Logger` | no | nothing logged |

## Outside the project (still part of the workflow)

| Dependency | Direction | Detail |
|---|---|---|
| Google Sheet `13Sh_…FGwU` | read | the real database; humans edit it directly |
| Google Drive folders | *link only* | 21 folders, one per listing, `anyone with link`; 184 files, 70 MB (173 jpg, 8 png, 3 mp4). Hyperlinked in column AE |
| WhatsApp | manual | `NARASI` (col AG) is copied to the clipboard and pasted into WhatsApp by a human; there is no WA API |
| Maps | link only | latitude/longitude text or a Maps URL in column S |
| Ad portals | manual | `TAYANG IKLAN` (col AF) is a hand-kept checklist of Instagram, Facebook, Rumah123, 99.co, Lamudi, OLX, Dotproperty, Trovit, Mitula, Nestoria, Co-brokering |
| `naralaprime.com` | link only | footer link injected by the client |

## Consequences for the migration

1. No secrets, no API keys, no webhooks, no cron to port. Nothing to re-authenticate.
2. Sheet → Postgres is a plain table copy (27 meaningful rows today).
3. Photo migration is small: 184 files / 70 MB, already grouped one folder per listing.
   Pulling them needs `drive.readonly` (already in the extraction token) plus the folder
   ids from column AE hyperlinks.
4. WhatsApp stays manual in v1 — copy-to-clipboard, exactly like today. A WA gateway is a
   separate decision, not a port.
5. Ad-portal status can stay a plain text/array column; no integration exists to preserve.
