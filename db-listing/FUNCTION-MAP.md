# FUNCTION-MAP — NARALA PRIME DETAIL LISTING

Complete surface: **4 server functions + 1 helper** in `Code.gs`, one client page in
`Index.html`. There is no POST handler, no API, no write path, no trigger.

## Server (`src/Code.gs`)

| Function | Called by | Behaviour |
|---|---|---|
| `doGet()` | browser GET on `/exec` | Renders `Index.html` via `HtmlService`, title `Narala Prime \| Detail Listing`, adds the viewport meta tag. No parameters, no routing, no auth check of its own. |
| `readNrl_()` (helper) | both public functions | Opens the spreadsheet by id, resolves tab `Data Listing`, throws `Tab Data Listing tidak ditemukan.` when missing. If `last < 3` returns `{headers:[],rows:[]}`. Else reads range `(row 2, col 1, last-1, 33)` three times — `getDisplayValues`, `getRichTextValues`, `getFormulas` — normalises header labels (`\s+`→space, trimmed, empty → `Kolom N`), and returns per row: `cells[33]`, the sheet `row` number, and `links[33]` (rich-text cell link + any run link + `=HYPERLINK("…")` formula match, deduped, `http(s)` only). Rows whose column B is blank are dropped. |
| `listListings()` | client `load()` | Returns `{updatedAt: ISO, items:[{id, marketing, location, type, price}]}` — a *projection*, not the full row: `id=B`, `marketing=C`, `location=R`(index 17), `type=U`(20), `price=L`(11). Every field stays a display **string**, prices included. |
| `getListing(id)` | client `select()` | Validates `id` is a non-empty string ≤ 100 chars (`Pilih nomor listing yang valid.`), case-insensitive exact match on column B. Throws `Listing tidak ditemukan. Klik Muat Ulang.` when absent and `Nomor listing duplikat. Perbaiki nomor di Data Listing terlebih dahulu.` when more than one row matches. Returns `{id, fields:[{label, value, links}], updatedAt}` with **all 33 columns**, in sheet order. |

Business rules that live server-side are only these three: listing code uniqueness,
listing code shape (≤100 chars, exact match), and "header row is 2, data starts at 3".

## Client (`src/Index.html`, ~13.7 KB of code after the embedded logo)

| Function | Role |
|---|---|
| `status(t)` | writes to `#status` (`role=status`, `aria-live=polite`) |
| `el(tag, cls, text)`, `anchor(text, url)` | DOM helpers; links get `target=_blank rel="noopener noreferrer"` |
| `safeURL(v)` | parses with `new URL`, allows `https:`/`http:` only — blocks `javascript:` and other schemes |
| `options()` | filter + `#picker` rebuild. **Defined twice**: the first version (line 9) filters on the free-text search box alone; the second (line 49) replaces it and adds the category filter. Only the second runs. |
| `clear()` | resets paper + hides actions |
| `load()` | `google.script.run.listListings()` with a `version` token so a stale response cannot overwrite a newer one; disables the picker and Reload button while in flight; status text `N listing tersedia. Pilih nomor listing.` |
| `select()` | `google.script.run.getListing(id)`; same version-token guard |
| `render(d)` | builds the A4 detail sheet. Five fixed groups over the 33 field indexes: Identitas & Pemilik `[0,1,2,3,4,5,6,7,19,20]`, Harga & Fee `[8,9,10,11,12,13,14]`, Lokasi `[15,16,17,18]`, Spesifikasi & Legalitas `[21..28]`, Keterangan & Pemasaran `[29,30,31,32]` (last group spans full width). Field 13 is labelled `(persentase)`, 14 `(nominal)` — the two `NILAI FEE` columns are disambiguated in the UI only. Any cell whose value or links are URLs gets a `Buka tautan` link (numbered when several). Footer: `Dokumen internal · Pemilik, kontak dan fee merupakan informasi tim.` |
| quick actions (inside `render`) | `📍 Google Maps` = first usable link in field 18, else the field-18 value as URL, else `google.com/maps/search/?api=1&query=` + field 18 or field 17. `Buka foto` = first usable link in field 30. |
| `#copy` handler | copies field 32 (`NARASI`) to the clipboard for pasting into WhatsApp; guards empty (`Narasi belum diisi di Data Listing kolom AG.`); falls back to a selected `<textarea>` when the clipboard API is blocked |
| `#print` handler | `window.print()` → dedicated `@page A4 portrait` stylesheet drops the chrome, keeps the detail sheet |
| header/footer IIFE (line 40–46) | injects the marketing hero (`NARALA PRIME`, "Premium Property & Investment", kicker `DATABASE LISTING · YOGYAKARTA & SEKITARNYA`, hero copy) and a footer link to `naralaprime.com` |
| category filter (line 46–51) | builds `#kategori` from the union of `type` values split on `[,;\n]`, then filters; both search box and category trigger `options()` |

Search semantics: lower-cased substring match, every whitespace-separated word must match
across `id + location + marketing + type` (AND of words, OR across the four fields).

## What the app does **not** do

No create/edit/delete, no photo upload, no fee or price computation (the sheet's own
formulas do that), no WhatsApp sending, no ad posting, no login, no roles, no audit, no
pagination, no export. All of that is done by hand in the spreadsheet today.
