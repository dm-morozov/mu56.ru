import type { MetadataRoute } from "next";
import { getCharacters, getOfferings } from "@/lib/catalog";
import { getArticles } from "@/lib/editorial";
import { characterImage } from "@/lib/images";
import { absoluteUrl, characterCanonical, indexingEnabled, servicePath, sitemapEntries } from "@/lib/seo";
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
// Next writes media values directly into the XML.
const escapeXml = (value: string) => value.replace(/[&<>]/gu, character => xmlEscapes[character]);

function publicImageUrls(paths: (string | undefined)[]) {
  return [...new Set(paths.flatMap(path =>
    path && (path.startsWith("/media/") || path.startsWith("/uploads/"))
      ? [escapeXml(absoluteUrl(path))]
      : [],
  ))];
}

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!indexingEnabled) return [];
  const [characters, offerings, articles] = await Promise.all([getCharacters(), getOfferings(), getArticles()]);
  const transformerPrograms = offerings.filter(offering => offering.kind === "transformer");
  const pageImages = new Map<string, string[]>([
    ["/transformers", publicImageUrls(transformerPrograms.map(offering => characterImage(offering.slug)))],
  ]);
  for (const program of transformerPrograms) {
    const gallery = program.characters.find(character => character.slug === program.slug)?.photos ?? [];
    pageImages.set(
      servicePath(program.kind, program.slug),
      publicImageUrls([characterImage(program.slug), ...gallery.map(photo => photo.url)]),
    );
  }
  for (const character of characters) {
    if (character.slug !== "spider-man" && character.slug !== "ninja-turtle") continue;
    pageImages.set(characterCanonical(character.slug), publicImageUrls(character.photos.map(photo => photo.url)));
  }

  const watchUrl = absoluteUrl(transformerFilm.path);
  const video = {
    title: escapeXml(transformerFilm.title),
    description: escapeXml(transformerFilm.description),
    thumbnail_loc: absoluteUrl(transformerFilm.poster),
    content_loc: absoluteUrl(transformerFilm.src),
    duration: transformerFilm.durationSeconds,
    publication_date: transformerFilm.uploadDate,
  };
  return sitemapEntries(characters, offerings, articles).map(entry => {
    const pathname = new URL(entry.url).pathname;
    const lastModified = editorialRevisions.get(pathname);
    const images = pageImages.get(pathname);
    return {
      ...entry,
      ...(lastModified ? { lastModified } : {}),
      ...(images?.length ? { images } : {}),
      ...(entry.url === watchUrl ? { videos: [video] } : {}),
    };
  });
}
