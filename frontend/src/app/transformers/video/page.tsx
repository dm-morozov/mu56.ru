import Link from "next/link";
import { StructuredData } from "@/components/structured-data";
import { TransformerFilmPlayer } from "@/components/transformer-video";
import styles from "@/components/transformer-video.module.css";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { transformerFilm } from "@/lib/transformer-film";

const videoMetadata = pageMetadata("Видео с Бамблби и Оптимусом Праймом", transformerFilm.description, transformerFilm.path);
const watchUrl = absoluteUrl(transformerFilm.path);
const videoId = `${watchUrl}#video`;
const posterUrl = absoluteUrl(transformerFilm.poster);
const contentUrl = absoluteUrl(transformerFilm.src);
const duration = `PT${transformerFilm.durationSeconds}S`;

export const metadata = {
  ...videoMetadata,
  openGraph: {
    ...videoMetadata.openGraph,
    images: [{ url: posterUrl, alt: transformerFilm.title }],
  },
};

export default function TransformerWatchPage() {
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
        <Link className="text-link" href="/transformers/bumblebee">Программа Бамблби</Link>
        <Link className="text-link" href="/transformers/optimus-prime">Программа Оптимуса Прайма</Link>
        <Link className="text-link" href="/transformers">Посмотреть программы с трансформерами</Link>
      </nav>
      <section className={styles.watchDetails} aria-labelledby="video-scenes-title">
        <h2 id="video-scenes-title">Что видно в ролике</h2>
        <p>Бамблби наклоняется к детям и протягивает руку. В общем кадре рядом видны жёлтый костюм Бамблби и сине-красный костюм Оптимуса Прайма.</p>
      </section>
    </div>
  </main>;
}
