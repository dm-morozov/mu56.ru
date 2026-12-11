import type { Character, Offering, Price } from "./types";
import { businessProfiles, contactHours, contacts } from "./contacts";
import { transformerFilm } from "./transformer-film";

export const siteOrigin = new URL(process.env.SITE_URL || "https://mu56.ru").origin;
export const indexingEnabled = process.env.SITE_INDEXING_ENABLED === "true";
export function crawlerRules(enabled: boolean) {
  if (!enabled) return [{ userAgent: "*", disallow: "/" }];
  return [{ userAgent: "*", allow: "/", disallow: ["/api/", "/admin/", "/privacy", "/consent"] }, { userAgent: "OAI-SearchBot", allow: "/", disallow: ["/api/", "/admin/", "/privacy", "/consent"] }];
}
export const absoluteUrl = (path: string) => new URL(path, `${siteOrigin}/`).href;
export const socialPreviewImage: { url: string; alt: string; width?: number; height?: number; type?: string } = {
  url: absoluteUrl("/media/social-preview-20261008-v5.jpg"),
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "Мир Улыбок — праздник, который дети не забудут. Аниматоры, трансформеры и шоу в Оренбурге.",
};
export const siteOpenGraph = {
  locale: "ru_RU", type: "website" as const, siteName: "Мир Улыбок", images: [socialPreviewImage],
};
export const servicePath = (kind: string, slug: string) => ({ animation: "/animators", transformer: `/transformers/${slug}`, package: `/packages/${slug}`, show: `/shows/${slug}`, extra: `/extras/${slug}`, seasonal: "/new-year" } as Record<string, string>)[kind];
export const characterCanonical = (slug: string) => ["bumblebee", "optimus-prime", "iron-man"].includes(slug) ? `/transformers/${slug}` : ["ded-moroz", "snegurochka", "new-year-duo"].includes(slug) ? "/new-year" : `/characters/${slug}`;
export function shortDescription(text: string) {
  const normalized = text.replace(/\s+/g, " ").trim();
  const characters = Array.from(normalized);
  if (characters.length <= 180) return normalized;
  // Keep the existing compact snippet budget, without ending in half a word.
  // Count Unicode code points so even an unusually long token stays valid text.
  const prefix = characters.slice(0, 179).join("");
  const boundary = characters[179] === " " ? prefix.length : prefix.lastIndexOf(" ");
  return `${(boundary > 0 ? prefix.slice(0, boundary) : prefix).trimEnd()}…`;
}
export const serializeJsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
export function pageMetadata(title: string, description: string, path: string) {
  // Most titles already include the city; avoid the root template repeating it.
  const searchTitle = `${title}${title.includes("Оренбург") ? "" : " в Оренбурге"} | Мир Улыбок`;
  return { title: { absolute: searchTitle }, description: shortDescription(description), alternates: { canonical: path }, openGraph: { title: searchTitle, description: shortDescription(description), url: absoluteUrl(path), type: "website" as const, locale: "ru_RU", siteName: "Мир Улыбок", images: [socialPreviewImage] } };
}
const businessPhone = "+79033922229";

export const organization = {
  "@context": "https://schema.org", "@type": "Organization", "@id": absoluteUrl("/#organization"),
  name: "Мир Улыбок", url: absoluteUrl("/"), telephone: businessPhone,
  contactPoint: {
    "@type": "ContactPoint",
    telephone: businessPhone,
    contactType: "организация детских праздников",
    hoursAvailable: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "https://schema.org/Monday",
        "https://schema.org/Tuesday",
        "https://schema.org/Wednesday",
        "https://schema.org/Thursday",
        "https://schema.org/Friday",
        "https://schema.org/Saturday",
        "https://schema.org/Sunday",
      ],
      ...contactHours,
    },
  },
  logo: absoluteUrl("/media/logo-kite.svg"), areaServed: { "@type": "City", name: "Оренбург" },
  sameAs: [...Object.values(contacts), ...businessProfiles.map(({ href }) => href)],
  description: "Студия детских праздников в Оренбурге. Выездные аниматоры, шоу трансформеров и программы для дней рождения.",
};
export const website = {
  "@context": "https://schema.org", "@type": "WebSite", "@id": absoluteUrl("/#website"),
  name: organization.name, url: absoluteUrl("/"),
};

export function serviceOffer(item: Offering, tariff: Price, url: string) {
  const price = { price: tariff.amount_rub, priceCurrency: "RUB" };
  const offer = { "@type": "Offer", ...price, url };
  const minutes = item.duration_minutes;
  const isAnimation = item.kind === "animation" || item.kind === "transformer";
  if (!isAnimation || item.duration_is_approximate || !minutes || minutes < 0 ||
      (tariff.duration_minutes != null && tariff.duration_minutes !== minutes)) {
    return offer;
  }
  return {
    ...offer,
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      ...price,
      referenceQuantity: { "@type": "QuantitativeValue", value: minutes, unitCode: "MIN" },
    },
  };
}

export function serviceSchema(item: Offering, description: string) {
  const url = absoluteUrl(servicePath(item.kind, item.slug));
  return { "@context": "https://schema.org", "@type": "Service", name: item.name, description,
    url, provider: { "@id": absoluteUrl("/#organization") }, areaServed: { "@type": "City", name: "Оренбург" },
    offers: item.prices.filter(p => p.context === "base" && p.amount_rub > 0).map(p => ({ ...serviceOffer(item, p, url), name: p.label })),
  };
}
export function sitemapEntries(characters: Character[], offerings: Offering[], articles: {slug: string}[]) {
  const paths = ["/", "/animators", "/transformers", transformerFilm.path, "/packages", "/characters", "/shows", "/extras", "/new-year", "/gallery", "/contacts", "/reviews", "/articles", "/holidays", "/holidays/kindergarten", "/holidays/graduation", "/holidays/large-events", "/venues", "/venues/vinni-puh",
    ...characters.map(c => characterCanonical(c.slug)), ...offerings.map(o => servicePath(o.kind, o.slug)).filter(Boolean), ...articles.map(a => `/articles/${a.slug}`)];
  return [...new Set(paths)].map(path => ({ url: absoluteUrl(path) }));
}

