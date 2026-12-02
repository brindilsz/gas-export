# INVENTORY — NARALA PRIME DETAIL LISTING

Extracted 2026-11-22 from the live project via Apps Script API v1 (`refresh.py`), plus
Sheets API v4 and Drive API v3. Read-only snapshot; nothing in the source was modified.

## Project

| Fact | Value |
|---|---|
| GAS project | `1LWvyIdSaqthXDI9JrQXhaTUBMUS2gJDVW8U3ihuFF-XmymaczNVvcDAq` |
| Title | NARALA PRIME DETAIL LISTING |
| Runtime | V8, timezone `Asia/Jakarta`, `exceptionLogging: STACKDRIVER` |
| Declared OAuth scopes | `https://www.googleapis.com/auth/spreadsheets` |
| Files | 3 — `appsscript.json` (247 B), `Code.gs` (26 lines), `Index.html` (3.37 MB chars) |
| Product code | ~26 lines server + ~14 KB client (`Index.html` is 3.36 MB of it a base64 PNG logo at line 43; strip it and the page is 13.7 KB) |
| Deployments | 2 — version 6 (updated 2026-11-06) and an `@HEAD` test deployment |
| Web app entry | `…/macros/s/AKfycbyiMBUl5hBuTiyftxJ_4jtFSs-_yUktk2Dpsyg-MZyXyZV1NiCCdgN5EdsJZptooafn/exec` |
| Access model | `executeAs: USER_ACCESSING`, `access: ANYONE` — **any Google account with the URL can read every row**, and the script runs with that user's own Drive/Sheets token |
| Triggers | none (no installable, no clock, no onEdit) |
| Properties | none read or written |
| Writes | **none.** The app never writes to the sheet, Drive, Gmail or anywhere else |

## Workbook

| Tab | gid | Grid | Used |
|---|---|---|---|
| `Data Listing` | 0 | 998 × 47 | header row **2**, 100 numbered rows (27 populated) |
| `MASTER AGEN` | 144624676 | 1000 × 26 | 7 people + 2 admin emails, plus 2 note rows |

The app reads only `Data Listing`, columns A–AG (**33 of 35 headers**; `AH NO WA PEMBAWA
LISTING` and `AI KONTAK AGEN UNTUK NARASI WA` are never displayed).

## Data volumes (2026-11-22)

| Item | Count |
|---|---|
| Listing rows with a code | 100 (`NP-0001`…`NP-0100`, no gaps, no duplicates) |
| Listing rows with real content | **27** (rest are pre-numbered empty templates) |
| Rows with `NARASI` filled | 5 |
| Rows with photo-folder link | 21 |
| Photo folders in Drive | 21 (one per listing, `anyone with link` sharing) |
| Photo files | 184 — 173 `image/jpeg`, 8 `image/png`, 3 `video/mp4`; **70 MB total** |
| Agents in `MASTER AGEN` | 7 (all `AGEN`), 2 admin emails, 3 agents without an address; not read by the app at all, only used as a column-C dropdown source |

## Runtime behaviour

`listListings` duration observed in the process log: **47.9 s** for 27 populated rows.
`readNrl_` runs `getDisplayValues` + `getRichTextValues` + `getFormulas` over 33 columns ×
all used rows on **every** call, and both `listListings` and `getListing` call it — the
detail view re-reads the entire sheet. This is the strongest practical reason to replace
the app; a 27-row list should answer in milliseconds.

## Security findings

1. Web app is `ANYONE` + `USER_ACCESSING`: no login gate beyond having a Google account,
   and the URL is shareable. Rows contain owner names, owner phone numbers and internal
   fee percentages.
2. Spreadsheet is shared `anyone with link` (the shared URL in the ticket grants access to
   this same data without any account at all).
3. All 21 photo folders are `anyone with link`.
4. No `LockService`, no audit trail: with `USER_ACCESSING` every visitor could edit the
   sheet, and nothing records who read what.

None of this is a code bug — it is the deployment configuration. The replacement closes it
with real authentication and role-based access.
