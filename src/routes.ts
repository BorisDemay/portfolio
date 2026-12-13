import { stripLanguagePrefix } from "./i18n";

/** Detail pages rendered by ProjectPage from `projectPages.<id>` in the translations */
export const projectPageIds = ["infrastructure", "cockpit", "synapse", "offgrid", "candidatures"] as const;

export const knownRoutes = [
    "/",
    "/voucher-api",
    "/laravel-vue-auth",
    "/agora",
    ...projectPageIds.map((id) => `/${id}` as const),
] as const;

export function normalizePath(url: string): string {
    const path = url.split("?")[0].split("#")[0];
    if (!path || path === "") return "/";
    return path.endsWith("/") && path.length > 1 ? path.slice(0, -1) : path;
}

/** Route path without its language prefix, e.g. "/en/agora?x" -> "/agora" */
export function getBaseRoute(url: string): string {
    return normalizePath(stripLanguagePrefix(normalizePath(url.startsWith("/") ? url : `/${url}`)));
}

export function isKnownRoute(url: string): boolean {
    return knownRoutes.includes(getBaseRoute(url) as (typeof knownRoutes)[number]);
}
