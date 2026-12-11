import Link from "next/link";
import { StructuredData } from "@/components/structured-data";
import { TransformerFilmPlayer } from "@/components/transformer-video";
import styles from "@/components/transformer-video.module.css";
import { getOfferings } from "@/lib/catalog";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { transformerFilm } from "@/lib/transformer-film";
import { basePrice, duration as formatDuration, rubles } from "@/lib/types";

const videoMetadata = pageMetadata("Видео с Бамблби и Оптимусом Праймом", transformerFilm.description, transformerFilm.path);
const watchUrl = absoluteUrl(transformerFilm.path);
const videoId = `${watchUrl}#video`;
const posterUrl = absoluteUrl(transformerFilm.poster);
const contentUrl = absoluteUrl(transformerFilm.src);
const duration = `PT${transformerFilm.durationSeconds}S`;
const programs = [
  { slug: "bumblebee", label: "Программа Бамблби" },
  { slug: "optimus-prime", label: "Программа Оптимуса Прайма" },
];

export const metadata = {
  ...videoMetadata,
  openGraph: {
    ...videoMetadata.openGraph,
    images: [{ url: posterUrl, alt: transformerFilm.title }],
  },
};

export default async function TransformerWatchPage() {
  const offerings = await getOfferings();
  return <main id="main" className="section container" itemScope itemType="https://schema.org/VideoObject" itemID={videoId}>
    <div id="video" className={styles.watch}>
      <h1 itemProp="name">{transformerFilm.title}</h1>
      <link itemProp="url" href={watchUrl} />
      <link itemProp="contentUrl" href={contentUrl} />
      <link itemProp="thumbnailUrl" href={posterUrl} />
      <meta itemProp="description" content={transformerFilm.description} />
      <meta itemProp="duration" content={duration} />
      <meta itemProp="isFamilyFriendly" content="true" />
      <meta itemProp="uploadDate" content={transformerFilm.uploadDate} />
      <span itemProp="thumbnail" itemScope itemType="https://schema.org/ImageObject">
        <link itemProp="contentUrl" href={posterUrl} />
      </span>
      <StructuredData data={{
        "@context": "https://schema.org",
        "@type": "VideoObject",
        "@id": videoId,
        name: transformerFilm.title,
        description: transformerFilm.description,
        thumbnailUrl: posterUrl,
        contentUrl,
        uploadDate: transformerFilm.uploadDate,
        duration,
      }} />
      <TransformerFilmPlayer watchPage />
      <nav aria-label="Программы трансформеров">
        {programs.map(({ slug, label }) => {
          const offering = offerings.find(item => item.kind === "transformer" && item.slug === slug);
          const amount = offering && offering.availability !== "unavailable" ? basePrice(offering) : undefined;
          const minutes = offering?.duration_is_approximate ? null : offering?.duration_minutes;
          return <Link key={slug} className="text-link" href={`/transformers/${slug}`}>
            <span>{label}{amount !== undefined && <> — {rubles(amount)}{minutes ? ` за ${formatDuration(minutes)}` : ""}</>}</span>
          </Link>;
        })}
        <Link className="text-link" href="/transformers">Посмотреть программы с трансформерами</Link>
      </nav>
      <section className={styles.watchDetails} aria-labelledby="video-scenes-title">
        <h2 id="video-scenes-title">Что видно в ролике</h2>
        <p>Бамблби наклоняется к детям и протягивает руку. В общем кадре рядом видны жёлтый костюм Бамблби и сине-красный костюм Оптимуса Прайма.</p>
      </section>
    </div>
  </main>;
}
