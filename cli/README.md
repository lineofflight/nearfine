# Near Fine CLI

A zero-dependency Python 3 script that searches Near Fine from the terminal via `GET https://nearfine.com/api/v3/search`. No API key or third-party packages are needed.

## Install

Copy `nearfine` somewhere on your `PATH`:

```bash
curl -fsSL https://raw.githubusercontent.com/lineofflight/nearfine/main/cli/nearfine -o ~/.local/bin/nearfine
chmod +x ~/.local/bin/nearfine
```

Or run it directly from a clone of this repository:

```bash
./cli/nearfine 9780141439518 --country GB
```

## Usage

```text
nearfine <query>... [--country CODE] [--seller NAME ...] [--limit N] [--json]
```

### Flags

- `-c`, `--country`: Buyer country as an ISO 3166-1 alpha-2 code (default: `US`).
- `-s`, `--seller`: Filter to matching booksellers. Repeatable (`--seller abe --seller ebay`).
- `-l`, `--limit`: Maximum number of offers to print; `0` prints all (default: `15`).
- `--json`: Output the raw JSON response from `/api/v3/search`.

### Examples

Search an ISBN for delivery to the UK:

```bash
nearfine 9780141439518 --country GB
```

Search by title and edition criteria:

```bash
nearfine "Wolf Hall first edition signed" --country US --limit 10
```

Filter to specific booksellers and pipe JSON to `jq`:

```bash
nearfine "Middlemarch under £10" --country GB --seller abe --json | jq '.offers[:5]'
```

## Notes

- Responses typically take a few seconds because Near Fine queries live booksellers in parallel.
- Offers without a published shipping cost appear with `(+ shipping)`.
- Prices shown are booksellers' current asking prices, not completed sale prices.
- Rate limit: 60 requests per minute and 500 searches per day per IP.
