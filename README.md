# procaffinated

Coffee, code, and whatever else I'm putting off — a personal blog by Vansh Panchalwar.

## Stack

- [Astro 5](https://astro.build) with TypeScript
- [Tailwind CSS v4](https://tailwindcss.com)
- [MDX](https://mdxjs.com) for post content
- [Pagefind](https://pagefind.app) for static search
- [Giscus](https://giscus.app) for comments — wired up but currently disabled, see
  [Enabling comments](#enabling-comments)
- Deploys to [Vercel](https://vercel.com)

## Running locally

```bash
npm install
npm run dev      # dev server at http://localhost:4321
npm run build    # type-check with astro check, then build to dist/
```

## Site URL

The `site` value in `astro.config.mjs` must match the real deployed origin. It feeds
canonical URLs, the sitemap, RSS links and guids, and the OpenGraph image URL. It is
currently set to `https://procaffinated.vercel.app`, which assumes the Vercel project
is named `procaffinated`. If the project name differs, or a custom domain is used,
update that line and redeploy — otherwise link previews and RSS will point at a dead
domain.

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

## Enabling comments

Comments are wired up but switched off: `GISCUS` in `src/consts.ts` ships with empty
identifiers, and the component renders nothing at all while they're empty. To turn
them on:

1. Make the GitHub repo public.
2. Enable Discussions under Settings → General → Features.
3. Install the [Giscus app](https://github.com/apps/giscus) on the repo.
4. On [giscus.app](https://giscus.app), pick the repo and the Announcements category,
   set Discussion mapping to **pathname**, and copy the generated `data-repo-id` and
   `data-category-id`.
5. Put those, plus the repo slug, into `GISCUS` in `src/consts.ts`.

## Credit

Built on the [Astro Micro](https://github.com/trevortylerlee/astro-micro) theme by
Trevor Tyler Lee, used under the MIT License. This site is a derivative work, so the
upstream notice in `LICENSE` stays where it is — keeping it is part of the deal.
