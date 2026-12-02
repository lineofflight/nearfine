# Bookplates

A Bookplate is a Web Component (`<near-fine-bookplate>`) that renders a card for a book on your own site: its cover, title, author, a starting price before shipping in each reader's currency, and a link to the full search on Near Fine.

- Free, with no API key or sign-up.
- Sets no cookies and loads no analytics or external fonts.
- Links go only to Near Fine (`rel="nofollow"`), never to a shop or to Amazon, so your page needs no affiliate disclosure for it.
- Inherits your page's font, text colour and dark mode.
- Whatever you put inside the element stays visible until the card draws, and to readers without JavaScript, so put a fallback link inside it.

Live preview and code generator: [nearfine.com/bookplates](https://nearfine.com/bookplates).

## Plain HTML

Load the script once per page, then add a `<near-fine-bookplate>` element wherever a book appears:

```html
<script type="module" src="https://nearfine.com/bookplates.js"></script>

<near-fine-bookplate isbn="9780141439518">
  <a href="https://nearfine.com/search?q=9780141439518">Pride and Prejudice on Near Fine</a>
</near-fine-bookplate>
```

## Hugo

Add the script tag once in your base layout (for example `layouts/_default/baseof.html`):

```html
<script type="module" src="https://nearfine.com/bookplates.js"></script>
```

Create `layouts/shortcodes/bookplate.html`:

```html
{{- $isbn := .Get "isbn" | default (.Get 0) -}}
{{- $title := .Get "title" | default "Find your copy on Near Fine" -}}
{{- $country := .Get "country" -}}
<near-fine-bookplate isbn="{{ $isbn }}"{{ with $country }} country="{{ . }}"{{ end }}>
  <a href="https://nearfine.com/search?q={{ $isbn }}">{{ $title }}</a>
</near-fine-bookplate>
```

Use it in any Markdown post:

```markdown
{{< bookplate isbn="9780141439518" title="Pride and Prejudice on Near Fine" >}}
```

## Jekyll

Add the script tag once in your layout (for example `_layouts/default.html`):

```html
<script type="module" src="https://nearfine.com/bookplates.js"></script>
```

Create `_includes/bookplate.html`:

```html
<near-fine-bookplate isbn="{{ include.isbn }}"{% if include.country %} country="{{ include.country }}"{% endif %}>
  <a href="https://nearfine.com/search?q={{ include.isbn }}">{{ include.title | default: "Find your copy on Near Fine" }}</a>
</near-fine-bookplate>
```

Use it in any post or page:

```liquid
{% include bookplate.html isbn="9780141439518" title="Pride and Prejudice on Near Fine" %}
```

## Eleventy

Add the script tag once in your base layout:

```html
<script type="module" src="https://nearfine.com/bookplates.js"></script>
```

Register a shortcode in `eleventy.config.js`:

```js
export default function (eleventyConfig) {
  eleventyConfig.addShortcode("bookplate", (isbn, title = "Find your copy on Near Fine", country = "") => {
    const countryAttr = country ? ` country="${country}"` : ""
    return `<near-fine-bookplate isbn="${isbn}"${countryAttr}><a href="https://nearfine.com/search?q=${isbn}">${title}</a></near-fine-bookplate>`
  })
}
```

Use it in Nunjucks, Liquid or Markdown:

```njk
{% bookplate "9780141439518", "Pride and Prejudice on Near Fine" %}
```

## Ghost

1. Open **Settings** > **Code injection** > **Site Header** and add:

```html
<script type="module" src="https://nearfine.com/bookplates.js"></script>
```

2. In any post, insert an **HTML** card:

```html
<near-fine-bookplate isbn="9780141439518">
  <a href="https://nearfine.com/search?q=9780141439518">Pride and Prejudice on Near Fine</a>
</near-fine-bookplate>
```

## WordPress

Enqueue the script once in your theme's `functions.php` (or a small plugin):

```php
add_action('wp_enqueue_scripts', function () {
    wp_enqueue_script_module('nearfine-bookplates', 'https://nearfine.com/bookplates.js', [], null);
});
```

Then insert a **Custom HTML** block in any post or page:

```html
<near-fine-bookplate isbn="9780141439518">
  <a href="https://nearfine.com/search?q=9780141439518">Pride and Prejudice on Near Fine</a>
</near-fine-bookplate>
```

## Attributes

- `isbn` (required): An ISBN-13 or ISBN-10. Hyphens and spaces are allowed.
- `country` (optional): An ISO 3166-1 alpha-2 code (such as `GB` or `US`) to show one country's prices to every reader. Without it, each reader sees their own country.

## Styling

The card renders inside a shadow root, so your page's classes will not accidentally restyle it. Customise it with CSS custom properties or `::part()`:

```css
near-fine-bookplate {
  --bookplate-accent: #0a5;
  --bookplate-border: #d8d2c8;
  --bookplate-background: #faf8f5;
}

near-fine-bookplate::part(title) {
  font-family: Georgia, serif;
}
```

Available parts: `card`, `cover`, `title`, `author`, `price`, `button`.

## Content Security Policy

If your site sets a CSP, allow:

```text
script-src https://nearfine.com;
connect-src https://nearfine.com;
img-src https://nearfine.com https://covers.openlibrary.org;
```

## Self-hosting `bookplates.js`

Most sites should load `https://nearfine.com/bookplates.js` directly so fixes arrive automatically. If you self-host [`bookplates.js`](bookplates.js), change `DATA` at the top of the file to `new URL("https://nearfine.com/bookplates/")` so requests still reach Near Fine's data endpoint.

## JSON endpoint

You can also fetch the card data directly to render your own markup:

```text
GET https://nearfine.com/bookplates/9780141439518.json?country=GB
```

Without `country`, it redirects to the reader's country. Responses are cached at the edge for six hours.
