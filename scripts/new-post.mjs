#!/usr/bin/env node
// Scaffolds a new blog post: src/content/blog/<slug>/index.md
//
// Run with: npm run new:post
//
// Zero dependencies on purpose — this is an authoring convenience, and it must
// never be a reason the site fails to build. Node standard library only.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as readline from "node:readline/promises";
import { stdin, stdout } from "node:process";

// scripts/ lives directly under the repo root.
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BLOG_DIR = path.join(ROOT, "src", "content", "blog");

/** Thrown when the author hits Ctrl-C or stdin hits EOF mid-prompt. */
class Cancelled extends Error {}

/**
 * Turn arbitrary text into a URL-safe directory name.
 *
 * NFKD splits accented characters into "base letter + combining mark" so the
 * marks can be dropped outright (café -> cafe) instead of being replaced with
 * hyphens. Everything that is still not [a-z0-9] collapses to a single hyphen.
 * May legitimately return "" for input that is entirely punctuation or emoji —
 * callers must handle that rather than creating a directory named "-".
 */
function slugify(input) {
  return input
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Escape a value for a YAML double-quoted scalar. */
function yamlQuote(value) {
  // Order matters: backslashes first, or we would escape our own escapes.
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

/** Today in YYYY-MM-DD, local time — toISOString() would use UTC and can roll a late-evening post to tomorrow. */
function today() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** "a, B , a, " -> ["a", "b"] — trimmed, lowercased, empties dropped, order-preserving dedupe. */
function parseTags(input) {
  const seen = new Set();
  for (const raw of input.split(",")) {
    const tag = raw.trim().toLowerCase();
    if (tag) seen.add(tag);
  }
  return [...seen];
}

function buildFrontmatter({ title, description, date, tags }) {
  const lines = [
    "---",
    `title: ${yamlQuote(title)}`,
    `description: ${yamlQuote(description)}`,
    `date: ${date}`,
  ];
  // Omit `tags` entirely rather than writing an empty array.
  if (tags.length > 0) {
    lines.push(`tags: [${tags.map(yamlQuote).join(", ")}]`);
  }
  // Always a draft. `draft: true` is filtered out of getStaticPaths as well as
  // every listing, so nothing half-written can be published by accident.
  lines.push("draft: true", "---", "");
  return lines.join("\n");
}

async function main() {
  const rl = readline.createInterface({ input: stdin, output: stdout });

  // Ctrl-C should look like a cancel, not a crash. On a TTY readline is in raw
  // mode and delivers ^C as this event; closing the interface ends the line
  // iterator, which surfaces as Cancelled below.
  rl.on("SIGINT", () => rl.close());
  // When stdout is not a TTY readline runs non-terminal, so ^C arrives as a
  // real signal instead and would otherwise kill us with no explanation.
  process.on("SIGINT", () => {
    stdout.write("\nCancelled. Nothing was created.\n");
    process.exit(1);
  });

  // Pull lines from readline's async iterator rather than using rl.question().
  // question() only captures the *next* line event, so when stdin is a pipe
  // (the whole input arrives in one chunk) every later line is dropped on the
  // floor. The iterator queues them properly, and works the same on a TTY.
  const lines = rl[Symbol.asyncIterator]();
  const ask = async (prompt) => {
    stdout.write(prompt);
    const { value, done } = await lines.next();
    // done => Ctrl-C or EOF on stdin.
    if (done) throw new Cancelled();
    return value;
  };

  try {
    // Title — required.
    let title = "";
    while (!title) {
      title = (await ask("Title: ")).trim();
      if (!title) stdout.write("  A title is required.\n");
    }

    // Description — optional, but the schema requires the field to exist.
    const description = (
      await ask("Description (one line, optional): ")
    ).trim();

    // Tags — optional, comma-separated.
    const tags = parseTags(await ask("Tags (comma-separated, optional): "));

    // Slug — derived from the title, confirmable, overridable.
    const derived = slugify(title);
    let slug = "";
    if (derived) {
      const answer = (await ask(`Slug [${derived}]: `)).trim();
      slug = answer ? slugify(answer) : derived;
    }
    // Covers both a title that slugified to nothing (punctuation/emoji only)
    // and an override that sanitised away to nothing.
    while (!slug) {
      stdout.write(
        "  Could not derive a usable slug from that. Please type one.\n",
      );
      slug = slugify((await ask("Slug: ")).trim());
    }

    rl.close();

    // Never clobber an existing post.
    const dir = path.join(BLOG_DIR, slug);
    if (existsSync(dir)) {
      stdout.write(`\nA post already exists at ${path.relative(ROOT, dir)}\n`);
      stdout.write("Pick a different slug, or edit the existing post.\n");
      process.exitCode = 1;
      return;
    }

    // Write it.
    const file = path.join(dir, "index.md");
    mkdirSync(dir, { recursive: true });
    // "wx" so a concurrent run can never silently overwrite.
    writeFileSync(
      file,
      buildFrontmatter({ title, description, date: today(), tags }) + "\n",
      {
        encoding: "utf8",
        flag: "wx",
      },
    );

    // Tell the author what happened and what is still owed.
    stdout.write(`\nCreated ${path.relative(ROOT, file)}\n`);
    stdout.write(`It will serve at /blog/${slug}\n`);
    if (!description) {
      stdout.write(
        "\nNo description given. `description` is required by the schema, and an\n" +
          "empty one is bad for SEO and leaves the post card blank — fill it in\n" +
          "before publishing.\n",
      );
    }
    stdout.write(
      "\nThis post is a draft (`draft: true`) and will not appear anywhere on the\n" +
        "site — no page, no listing, no RSS — until you remove that line.\n",
    );
  } catch (error) {
    if (error instanceof Cancelled) {
      stdout.write("\nCancelled. Nothing was created.\n");
      process.exitCode = 1;
      return;
    }
    throw error;
  } finally {
    rl.close();
  }
}

await main();
