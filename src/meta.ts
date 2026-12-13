import translationsData from "./assets/translations.json";
import { Language, LANGUAGES, DEFAULT_LANGUAGE, getLanguageFromPath, localizePath } from "./i18n";
import { getBaseRoute, isKnownRoute } from "./routes";

export type { Language };

export const DEFAULT_SITE_URL = "https://www.borisdemay.com";
const OG_IMAGE_PATH = "/og-image.png";

export interface PageMeta {
  title: string;
  description: string;
  lang: Language;
  /** Localized path of the page, e.g. "/en/agora" */
  path: string;
  /** Path of the page in each language, for hreflang links */
  alternates: Record<Language, string>;
  noindex: boolean;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function absoluteUrl(path: string, siteUrl?: string): string {
  const base = (siteUrl || DEFAULT_SITE_URL).replace(/\/$/, "");
  return path === "/" ? `${base}/` : `${base}${path}`;
}

export function getPageMeta(url: string): PageMeta {
  const lang = getLanguageFromPath(url.startsWith("/") ? url : `/${url}`);
  const t = translationsData[lang];
  const route = getBaseRoute(url);
  const known = isKnownRoute(url);

  const alternates = Object.fromEntries(
    LANGUAGES.map((l) => [l, localizePath(route, l)])
  ) as Record<Language, string>;
  const base = { lang, path: localizePath(route, lang), alternates, noindex: !known };

  if (!known) {
    return { ...base, title: `${t.notFoundHeading} | ${t.name}`, description: t.notFoundText };
  }

  switch (route) {
    case "/voucher-api":
      return { ...base, title: `${t.voucherAppTitle} | ${t.name}`, description: t.voucherAppIntro };
    case "/laravel-vue-auth":
      return { ...base, title: `${t.laravelVueAuthTitle} | ${t.name}`, description: t.laravelVueAuthIntro };
    case "/agora":
      return { ...base, title: `${t.agoraTitle} | ${t.name}`, description: t.agoraIntro[0] };
    case "/infrastructure":
    case "/cockpit":
    case "/candidatures":
    case "/offgrid":
    case "/synapse": {
      const page = t.projectPages[route.slice(1) as keyof typeof t.projectPages];
      return { ...base, title: `${page.title} | ${t.name}`, description: page.intro[0] };
    }
    default:
      return { ...base, title: `${t.name} — ${t.title}`, description: t.description };
  }
}

function metaTags(meta: PageMeta, siteUrl?: string): { attr: "name" | "property"; key: string; content: string }[] {
  const ogImage = absoluteUrl(OG_IMAGE_PATH, siteUrl);
  return [
    { attr: "name", key: "description", content: meta.description },
    { attr: "name", key: "robots", content: meta.noindex ? "noindex" : "index, follow" },
    { attr: "property", key: "og:title", content: meta.title },
    { attr: "property", key: "og:description", content: meta.description },
    { attr: "property", key: "og:type", content: "website" },
    { attr: "property", key: "og:locale", content: meta.lang === "fr" ? "fr_FR" : "en_US" },
    { attr: "property", key: "og:url", content: absoluteUrl(meta.path, siteUrl) },
    { attr: "property", key: "og:image", content: ogImage },
    { attr: "property", key: "og:image:width", content: "1200" },
    { attr: "property", key: "og:image:height", content: "630" },
    { attr: "name", key: "twitter:card", content: "summary_large_image" },
    { attr: "name", key: "twitter:title", content: meta.title },
    { attr: "name", key: "twitter:description", content: meta.description },
    { attr: "name", key: "twitter:image", content: ogImage },
  ];
}

function linkTags(meta: PageMeta, siteUrl?: string): { rel: string; hreflang?: string; href: string }[] {
  if (meta.noindex) return [];
  return [
    { rel: "canonical", href: absoluteUrl(meta.path, siteUrl) },
    ...LANGUAGES.map((l) => ({ rel: "alternate", hreflang: l, href: absoluteUrl(meta.alternates[l], siteUrl) })),
    { rel: "alternate", hreflang: "x-default", href: absoluteUrl(meta.alternates[DEFAULT_LANGUAGE], siteUrl) },
  ];
}

export function renderHeadHtml(meta: PageMeta, siteUrl?: string): string {
  const tags = [
    `<title>${escapeHtml(meta.title)}</title>`,
    ...metaTags(meta, siteUrl).map(
      ({ attr, key, content }) => `<meta ${attr}="${key}" content="${escapeHtml(content)}" />`
    ),
    ...linkTags(meta, siteUrl).map(
      ({ rel, hreflang, href }) =>
        `<link rel="${rel}"${hreflang ? ` hreflang="${hreflang}"` : ""} href="${escapeHtml(href)}" />`
    ),
  ];
  return tags.join("\n  ");
}

export function applyPageMeta(meta: PageMeta, siteUrl?: string) {
  if (typeof document === "undefined") return;

  document.title = meta.title;
  document.documentElement.lang = meta.lang;

  for (const { attr, key, content } of metaTags(meta, siteUrl)) {
    let element = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
    if (!element) {
      element = document.createElement("meta");
      element.setAttribute(attr, key);
      document.head.appendChild(element);
    }
    element.setAttribute("content", content);
  }

  document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang]').forEach((el) => el.remove());
  for (const { rel, hreflang, href } of linkTags(meta, siteUrl)) {
    const element = document.createElement("link");
    element.setAttribute("rel", rel);
    if (hreflang) element.setAttribute("hreflang", hreflang);
    element.setAttribute("href", href);
    document.head.appendChild(element);
  }
}
