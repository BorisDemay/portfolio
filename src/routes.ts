export const knownRoutes = ["/", "/voucher-api", "/laravel-vue-auth", "/agora"] as const;

export function normalizePath(url: string): string {
    const path = url.split("?")[0].split("#")[0];
    if (!path || path === "") return "/";
    return path.endsWith("/") && path.length > 1 ? path.slice(0, -1) : path;
}

export function isKnownRoute(url: string): boolean {
    return knownRoutes.includes(normalizePath(url) as (typeof knownRoutes)[number]);
}
