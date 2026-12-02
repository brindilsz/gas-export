# DATA-MAP — DATABASE LISTING NARALA PRIME

Tab `Data Listing`, header row **2**, data from row **3**, 100 numbered rows (27 filled).
Read width by the app: **33 columns (A–AG)**. Sheet declares 47 grid columns.

Column letters are 0-based indexes in the API payload — `index` below is what
`getListing().fields[i]` uses, and the client hard-codes those indexes in its groups.

## Columns

| idx | col | Header (row 2) | Kind | Values / validation | Filled | Notes |
|---|---|---|---|---|---|---|
| 0 | A | `NO` | int serial | 1…100 | 100 | plain counter, not identity |
| 1 | B | `NOMOR LISTING` | **key** | `NP-\d{4}` | 100 | `NP-0001`…`NP-0100`, no gaps, no duplicates. App matches this case-insensitively and rejects duplicates |
| 2 | C | `NAMA PEMBAWA LISTING` | text | dropdown `MASTER AGEN!A2:A1000` | 27 | mislabelled: holds the **marketing/agent name** (`SYAHRAINI`, `DEDI`, `KIKI`, `GALANG`) |
| 3 | D | `NAMA OWNER ATAU A1/AGEN` | text | free | 26 | the counterparty's name (`PAK CAHYO`, `BU TRIS`) |
| 4 | E | `OWNER/AGEN` | enum | `OWNER`, `AGEN` | 27 | is column D the owner or a co-broker? |
| 5 | F | `NO TELP` | text | free, leading zero significant | 25 | counterparty phone |
| 6 | G | `VERIFIKASI ADMIN` | enum | `BELUM`, `SUDAH ` (trailing space in source) | 19 | |
| 7 | H | `PEMBAWA LISTING` | enum | `IN-HOUSE`, `FREELANCE` | 27 | mislabelled pair with column C: this one is the *relationship*, C is the *person* |
| 8 | I | `NEGO TIDAK NEGO TERIMA BERSIH` | enum | `NEGO`, `TIDAK NEGO`, `TERIMA BERSIH` | 27 | price negotiation stance |
| 9 | J | `LUAS TANAH / UNIT` | number | free | 27 | for a built property this is the **unit count** (`1`), for land the m² |
| 10 | K | `HARGA PER METER / UNIT` | number (IDR) | free | 26 | |
| 11 | L | `HARGA TOTAL` | **formula** `=J*K` | 100 cells, `0` when empty | 27 non-zero | displayed as the price everywhere; a fee is a % of it |
| 12 | M | `PAJAK DAN NOTARIS` | enum | `YA`, `TIDAK` | 26 | is tax/notary included in the quoted price? |
| 13 | N | `NILAI FEE` | number (rate) | `0.02`, `0.025`, `0.05` observed | 27 | **percentage**, whole-number fractions. Labelled `(persentase)` by the UI |
| 14 | O | `NILAI FEE` | **formula** `=L*N` | 100 cells, `0` when empty | 27 non-zero | **nominal** rupiah. Labelled `(nominal)` by the UI |
| 15 | P | `LOKASI PROVINSI` | enum | `DIY`, `JATENG`, `JABAR`, `JATIM`, `BALI`, `DKI` | 27 | observed: `DIY` only |
| 16 | Q | `LOKASI KABUPATEN` | enum | `SLEMAN`, `KOTA YOGYA`, `BANTUL`, `KULON PROGO`, `WONOSARI` | 27 | `WONOSARI` is a *kecamatan* inside Gunungkidul — inconsistent level |
| 17 | R | `ALAMAT LOKASI` | text | free (address or lat/long text) | 26 | |
| 18 | S | `ALAMAT LINK GOOGLE MAP` | URL-ish | hyperlink cell, or bare lat/long | 23 | app: first link → button, else the text is used as a maps query |
| 19 | T | `JUAL/SEWA` | enum | `JUAL`, `SEWA`, `KERJASAMA` | 27 | |
| 20 | U | `FUNGSI TANAH/ BANG` | enum (multi in practice) | `TANAH KOSONG`, `RUMAH TINGGAL`, `RUKO`, `KOS`, `GUDANG`, `APARTEMEN`, `HOTEL`, `TOKO`, `VILLA` | 27 | data uses comma-joined combos (`TANAH KOSONG, GUDANG`) → the client splits on `[,;\n]` to build categories |
| 21 | V | `LANTAI 1 LANTAI 2` | text | dropdown `Lantai 1..4` | 10 | dirty: values `2`, `2'`. Intended meaning unclear — floor count? |
| 22 | W | `LEGALITAS` | enum | `SHM`, `SHGB`, `Leter C` | 27 | |
| 23 | X | `STATUS TANAH` | enum | `PEKARANGAN`, `SAWAH`, `NON PERTANIAN` | 27 | observed `PEKARANGAN`, `SAWAH` |
| 24 | Y | `LUAS TANAH M2` | number | free | 27 | duplicate of J for land, distinct for buildings |
| 25 | Z | `LUAS BANGUNAN M2` | number | free, `-` used as empty | 18 | |
| 26 | AA | `LEBAR DEPAN M` | number | free | 20 | frontage |
| 27 | AB | `SPESIFIKASI RUANG` | text (multiline) | `KAMAR TIDUR n⇤KAMAR MANDI n⇤…`, `-` | 23 | free text, no schema |
| 28 | AC | `DEKAT LOKASI SEKITAR` | text | free | 26 | landmarks |
| 29 | AD | `KETERANGAN` | text | free | 1 | almost unused |
| 30 | AE | `FOTO LOKASI` | text + **hyperlink** | cell text is the listing code (`NH-0001`), the value is a Drive folder link | 21 | app takes the link only (`Buka foto`) |
| 31 | AF | `TAYANG IKLAN` | enum (multi) | `Instagram`, `Facebook`, `Rumah123`, `99.co`, `Lamudi`, `OLX`, `Dotproperty`, `Trovit`, `Mitula`, `Nestoria`, `Co-brokering` | 6 | where the listing has been advertised |
| 32 | AG | `NARASI` | text (long, WA-formatted) | free, `*bold*` WhatsApp markup | **5** | copied to clipboard by the app |
| 33 | AH | `NO WA PEMBAWA LISTING` | text | `08151670009` | 27 | **not shown by the app** |
| 34 | AI | `KONTAK AGEN UNTUK NARASI WA` | text (multiline) | sign-off block | 27 | **not shown by the app** |

## Derived / semantic model

- `HARGA TOTAL = LUAS × HARGA PER M²/UNIT` — always, no exceptions in the 27 rows.
- `NILAI FEE (nominal) = HARGA TOTAL × NILAI FEE (rate)` — always. Rates in use:
  `0.025` (23 rows), `0.02` (3), `0.05` (1).
- Both are sheet formulas, so the app never computes money — it renders text.
- The app's projection for search (`listListings`) is `B, C, R, U, L` and nothing else.
- The app renders **all 33 columns in sheet order** in five fixed groups; reordering the
  sheet silently reshuffles the detail page (indexes are hard-coded).

## MASTER AGEN tab

| col | Header | Content |
|---|---|---|
| A–D | `NAMA MARKETING`, `EMAIL AGEN`, `HAK AKSES`, `STATUS` | 7 people, `HAK AKSES` ∈ `AGEN`/`ADMIN`, `STATUS` = `AKTIF` |
| E–H | `NO WA AGEN`, `EMAIL ADMIN`, `HAK AKSES`, `STATUS` | second, unnormalised block: 2 admins (`putri00haya@gmail.com`, `terobosanbaruindonesia@gmail.com`) |

Rows 11–12 are notes, not data: "Isi email agen pada kolom B di baris nama masing-masing,
lalu ubah STATUS menjadi AKTIF." and "Master akses belum terhubung ke aplikasi. Pembatasan
data memerlukan pembaruan Apps Script." Several agents have no email. This tab is the only
role/identity source in the whole system, and the GAS page never reads it (only column C's
dropdown points at it).

**Since 2026-12-01 the app owns this tab** (ADR-0017): admins manage users, roles and
access codes on the *Pengguna* page, and `backend/import.py` is now migration-only. Editing
`MASTER AGEN` after go-live changes nothing until someone re-imports.

## Data quality (2026-11-22)

- 73 of 100 pre-numbered rows are empty templates (`HARGA TOTAL` / `NILAI FEE` show `0`).
- `NH-####` appears in 2 `NARASI` blocks and in 2 `FOTO LOKASI` cells, while every
  `NOMOR LISTING` is `NP-####` — two code schemes in circulation.
- `V` (floor) and `AB`/`AC` have free text where a dropdown exists; `AB`/`AC` also carry
  values that belong in neighbouring columns in a few rows (`SD Bias Giwangan`,
  a stray `DIY`), i.e. past misaligned pastes.
- `Z`, `AA`, `AB` use `-` as the empty marker, so "empty" is three different things.
