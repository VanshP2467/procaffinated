# Writing posts: Markdown and MDX cheat sheet

For this site specifically. Everything below was verified against this repo, not
copied from generic MDX docs.

## Which extension

| Use    | When                                                                   |
| ------ | ---------------------------------------------------------------------- |
| `.md`  | Default. Prose, headings, links, images, code blocks, tables.          |
| `.mdx` | Only when you need a **component** or a **JS expression** in the page. |

`npm run new:post` creates `.md`. Rename to `.mdx` when you actually need it —
the collection accepts both, so nothing else changes.

**Prefer `.md`.** MDX is stricter and two harmless-looking things break the
build (below). Don't pay that cost for prose.

## Frontmatter

Blog posts — `src/content/blog/<slug>/index.md`:

```yaml
---
title: "Dialling in a new bag" # required
description: "One line, used for SEO" # required
date: 2026-08-12 # required. `date`, NOT pubDate
tags: ["coffee", "gear"] # optional
draft: true # optional
---
```

Projects — `src/content/projects/<slug>/index.md`:

```yaml
---
title: "Project name" # required
description: "One line" # required
date: 2026-08-07 # required, controls ordering
repoURL: "https://..." # optional
demoURL: "https://..." # optional, only if actually deployed
---
```

A missing or malformed required field **fails the build** rather than shipping a
broken page. That's the Zod schema doing its job.

`draft: true` removes the post everywhere — no page, no listing, no RSS, no tag
page. It is filtered in `getStaticPaths`, so the URL genuinely does not exist.
Safe for half-written work.

## The two things that break MDX but are fine in Markdown

Verified by building both ways.

| Breaks in `.mdx`      | Why                      | Fix                                  |
| --------------------- | ------------------------ | ------------------------------------ |
| `<!-- comment -->`    | MDX has no HTML comments | `{/* comment */}`                    |
| `{ braces }` in prose | Read as a JS expression  | `` `{ braces }` `` or `\{ braces \}` |

Both are fine in `.md`. If you rename a `.md` file containing either to `.mdx`,
the build will fail.

Also verified as **safe** in MDX, despite looking risky: `a < b` in prose,
inline HTML like `<span>x</span>`, backslash escapes, and anything inside
backticks.

## Components (`.mdx` only)

Import with the `@` alias — it maps to `src/`:

```mdx
import Callout from "@components/Callout.astro";

<Callout type="warning">Careful with **that**. Markdown works inside.</Callout>
```

`Callout` takes `type`, one of:

| `type`                | Colour | Icon |
| --------------------- | ------ | ---- |
| omitted / `"default"` | orange | 💡   |
| `"info"`              | blue   | ℹ️   |
| `"warning"`           | yellow | ⚠️   |
| `"error"`             | red    | 🚨   |

Expressions work too: `{2 + 3}` renders `5`. Frontmatter is not in scope
inside the body — use an `export const` if you need a value twice.

## Headings

**Start at `##`.** The page renders the title as the only `<h1>`; a second one
is wrong for SEO and screen readers.

Headings build the Table of Contents box automatically: `##` are top-level
entries, `###` nest under them. Keep them short — they're navigation labels.

## Images

Put them **beside** `index.md`, in the post's own folder, and reference them
relatively:

```markdown
![A source frame and its saliency mask](./frame-vs-mask.png)
```

Astro then optimises them (resizes, converts, hashes the filename). Images in
`public/` are served raw with no optimisation — that folder is for site-wide
assets like the favicon, not post images.

Always write real alt text. It's what a screen reader announces and what shows
if the image fails.

## Code blocks

Syntax highlighting is Shiki, configured with the `css-variables` theme so code
follows the site's light/dark mode. Tag the language:

````markdown
```python
saliency = core.saliency.FT(clip, color_space="oklab")
```
````

Untagged blocks render as plain text — no colour. Use `text` deliberately for
terminal output.

## Maths

**Not supported.** `$$...$$` renders as literal dollar signs — there is no
KaTeX. Put formulas in a code block, or ask and it's two plugins plus a
stylesheet to add properly.

## Search

Pagefind indexes post content at build time, so new posts become searchable
automatically. Two caveats:

- It only works against a real build. `npm run dev` gives you an empty search
  box — use `npm run build && npm run preview` to test it.
- `not-prose` and `data-pagefind-ignore` exclude content from the index. The
  `Callout` component carries `not-prose` for styling reasons, so don't hide
  anything you want findable inside one.

## Workflow

```bash
npm run new:post     # scaffold a post, starts as a draft
npm run dev          # write, hot reload, localhost:4321
npm run build        # what CI runs: astro check && astro build
npm run preview      # serve the real build — needed for search and comments
```

Run `npm run build` before pushing. If it passes locally it will pass in CI, and
a failing build means Vercel keeps serving the previous version.

## Publishing

Remove `draft: true`, commit, push. Vercel deploys automatically.

Comments are keyed by URL path, so **renaming a post's folder orphans its
comments** — the new path looks like a fresh page. Settle the slug before you
publish, not after.
