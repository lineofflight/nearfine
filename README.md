![Bookshop](assets/bookshop.webp)

# Near Fine

Near Fine is a book search site. It searches 180+ booksellers and platforms across 50+ countries for new, used, rare, ebook and audiobook copies of a book, showing every offer that can reach a buyer's country with editions, conditions, prices and shipping in their currency.

This repository holds the public tools and documentation for using Near Fine from AI assistants, the terminal and your own website.

- [nearfine.com](https://nearfine.com)
- [MCP server](https://nearfine.com/mcp) ([docs](https://nearfine.com/docs/mcp), [assistants](https://nearfine.com/assistants))
- [JSON API](https://nearfine.com/docs/api) (`GET https://nearfine.com/api/v3/search`)
- [Bookplates](https://nearfine.com/bookplates)
- [The Ledger](https://nearfine.com/ledger)
- [Booksellers](https://nearfine.com/booksellers)

## MCP server

Near Fine runs a remote MCP server over Streamable HTTP at `https://nearfine.com/mcp`. Searching (`search_books`, `list_sources`) is free and needs no account or API key. Alert tools (`set_alert`, `list_alerts`, `cancel_alert`) and `send_feedback` use OAuth sign-in the first time they are called.

### Claude Desktop and claude.ai

1. Open **Customize** > **Connectors**, then **+ Add** > **Add custom connector**.
2. Name it `Near Fine`, enter `https://nearfine.com/mcp`, and choose **Continue**.
3. Under **Authentication**, choose **Sign in when needed** (or **No sign in** for search only), and under **OAuth client**, **Register automatically**. Choose **Add**.
4. In a chat, turn Near Fine on from **+** > **Connectors**.

### Claude Code

```bash
claude mcp add --transport http nearfine https://nearfine.com/mcp
```

To set alerts from Claude Code, run `/mcp` and sign in to Near Fine when prompted.

### ChatGPT

1. Open **Settings** > **Apps** and add a custom MCP server (on some plans this sits under **Advanced settings** > **Developer mode**).
2. Name it `Near Fine`, enter `https://nearfine.com/mcp`, and set authentication to mixed (or none for search only).
3. In a chat, select Near Fine from the **+** menu.

### Cursor

Add the server to `~/.cursor/mcp.json` (or `.cursor/mcp.json` in a project):

```json
{
  "mcpServers": {
    "nearfine": {
      "url": "https://nearfine.com/mcp"
    }
  }
}
```

## Agent Skill

Install the Near Fine skill for Claude Code, Codex, Cursor, Antigravity and other agents that support the Agent Skills format:

```bash
npx skills add lineofflight/nearfine
```

The skill lives in [`skills/nearfine/SKILL.md`](skills/nearfine/SKILL.md). It covers the MCP tools, the `curl` fallback to `/api/v3/search`, query criteria, seller filtering, ISBN vs keyword searches, and asking prices vs sale prices.

## Bookplates

A Bookplate is a lightweight Web Component that embeds a book's cover, title, author and starting price in each reader's currency, with a link to the full search on Near Fine. No API key, no cookies, no analytics and no affiliate links.

```html
<script type="module" src="https://nearfine.com/bookplates.js"></script>

<near-fine-bookplate isbn="9780141439518">
  <a href="https://nearfine.com/search?q=9780141439518">Pride and Prejudice on Near Fine</a>
</near-fine-bookplate>
```

See [`bookplates/`](bookplates/README.md) for the source (`bookplates.js`) and snippets for plain HTML, Hugo, Jekyll, Eleventy, Ghost and WordPress.

## CLI

[`cli/nearfine`](cli/nearfine) is a zero-dependency Python 3 command-line tool that queries `GET https://nearfine.com/api/v3/search`.

```bash
./cli/nearfine 9780141439518 --country GB
./cli/nearfine "Wolf Hall first edition signed" --country US --limit 10
./cli/nearfine "Middlemarch under £10" --country GB --seller abe --json
```

See [`cli/README.md`](cli/README.md) for installation and all flags.

## Issues and feedback

- Missing a bookshop? [Request a bookseller](.github/ISSUE_TEMPLATE/request-bookseller.yml).
- Found a wrong price, broken link or bug? [Open a bug report](.github/ISSUE_TEMPLATE/bug-report.yml).
- General enquiries: [hello@nearfine.com](mailto:hello@nearfine.com).

## Licence

The code in this repository (`bookplates.js`, the CLI and the Agent Skill) is released under the [MIT Licence](LICENSE).
