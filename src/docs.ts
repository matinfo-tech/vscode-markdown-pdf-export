/** The exporter's documentation site: the pages the extension points to, in one place. */
import { toTranslate } from "./l10n.ts";

export const DOCS_SITE = "https://markdown-pdf.matinfo.tech";

export interface DocsTopic {
  id: string;
  label: string;
  detail: string;
  path: string;
}

/**
 * In the order they are offered. Whole pages only: headings on the site may move.
 * `label` and `detail` are in English: show them with `translate()`.
 */
export const DOCS_TOPICS: readonly DocsTopic[] = [
  { id: "studio", label: toTranslate("Design Pages (Studio)"), detail: toTranslate("page style, fonts, paper, header, footer, logo"), path: "/studio" },
  { id: "per-document", label: toTranslate("One Document, Its Own Design"), detail: toTranslate("the pdf: block in a document's front matter"), path: "/advanced/per-document" },
  { id: "header-footer", label: toTranslate("Header and Footer"), detail: toTranslate("zones, logos, page numbers and dates"), path: "/advanced/header-footer" },
  { id: "header-footer-reference", label: toTranslate("Header and Footer Reference"), detail: toTranslate("every option, placeholder and image setting"), path: "/reference/header-footer" },
  { id: "placeholders", label: toTranslate("Placeholders"), detail: toTranslate("{page}, {pages}, {title}, {author}, {date}…"), path: "/reference/placeholders" },
  { id: "settings-file", label: toTranslate("Settings File"), detail: toTranslate("where it lives and how files are combined"), path: "/advanced/settings-file" },
  { id: "settings", label: toTranslate("All Settings"), detail: toTranslate("every key of the settings file"), path: "/reference/settings" },
  { id: "styling", label: toTranslate("Styling"), detail: toTranslate("your own CSS, fonts and code colours"), path: "/advanced/styling" },
  { id: "content", label: toTranslate("Content"), detail: toTranslate("maths, contents list, images and page breaks"), path: "/advanced/content" },
  { id: "help", label: toTranslate("Something Not Working?"), detail: toTranslate("common problems and their fixes"), path: "/help" },
];

/**
 * The languages the site is written in besides English. Each has every English page at the same
 * path under its own folder (`/fr/advanced/per-document`), with the same section anchors.
 */
export const DOCS_LANGUAGES: readonly string[] = ["fr", "de", "es"];

/** Files every language shares, at the same path: the settings schema, images, sample PDFs, logo. */
const SHARED = /^\/(?:(?:schema|img|samples)\/|logo\.png$)/;

/** "/fr" when the documentation is read in French; "" for English. */
let prefix = "";

/**
 * Open the documentation in VS Code's display language ("fr", "de-ch"…) when the site has it,
 * in English otherwise. Pure, like `useTranslations`: the extension calls it at start.
 */
export function useDocsLanguage(displayLanguage: string | undefined): void {
  const language = (displayLanguage ?? "").toLowerCase().split("-")[0] ?? "";
  prefix = DOCS_LANGUAGES.includes(language) ? `/${language}` : "";
}

/** The documentation's language, for `useDocsLanguage` in the PDF panel: "fr", or "" for English. */
export const docsLanguage = (): string => prefix.slice(1);

/** A page of the site in the documentation's language. Other addresses are returned as they are. */
export function localDocsUrl(url: string): string {
  if (!prefix || !url.startsWith(`${DOCS_SITE}/`)) return url;
  const rest = url.slice(DOCS_SITE.length);
  const inLanguage = DOCS_LANGUAGES.some((language) => new RegExp(`^/${language}(?:[/#?]|$)`).test(rest));
  return inLanguage || SHARED.test(rest) ? url : `${DOCS_SITE}${prefix}${rest}`;
}

/** The page of a topic; the site's home page for an unknown one. In the documentation's language. */
export function docsUrl(id?: string): string {
  const topic = DOCS_TOPICS.find((t) => t.id === id);
  return localDocsUrl(`${DOCS_SITE}${topic?.path ?? "/"}`);
}

/** `[label](url)` for a completion item or hover. */
export const docsLink = (id: string, label: string): string => `[${label}](${docsUrl(id)})`;
