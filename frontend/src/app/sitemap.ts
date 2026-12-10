import type { MetadataRoute } from "next";
import { getCharacters, getOfferings } from "@/lib/catalog";
import { getArticles } from "@/lib/editorial";
import { absoluteUrl, indexingEnabled, sitemapEntries } from "@/lib/seo";
import { transformerFilm } from "@/lib/transformer-film";

// Significant page changes published in PR #22, confirmed by deploy job 148598727788.
const release22PublishedAt = "2026-12-10T00:31:13+05:00";
const editorialRevisions = new Map([
  ["/transformers", release22PublishedAt],
  ["/transformers/bumblebee", release22PublishedAt],
  ["/transformers/optimus-prime", release22PublishedAt],
  ["/transformers/video", release22PublishedAt],
  ["/characters/spider-man", release22PublishedAt],
  ["/characters/ninja-turtle", release22PublishedAt],
  ["/holidays/kindergarten", release22PublishedAt],
  ["/holidays/graduation", release22PublishedAt],
  ["/articles/vypusknoy-dlya-gruppy", release22PublishedAt],
]);

const xmlEscapes: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;" };
// Next writes video titles and descriptions directly into the XML.
const videoText = (value: string) => value.replace(/[&<>]/gu, character => xmlEscapes[character]);

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!indexingEnabled) return [];
  const [characters, offerings, articles] = await Promise.all([getCharacters(), getOfferings(), getArticles()]);
  const watchUrl = absoluteUrl(transformerFilm.path);
  const video = {
    title: videoText(transformerFilm.title),
    description: videoText(transformerFilm.description),
    thumbnail_loc: absoluteUrl(transformerFilm.poster),
    content_loc: absoluteUrl(transformerFilm.src),
    duration: transformerFilm.durationSeconds,
    publication_date: transformerFilm.uploadDate,
  };
  return sitemapEntries(characters, offerings, articles).map(entry => {
    const lastModified = editorialRevisions.get(new URL(entry.url).pathname);
    const datedEntry = lastModified ? { ...entry, lastModified } : entry;
    return entry.url === watchUrl ? { ...datedEntry, videos: [video] } : datedEntry;
  });
}
