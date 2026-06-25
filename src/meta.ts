import translationsData from "./assets/translations.json";

export type Language = "en" | "fr";

export interface PageMeta {
  title: string;
  description: string;
  lang: Language;
  path: string;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function normalizePath(url: string): string {
  const path = url.split("?")[0].split("#")[0];
  if (!path || path === "/") return "/";
  return path.endsWith("/") && path.length > 1 ? path.slice(0, -1) : path;
}

export function getPageMeta(url: string, language: Language = "fr"): PageMeta {
  const t = translationsData[language];
  const path = normalizePath(url);

  switch (path) {
    case "/voucher-api":
      return {
        title: `${t.voucherAppTitle} | ${t.name}`,
        description: t.voucherAppIntro,
        lang: language,
        path,
      };
    case "/laravel-vue-auth":
      return {
        title: `${t.laravelVueAuthTitle} | ${t.name}`,
        description: t.laravelVueAuthIntro,
        lang: language,
        path,
      };
    case "/agora":
      return {
        title: `${t.agoraTitle} | ${t.name}`,
        description: t.agoraIntro,
        lang: language,
        path,
      };
    default:
      return {
        title: `${t.name} — ${t.title}`,
        description: t.description,
        lang: language,
        path: "/",
      };
  }
}

export function renderHeadHtml(meta: PageMeta, siteUrl?: string): string {
  const baseUrl = siteUrl?.replace(/\/$/, "");
  const canonical =
    baseUrl && meta.path === "/"
      ? baseUrl
      : baseUrl
        ? `${baseUrl}${meta.path}`
        : null;

  const tags = [
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="${meta.lang === "fr" ? "fr_FR" : "en_US"}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
  ];

  if (canonical) {
    tags.push(`<link rel="canonical" href="${escapeHtml(canonical)}" />`);
    tags.push(`<meta property="og:url" content="${escapeHtml(canonical)}" />`);
  }

  return [`<title>${escapeHtml(meta.title)}</title>`, ...tags].join("\n  ");
}

function upsertMetaTag(
  attribute: "name" | "property",
  key: string,
  content: string
) {
  let element = document.head.querySelector(
    `meta[${attribute}="${key}"]`
  ) as HTMLMetaElement | null;

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

function upsertCanonical(href: string) {
  let element = document.head.querySelector(
    'link[rel="canonical"]'
  ) as HTMLLinkElement | null;

  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", "canonical");
    document.head.appendChild(element);
  }

  element.setAttribute("href", href);
}

export function applyPageMeta(meta: PageMeta, siteUrl?: string) {
  if (typeof document === "undefined") return;

  document.title = meta.title;
  document.documentElement.lang = meta.lang;

  upsertMetaTag("name", "description", meta.description);
  upsertMetaTag("property", "og:title", meta.title);
  upsertMetaTag("property", "og:description", meta.description);
  upsertMetaTag("property", "og:type", "website");
  upsertMetaTag(
    "property",
    "og:locale",
    meta.lang === "fr" ? "fr_FR" : "en_US"
  );
  upsertMetaTag("name", "twitter:card", "summary");
  upsertMetaTag("name", "twitter:title", meta.title);
  upsertMetaTag("name", "twitter:description", meta.description);

  const baseUrl = siteUrl?.replace(/\/$/, "");
  if (baseUrl) {
    const canonical =
      meta.path === "/" ? baseUrl : `${baseUrl}${meta.path}`;
    upsertCanonical(canonical);
    upsertMetaTag("property", "og:url", canonical);
  }
}
