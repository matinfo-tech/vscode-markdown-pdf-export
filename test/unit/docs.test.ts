import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { DOCS_SITE, DOCS_TOPICS, docsLanguage, docsLink, docsUrl, localDocsUrl, useDocsLanguage } from "../../src/docs.ts";

describe("documentation topics", () => {
  it("each topic has its own id and a page of the documentation site", () => {
    assert.equal(new Set(DOCS_TOPICS.map((t) => t.id)).size, DOCS_TOPICS.length);
    for (const topic of DOCS_TOPICS) {
      assert.match(topic.path, /^\/[a-z-]+(?:\/[a-z-]+)?$/, topic.id);
      assert.equal(new URL(docsUrl(topic.id)).origin, DOCS_SITE);
    }
  });

  it("names the pages a user asks for most", () => {
    assert.equal(docsUrl("per-document"), `${DOCS_SITE}/advanced/per-document`);
    assert.equal(docsUrl("header-footer-reference"), `${DOCS_SITE}/reference/header-footer`);
  });

  it("falls back to the home page for an unknown topic", () => {
    assert.equal(docsUrl("nope"), `${DOCS_SITE}/`);
    assert.equal(docsUrl(), `${DOCS_SITE}/`);
  });

  it("writes a Markdown link", () => {
    assert.equal(docsLink("settings", "All settings"), `[All settings](${DOCS_SITE}/reference/settings)`);
  });
});

describe("documentation language", () => {
  afterEach(() => useDocsLanguage(undefined));

  it("opens the pages in the display language when the site has it", () => {
    useDocsLanguage("fr");
    assert.equal(docsUrl("per-document"), `${DOCS_SITE}/fr/advanced/per-document`);
    assert.equal(docsUrl(), `${DOCS_SITE}/fr/`);
    assert.equal(docsLink("settings", "Tous les paramètres"), `[Tous les paramètres](${DOCS_SITE}/fr/reference/settings)`);
    useDocsLanguage("de-CH");
    assert.equal(docsUrl("help"), `${DOCS_SITE}/de/help`);
    useDocsLanguage("es");
    assert.equal(docsLanguage(), "es");
  });

  it("stays in English for any other language", () => {
    for (const language of ["en", "pt-br", "zh-cn", "", undefined]) {
      useDocsLanguage(language);
      assert.equal(docsLanguage(), "", String(language));
      assert.equal(docsUrl("studio"), `${DOCS_SITE}/studio`);
    }
  });

  it("keeps the section, and leaves shared files and other sites alone", () => {
    useDocsLanguage("fr");
    assert.equal(localDocsUrl(`${DOCS_SITE}/advanced/styling#fonts`), `${DOCS_SITE}/fr/advanced/styling#fonts`);
    assert.equal(localDocsUrl(`${DOCS_SITE}/fr/help`), `${DOCS_SITE}/fr/help`);
    assert.equal(localDocsUrl(`${DOCS_SITE}/de/help`), `${DOCS_SITE}/de/help`);
    assert.equal(localDocsUrl(`${DOCS_SITE}/schema/settings.schema.json`), `${DOCS_SITE}/schema/settings.schema.json`);
    assert.equal(localDocsUrl(`${DOCS_SITE}/logo.png`), `${DOCS_SITE}/logo.png`);
    // The one link Studio adds while it runs (the PDF panel's script changes it with this function).
    assert.equal(localDocsUrl(`${DOCS_SITE}/reference/header-footer`), `${DOCS_SITE}/fr/reference/header-footer`);
    assert.equal(localDocsUrl("https://example.com/advanced/styling"), "https://example.com/advanced/styling");
    assert.equal(localDocsUrl(DOCS_SITE), DOCS_SITE);
  });
});
