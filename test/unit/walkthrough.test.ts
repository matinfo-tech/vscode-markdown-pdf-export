import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { DOCS_TOPICS } from "../../src/docs.ts";

// Walkthrough pages are static Markdown, and only French has its own copies: a written address
// would open one language for everyone. Open Documentation picks the reader's language.
describe("walkthrough links to the documentation", () => {
  const dir = "media/walkthrough";
  const pages = fs.readdirSync(dir).filter((f) => f.endsWith(".md"));

  it("go through Open Documentation, with a known topic", () => {
    assert.ok(pages.length > 0);
    for (const page of pages) {
      const text = fs.readFileSync(path.join(dir, page), "utf8");
      assert.doesNotMatch(text, /\]\(https:\/\/markdown-pdf\.matinfo\.tech/, `${page}: link with the openDocs command instead`);
      for (const [, args] of text.matchAll(/\(command:markdownPdfExport\.openDocs\?([^)]+)\)/g)) {
        const [topic] = JSON.parse(decodeURIComponent(args ?? "")) as string[];
        assert.ok(DOCS_TOPICS.some((t) => t.id === topic), `${page}: unknown topic ${topic}`);
      }
    }
  });
});
