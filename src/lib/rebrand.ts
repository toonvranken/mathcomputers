/** Overgang mathcomputers.be → madscomputers.be (Europe/Brussels). */

export const NEW_SITE_ORIGIN = "https://madscomputers.be";

/** Eerste kalenderdag waarop bezoekers doorgestuurd worden. */
export const REBRAND_ON = "2027-01-04";

/** Periode die voor klanten oogt als een gewone tijdelijke sluiting. */
export const CLOSURE_FROM = "2026-12-28";
export const CLOSURE_UNTIL = "2027-01-03";

const LEGACY_HOSTS = new Set(["mathcomputers.be", "www.mathcomputers.be"]);
const KEPT_PREFIXES = ["/admin", "/login", "/api"];

export function brusselsDateKey(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Brussels",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function dateKeyToUtcNoon(dateKey: string): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
}

export function isRebrandLive(now: Date = new Date()): boolean {
  return brusselsDateKey(now) >= REBRAND_ON;
}

/** Hostheader of hostname, inclusief poort of een door-komma-gescheiden keten. */
export function isLegacyShopHostname(host: string | null | undefined): boolean {
  if (!host) return false;
  const first = host.split(",")[0]?.trim().toLowerCase() ?? "";
  const hostname = first.replace(/:\d+$/, "").replace(/\.$/, "");
  return LEGACY_HOSTS.has(hostname);
}

/** Beheer blijft bereikbaar nadat de publieke site is doorgestuurd. */
export function isKeptDuringRebrand(pathname: string): boolean {
  return KEPT_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function rebrandRedirectUrl(input: {
  hostname?: string | null;
  forwardedHost?: string | null;
  host?: string | null;
  pathname: string;
  search: string;
  now?: Date;
}): URL | null {
  const legacy =
    isLegacyShopHostname(input.hostname) ||
    isLegacyShopHostname(input.forwardedHost) ||
    isLegacyShopHostname(input.host);
  if (!legacy) return null;
  if (!isRebrandLive(input.now ?? new Date())) return null;
  if (isKeptDuringRebrand(input.pathname)) return null;

  const url = new URL(input.pathname || "/", NEW_SITE_ORIGIN);
  if (input.search) url.search = input.search;
  return url;
}
