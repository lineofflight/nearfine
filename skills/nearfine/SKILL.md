---
name: nearfine
description: Search 180+ booksellers across 50+ countries for new, used, rare, ebook and audiobook copies of a book via Near Fine's MCP server or JSON API, and manage stock and price alerts.
---

# Near Fine

Near Fine is a book search site covering 180+ booksellers and platforms across 50+ countries: marketplaces (AbeBooks, eBay, Booklooker, Buchfreund, Vinted), national and independent bookshops, publishers' own shops, and Apple Books and Google Play Books.

Always determine the buyer's country (ISO 3166-1 alpha-2, e.g. `GB`, `US`, `NL`, `DE`) before searching. Country decides which booksellers are queried, what ships there, and which currency totals are converted into. If omitted, Near Fine defaults to `US`.

## MCP server

Endpoint: `https://nearfine.com/mcp` (Streamable HTTP, stateless, JSON responses). Searching needs no account or API key.

### Tools

- `search_books(query, country?, seller?)`: Searches every bookseller serving the buyer's country. Returns offers sorted cheapest first (offers with unpublished foreign shipping appear after known totals), omitting offers with `match < 0.5` (counted in `doubtful`), plus `cover`, `criteria`, `sources`, `amazon_url` and `search_url`. If signed in with the `favourites` scope, marks the user's favourite booksellers with `favourite: true` without changing the sort order; mention when a favourite has a copy and how it compares, rather than silently preferring it.
- `list_sources(country?)`: Lists the live booksellers serving a country (or all countries if omitted).
- `set_alert(query, country)`: Creates an alert watching a search for six months, checked daily. Emails the user when a new listing matches everything in the query (including price caps and edition attributes). Pro alerts keep watching after a find. Requires OAuth sign-in (`alerts` scope). Five alerts are free.
- `list_alerts()`: Lists the signed-in user's alerts and what each has found. Requires OAuth.
- `cancel_alert(id)`: Cancels one of the signed-in user's alerts. Requires OAuth.
- `send_feedback(message, email?, query?, search_url?)`: Emails feedback to Near Fine (up to 4,000 characters). Requires OAuth. Only call when the user asks to send feedback or agrees when offered; show them the exact message first and include no personal details beyond an email address they choose to give.

## Direct HTTP fallback (curl)

When the MCP server is not connected, query the aggregated search endpoint directly. No API key is needed (60 requests/minute and 500 searches/day per IP). Expect a response in a few seconds.

```bash
curl -sG "https://nearfine.com/api/v3/search" \
  --data-urlencode "query=9780141439518" \
  --data-urlencode "country=GB"
```

Filter to specific booksellers by repeating `seller`:

```bash
curl -sG "https://nearfine.com/api/v3/search" \
  --data-urlencode "query=Middlemarch under £10" \
  --data-urlencode "country=GB" \
  --data-urlencode "seller=abe" \
  --data-urlencode "seller=world of books"
```

List the catalogues serving a country:

```bash
curl -sG "https://nearfine.com/api/v2/setup" --data-urlencode "country=GB"
```

Note that alerts cannot be created over the REST API. Point the user to the `search_url` returned in the search response, where they can choose "Alert me" on the website.

## Query criteria

Queries can include constraints alongside the ISBN or title and author. Near Fine strips them before sending keywords to booksellers and reports what it parsed in `criteria` (`keywords`, `max_price`, `attributes`, `format`, `summary`):

- Price caps: `under $40`, `below 25 GBP`, `max 30 €`, `< 50`. When no currency is named, the buyer's currency is assumed. Offers whose price plus known shipping exceeds the cap are omitted; unpublished shipping counts as 0.
- Edition and binding attributes: `first edition` (also `1st ed.`, `first printing`, `1st/1st`), `signed`, `dust jacket`, `hardcover`, `paperback`.
- Formats: `ebook`, `audiobook`. Asking for a format leaves out offers in other formats. Ebooks and audiobooks have `shipping: 0` and are shown only from stores serving the buyer's country.
- Escaping title words: Words in title case before another capitalised word (`Hardcover Heaven`) and phrases in double quotes stay part of the title instead of being parsed as criteria.

## Filtering with `seller`

Pass `seller` (repeatable in both `search_books` and `/api/v3/search`) to narrow results to particular booksellers:

- Substrings match every seller containing them: `abe` matches all AbeBooks sites; `ebay` matches all eBay sites.
- A full seller name matches that seller alone.
- Shops whose own name is in another script match that script too (for example, `교보` for Kyobo Book Centre).
- The returned `search_url` preserves the same `seller` filters.

## ISBN vs keyword searches

- Use an **ISBN-13 or ISBN-10** when the user wants a specific edition, printing or translation. Copies matching the searched ISBN receive `match: 1`. Near Fine also runs a follow-up search by title and author against ebook and audiobook stores (and local shops selling ebooks), because digital editions carry their own ISBNs.
- Use **title and author keywords** when the user wants any edition, a rare or pre-ISBN book, or wants to see what editions exist. Near Fine reaches ISBN-only shops automatically once other shops' results agree on an ISBN.
- On keyword searches, check `publisher` and `year` on each offer (when provided by the bookseller) to tell editions apart.

## Reading results accurately

- **Asking prices, not sale prices**: Every price on Near Fine is a bookseller's current asking price, not a completed sale or auction hammer price. A listing priced at £500 only shows that someone is asking £500; unsold high asking prices are not proof of market value. Make this distinction explicit when users ask what a book is "worth".
- **Match confidence (`match`)**: Ranges from `0` to `1`. Below `0.5`, a listing is likely a study guide, summary, adaptation, sequel or unrelated book. `search_books` omits these; `/api/v3/search` places them at the end.
- **Attribute verdicts (`verdicts`)**: When a query asks for attributes (`first edition`, `signed`, `dust jacket`, `hardcover`, `paperback`), each offer carries `verdicts` per attribute: `true` if confirmed, `false` if not, or absent if unjudged. Always check `verdicts` before calling a copy a confirmed first edition or signed copy.
- **Shipping and currency**: `price` and `shipping` are in the seller's `currency`; `buyer_price` and `buyer_shipping` are approximate conversions in `buyer_currency` using daily exchange rates. When `shipping` is absent, the shop does not publish its shipping cost for the buyer's country; do not treat it as free shipping.
- **Condition vs grade**: `condition` is normalised (`new`, `used`, `like new`, `very good`, `good`, `acceptable`, `ebook`, `audiobook`); `grade` preserves the seller's own wording (such as `Near Fine` or `wie neu`) when given.
- **Sources**: Check `sources` for booksellers that failed or timed out so you can note any gaps if a user is hunting for a scarce book.
