// Only public catalogue identifiers and fixed enums may reach the analytics service.
export const METRIKA_ID = 105020810;
export const ANALYTICS_CHOICE = "mu56-analytics-v1";
export const goals = {
  form_open: "Форма: открыли", form_start: "Форма: начали заполнять",
  form_progress: "Форма: взаимодействие с полями",
  contact_ready: "Форма: телефон заполнен", details_open: "Форма: раскрыли детали",
  program_select: "Форма: выбрали программу", hero_select: "Форма: выбрали героя",
  form_submit: "Форма: попытка отправки", validation_error: "Форма: проверьте поле",
  submit_error: "Форма: ошибка отправки", lead_success: "Заявка сохранена",
  quote_error: "Форма: ошибка расчёта",
  form_abandon: "Форма: закрыли без отправки", contact_click: "Контакт: переход",
  catalog_search: "Каталог: поиск", catalog_filter: "Каталог: порядок и категория",
  media_interact: "Медиа: просмотр",
} as const;
export type Goal = keyof typeof goals;
export type AnalyticsParams = Record<string, string | number | boolean>;
const catalogDateInquiries = ["bumblebee", "optimus-prime"] as const;
export type CatalogDateInquiry = typeof catalogDateInquiries[number];
type Ym = ((id: number, method: string, ...args: unknown[]) => void) & { a?: unknown[][]; l?: number };
declare global { interface Window { ym?: Ym; mu56AnalyticsReady?: boolean } }
const enums: Record<string, readonly string[]> = {
  catalog_date_inquiry: catalogDateInquiries,
  contact_surface: ["booking_form"],
  field: ["name", "phone", "contact_method", "event_date", "event_time", "offering", "hero", "second_hero", "second_performer", "comment", "data_consent", "details", "addons", "tariff", "unknown"],
  reason: ["close", "pagehide", "network", "timeout", "csrf", "conflict", "rate_limit", "server", "validation", "unknown"],
  channel: ["phone", "telegram", "max", "vk", "avito", "instagram", "maps", "other"],
  action: ["open", "play", "complete", "next", "previous", "filter", "sort", "select", "change"],
  kind: ["animation", "transformer", "package", "show", "extra", "seasonal", "unknown"],
  sort: ["category", "popular", "name"],
  price_band: ["unknown", "under_5000", "5000_9999", "10000_14999", "15000_plus"],
};
export function safePath(path: string): string | null {
  const clean = path.split(/[?#]/)[0].replace(/\/$/, "") || "/";
  return /^(\/|\/(animators|transformers|packages|characters|shows|extras|new-year|gallery|contacts|reviews|articles|holidays|venues)(\/[a-z-]{1,70})?)$/.test(clean) ? clean : null;
}

const referralLandingPaths = new Map([
  ["yandex_maps", "/"],
  ["google_maps", "/"],
  ["2gis", "/"],
  ["winnipuhtort", "/venues/vinni-puh"],
]);

export function analyticsPageUrl(pathname: string, search = ""): string | null {
  const path = safePath(pathname);
  if (!path) return null;
  const sources = new URLSearchParams(search).getAll("utm_source");
  const [source] = sources;
  const knownSource = source === "chatgpt.com" || referralLandingPaths.get(source) === path;
  const tag = sources.length === 1 && knownSource ? `?utm_source=${source}` : "";
  return `https://mu56.ru${path}${tag}`;
}

// This POST endpoint returns 403 on CSRF rejection and 409 on a saved-key conflict.
export function submissionErrorReason(status: number): string {
  return status === 403 ? "csrf" : status === 409 ? "conflict" : status === 429 ? "rate_limit" : status >= 500 ? "server" : status === 400 || status === 422 ? "validation" : "unknown";
}
export function contactChannel(href: string): string {
  try {
    const url = new URL(href);
    if (url.protocol === "tel:") return "phone";
    if (!["https:", "http:"].includes(url.protocol)) return "";
    if (url.hostname === "yandex.ru" && /^\/maps\/org\//.test(url.pathname)) return "maps";
    return ({ "t.me": "telegram", "max.ru": "max", "vk.com": "vk", "vk.ru": "vk", "www.vk.com": "vk", "www.vk.ru": "vk", "www.avito.ru": "avito", "avito.ru": "avito", "www.instagram.com": "instagram", "instagram.com": "instagram" } as Record<string, string>)[url.hostname] || "";
  } catch { return ""; }
}
export function safeParams(params: AnalyticsParams): AnalyticsParams {
  const safe: AnalyticsParams = {};
  for (const [key, value] of Object.entries(params)) {
    if (enums[key]?.includes(String(value))) safe[key] = value;
    else if (["program", "hero", "addon", "media"].includes(key) && typeof value === "string" && /^[a-z-]{1,70}$/.test(value)) safe[key] = value;
    else if (["seconds", "results", "addon_count", "attempt", "status", "category_index"].includes(key) && typeof value === "number" && Number.isFinite(value)) safe[key] = Math.max(0, Math.min(3600, Math.round(value)));
    else if (["started", "phone_ready", "details", "selected", "checked", "resumed"].includes(key) && typeof value === "boolean") safe[key] = value;
  }
  return safe;
}
export function trackContactClick(link: HTMLAnchorElement): boolean {
  const channel = contactChannel(link.href);
  if (!channel) return false;
  const booking = link.closest<HTMLElement>("[data-booking-contact-program]")?.dataset;
  const params: AnalyticsParams = { channel };
  if (booking) {
    params.contact_surface = "booking_form";
    params.program = booking.bookingContactProgram || "unknown";
    if (booking.catalogDateInquiry) params.catalog_date_inquiry = booking.catalogDateInquiry;
  }
  return track("contact_click", params);
}
export function trackTransformersCatalogEntry(link: HTMLAnchorElement): void {
  const entry = link.dataset.transformersCatalogEntry;
  if (entry !== "home_hero" && entry !== "home_programs") return;
  if (!analyticsAllowed() || window.location.pathname !== "/") return;
  if (link.origin !== window.location.origin || link.pathname !== "/transformers") return;
  try {
    window.ym?.(METRIKA_ID, "params", { transformers_catalog_entry: entry });
  } catch { /* Analytics must not block navigation. */ }
}

export function analyticsAllowed(): boolean {
  try { return window.location.hostname === "mu56.ru" && localStorage.getItem(ANALYTICS_CHOICE) === "accepted" && window.mu56AnalyticsReady === true; } catch { return false; }
}
export function track(goal: Goal, params: AnalyticsParams = {}): boolean {
  if (typeof window === "undefined" || !analyticsAllowed() || !window.ym || !(goal in goals)) return false;
  const page = safePath(window.location.pathname);
  if (!page) return false;
  try { window.ym(METRIKA_ID, "reachGoal", goal, { ...safeParams(params), page, schema: "v1" }); return true; } catch { return false; }
}
export function priceBand(amount?: number): string {
  return amount === undefined ? "unknown" : amount < 5000 ? "under_5000" : amount < 10000 ? "5000_9999" : amount < 15000 ? "10000_14999" : "15000_plus";
}
