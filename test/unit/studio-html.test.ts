import assert from "node:assert/strict";
import fs from "node:fs";
import { describe, it } from "node:test";
import { useDocsLanguage } from "../../src/docs.ts";
import { studioPanelHtml } from "../../src/studio-html.ts";

// The real page of the pinned exporter: an exporter update that changes it must fail here.
const index = fs.readFileSync("node_modules/markdown-pdf-export/studio/index.html", "utf8");
const uris = {
  studio: "https://file+.vscode-resource.vscode-cdn.net/ext/node_modules/markdown-pdf-export/studio",
  host: "https://file+.vscode-resource.vscode-cdn.net/ext/dist/studio-host.js",
  app: "https://file+.vscode-resource.vscode-cdn.net/ext/dist/studio-app.js",
  worker: "https://file+.vscode-resource.vscode-cdn.net/ext/dist/pdf.worker.min.js",
  cspSource: "https://*.vscode-cdn.net",
  nonce: "abc123",
  mode: "design" as const,
  strings: JSON.parse(fs.readFileSync("node_modules/markdown-pdf-export/studio/strings.json", "utf8")) as string[],
  language: "en",
};

describe("studioPanelHtml", () => {
  const html = studioPanelHtml(index, uris);

  it("loads Studio's files from the extension, the host script first", () => {
    assert.ok(html.includes(`href="${uris.studio}/style.css"`));
    const host = html.indexOf(`src="${uris.host}"`);
    const app = html.indexOf(`src="${uris.app}"`);
    assert.ok(host > 0 && app > host);
    assert.doesNotMatch(html, /(?:src|href)="\//);
    assert.doesNotMatch(html, /\.mjs"/, "a VS Code panel cannot load .mjs files");
  });

  it("replaces the two viewer frames by one element the host script draws in", () => {
    assert.doesNotMatch(html, /<iframe/);
    assert.equal(html.split('id="pdf-pages"').length - 1, 1);
    assert.match(html, /<div class="frames"><div id="pdf-pages"[^>]*><\/div><\/div>/);
  });

  it("keeps the exporter's own Help links to the documentation site", () => {
    const links = [...html.matchAll(/<a\b[^>]*href="(https:\/\/markdown-pdf\.matinfo\.tech\/[^"]*)"[^>]*>/g)];
    assert.ok(links.length >= 6, `found ${links.length}`);
    for (const [tag] of links) assert.match(tag, /rel="noopener noreferrer"/);
    assert.ok(html.includes('href="https://markdown-pdf.matinfo.tech/advanced/header-footer"'));
  });

  it("opens Studio's Help links in the documentation's language", () => {
    useDocsLanguage("fr");
    try {
      const french = studioPanelHtml(index, uris);
      const links = [...french.matchAll(/href="(https:\/\/markdown-pdf\.matinfo\.tech\/[^"]*)"/g)].map((m) => m[1] ?? "");
      assert.ok(links.length >= 6, `found ${links.length}`);
      for (const link of links) assert.match(link, /^https:\/\/markdown-pdf\.matinfo\.tech\/fr\//);
      assert.ok(french.includes('href="https://markdown-pdf.matinfo.tech/fr/advanced/styling#fonts"'));
      assert.ok(french.includes('<meta name="mpe-docs-language" content="fr">'));
    } finally {
      useDocsLanguage(undefined);
    }
    assert.ok(html.includes('<meta name="mpe-docs-language" content="">'));
  });

  it("keeps links to the documentation site as they are", () => {
    const link = '<a class="help" href="https://markdown-pdf.matinfo.tech/advanced/header-footer" target="_blank" rel="noopener noreferrer">Help</a>';
    const withLink = studioPanelHtml(index.replace("<h2>Header and footer</h2>", `<h2>Header and footer</h2>${link}`), uris);
    assert.ok(withLink.includes(link));
  });

  it("opens on the PDF alone when asked", () => {
    assert.match(studioPanelHtml(index, { ...uris, mode: "preview" }), /<body class="mpe-preview">/);
    assert.match(html, /<body class="">/);
  });

  it("gives Studio no translation in English, and says the page's language", () => {
    assert.match(html, /<meta name="mpe-studio-text" content="\{\}">/);
    assert.match(html, /<html lang="en">/);
    assert.match(studioPanelHtml(index, { ...uris, language: "fr" }), /<html lang="fr">/);
  });

  it("locks the page down: no inline script, nothing from the network", () => {
    const csp = /Content-Security-Policy" content="([^"]+)"/.exec(html)?.[1] ?? "";
    assert.match(csp, /default-src 'none'/);
    assert.match(csp, /script-src https:\/\/\*\.vscode-cdn\.net(;|$)/);
    assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval|http:/);
    assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)/);
  });

  it("fails loudly when the Studio page is not the one it knows", () => {
    assert.throws(() => studioPanelHtml("<html></html>", uris), /Studio page/);
    assert.throws(() => studioPanelHtml(index.replace(/<iframe id="frame-b"[^>]*><\/iframe>/, ""), uris), /pair of preview frames/);
    assert.throws(() => studioPanelHtml(index.replace("</body>", "<iframe></iframe></body>"), uris), /viewer frame is left/);
  });
});
