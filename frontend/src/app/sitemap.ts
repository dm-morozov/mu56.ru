import type { MetadataRoute } from "next";
import { getCharacters, getOfferings } from "@/lib/catalog";
import { getArticles } from "@/lib/editorial";
import { absoluteUrl, indexingEnabled, sitemapEntries } from "@/lib/seo";
import { transformerFilm } from "@/lib/transformer-film";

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
  return sitemapEntries(characters, offerings, articles).map(entry =>
    entry.url === watchUrl ? { ...entry, videos: [video] } : entry,
  );
}
