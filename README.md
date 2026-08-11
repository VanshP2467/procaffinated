# procaffinated

Coffee, code, and whatever else I'm putting off — a personal blog by Vansh Panchalwar.

## Stack

- [Astro 5](https://astro.build) with TypeScript
- [Tailwind CSS v4](https://tailwindcss.com)
- [MDX](https://mdxjs.com) for post content
- [Pagefind](https://pagefind.app) for static search
- [Giscus](https://giscus.app) for comments
- Deployed on [Vercel](https://vercel.com)

## Running locally

```bash
npm install
npm run dev      # dev server at http://localhost:4321
npm run build    # type-check with astro check, then build to dist/
```

## Writing posts

```bash
npm run new:post
```

Scaffolds `src/content/blog/<slug>/index.md`, asking for the title, description and
tags, then offering a slug derived from the title that you can override. The
directory name is the URL slug — `src/content/blog/foo/` serves at `/blog/foo`. It
refuses to overwrite: if that directory already exists it says so and exits non-zero.
New posts start as `draft: true`, so they produce no page, no listing entry and no
RSS item until that line comes out.

Images go in the post's own folder next to `index.md` and are referenced relatively,
which lets Astro optimise them. They don't belong in `public/`.

## Credit

Built on the [Astro Micro](https://github.com/trevortylerlee/astro-micro) theme by
Trevor Tyler Lee, used under the MIT License. This site is a derivative work, so the
upstream notice in `LICENSE` stays where it is — keeping it is part of the deal.
