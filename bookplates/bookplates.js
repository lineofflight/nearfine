// Copyright (c) 2026 Line of Flight B.V. (MIT Licence)
//
// Bookplates: <near-fine-bookplate isbn="…"> draws a book's starting price for the reader's
// country from https://nearfine.com/bookplates/<ISBN>.json. Served at
// https://nearfine.com/bookplates.js; docs and a live preview are at
// https://nearfine.com/bookplates.
//
// It loads nothing else: no fonts, no analytics. The card takes the host page's font and text
// colour, for its button too, follows its dark mode, and brings its own layout. Whatever the host
// puts inside the element stays until the card draws, and stays for good when the data can't be
// had, so a link there is the fallback.

const DATA = new URL("/bookplates/", import.meta.url)
const OPEN_LIBRARY = "https://covers.openlibrary.org/b/isbn/"

// The reader's country, which the first answer teaches every card after it
let country = null
let first = null

const STYLE = `
  :host { display: block; margin: 1.5em 0; container-type: inline-size; }
  .card {
    --accent: var(--bookplate-accent, #c4513b);
    --accent: var(--bookplate-accent, oklch(0.58 0.17 30));
    --border: var(--bookplate-border, color-mix(in srgb, currentColor 18%, transparent));
    --background: var(--bookplate-background, color-mix(in srgb, currentColor 3%, transparent));
    --shadow: drop-shadow(0 1px 1px rgba(36, 31, 26, 0.16)) drop-shadow(0 6px 10px rgba(36, 31, 26, 0.1));
    box-sizing: border-box;
    max-width: 36em;
    padding: 1.25em 1.5em;
    font: inherit;
    line-height: 1.5;
    color: inherit;
    background: var(--background);
    border: 1px solid var(--border);
  }
  p { margin: 0; }
  .book { display: flex; gap: 1em; align-items: center; }
  .cover {
    flex: none;
    width: 3.5em;
    height: auto;
    aspect-ratio: 13 / 20;
    object-fit: cover;
    border-radius: 1px 3px 3px 1px;
    filter: var(--shadow);
  }
  .book div { min-width: 0; }
  .title { font-size: 1em; font-weight: 600; line-height: 1.2; text-wrap: balance; }
  .author { font-size: 0.75em; opacity: 0.72; }
  .foot {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75em 1em;
    align-items: baseline;
    justify-content: space-between;
    margin-top: 1.25em;
  }
  .price { line-height: 1.25; font-variant-numeric: tabular-nums; }
  .from { font-size: 0.875em; opacity: 0.72; }
  .amount { font-size: 1.5em; font-weight: 600; letter-spacing: -0.02em; white-space: nowrap; }
  .button {
    display: inline-block;
    padding: 0.4375em 0.875em;
    font-size: 0.9375em;
    font-weight: 500;
    line-height: 1.25;
    white-space: nowrap;
    color: #fff;
    background: var(--accent);
    border-radius: 6px;
    text-decoration: none;
  }
  /* In the page's ink, its label the paper's: light on dark ink, dark on light.
     Where a browser can't work that out, our accent. */
  @supports (color: oklch(from currentColor l c h)) {
    .button { color: inherit; background: var(--bookplate-accent, currentColor); }
    .button span {
      color: oklch(from var(--bookplate-accent, currentColor) calc(0.17 + clamp(0, (0.6 - l) * 1000, 1) * 0.81) 0.005 85);
    }
  }
  .button:hover, .button:focus-visible { opacity: 0.86; }
  @container (max-width: 30em) {
    .card { padding: 1em 1em 1.125em; }
    .cover { width: 3em; }
  }
`

// The ISBN-13 for what the host typed: an ISBN-13 or ISBN-10, hyphens and spaces allowed
function isbn13(value) {
  const code = (value || "").replace(/[^0-9Xx]/g, "").toUpperCase()
  if (/^97[89]\d{10}$/.test(code)) return code
  if (!/^\d{9}[\dX]$/.test(code)) return null
  const digits = `978${code.slice(0, 9)}`
  const sum = [...digits].reduce((total, digit, index) => total + Number(digit) * (index % 2 ? 3 : 1), 0)
  return `${digits}${(10 - (sum % 10)) % 10}`
}

async function load(isbn, wanted) {
  const url = new URL(`${isbn}.json`, DATA)
  if (wanted) url.searchParams.set("country", wanted)
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Bookplate ${isbn}: ${response.status}`)
  return response.json()
}

const money = (price) => new Intl.NumberFormat(navigator.language, { style: "currency", currency: price.currency }).format(price.price)

function element(tag, attributes = {}, children = []) {
  const node = document.createElement(tag)
  for (const [name, value] of Object.entries(attributes)) if (value != null) node.setAttribute(name, value)
  for (const child of children) if (child != null) node.append(child)
  return node
}

class Bookplate extends HTMLElement {
  async connectedCallback() {
    const isbn = isbn13(this.getAttribute("isbn"))
    if (!isbn || this.shadowRoot) return
    const forced = this.getAttribute("country")?.trim().toUpperCase() || null

    try {
      // A page's first card learns the reader's country from its answer; the others wait for it
      if (!forced && !country && first) await first.catch(() => {})
      const request = load(isbn, forced || country)
      if (!forced && !country && !first) first = request.then((data) => { country = data.country })
      this.render(isbn, await request)
    } catch {
      // The host's own content stays
    }
  }

  render(isbn, data) {
    const root = this.attachShadow({ mode: "open" })
    const sheet = new CSSStyleSheet()
    sheet.replaceSync(STYLE)
    root.adoptedStyleSheets = [sheet]

    const cover = element("img", { class: "cover", part: "cover", alt: "", width: 300, height: 462, loading: "lazy",
                                   src: data.cover || `${OPEN_LIBRARY}${isbn}-M.jpg?default=false` })
    cover.addEventListener("error", () => { cover.hidden = true })

    const book = element("div", { class: "book" }, [
      cover,
      element("div", {}, [
        data.title && element("p", { class: "title", part: "title" }, [data.title]),
        data.author && element("p", { class: "author", part: "author" }, [data.author])
      ])
    ])

    const price = data.from && element("p", { class: "price", part: "price" }, [
      element("span", { class: "from" }, ["from"]), " ", element("span", { class: "amount" }, [money(data.from)])
    ])

    const foot = element("div", { class: "foot" }, [
      price,
      element("a", { class: "button", part: "button", href: data.search_url, rel: "nofollow" }, [
        element("span", {}, ["Find your copy"])
      ])
    ])

    root.append(element("article", { class: "card", part: "card" }, [book, foot]))
  }
}

customElements.define("near-fine-bookplate", Bookplate)
