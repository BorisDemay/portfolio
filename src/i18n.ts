// Language lives in the URL: French pages at "/…", English pages under "/en/…".
export type Language = "en" | "fr";

export const DEFAULT_LANGUAGE: Language = "fr";
export const LANGUAGES: Language[] = ["fr", "en"];

const EN_PREFIX = /^\/en(?=$|[/?#])/;

export function getLanguageFromPath(path: string): Language {
    return EN_PREFIX.test(path) ? "en" : "fr";
}

/** "/en/agora" -> "/agora", "/en#about" -> "/#about", "/en" -> "/" */
export function stripLanguagePrefix(path: string): string {
    if (!EN_PREFIX.test(path)) return path || "/";
    const rest = path.slice(3);
    if (rest === "") return "/";
    return rest.startsWith("/") ? rest : `/${rest}`;
}

/** Builds the URL of a page in the given language, keeping any hash or query. */
export function localizePath(path: string, language: Language): string {
    const base = stripLanguagePrefix(path);
    if (language === "fr") return base;
    if (base === "/") return "/en";
    if (base.startsWith("/#") || base.startsWith("/?")) return `/en${base.slice(1)}`;
    return `/en${base}`;
}
