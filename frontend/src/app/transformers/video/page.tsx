import Link from "next/link";
import { StructuredData } from "@/components/structured-data";
import { TransformerFilmPlayer } from "@/components/transformer-video";
import styles from "@/components/transformer-video.module.css";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { transformerFilm } from "@/lib/transformer-film";

const videoMetadata = pageMetadata("Видео с Бамблби и Оптимусом Праймом", transformerFilm.description, transformerFilm.path);

export const metadata = {
  ...videoMetadata,
  openGraph: {
    ...videoMetadata.openGraph,
    images: [{ url: absoluteUrl(transformerFilm.poster), alt: transformerFilm.title }],
  },
};

export default function TransformerWatchPage() {
  return <main id="main" className="section container">
    <div className={styles.watch}>
      <h1>{transformerFilm.title}</h1>
      <StructuredData data={{
        "@context": "https://schema.org",
        "@type": "VideoObject",
        name: transformerFilm.title,
        description: transformerFilm.description,
        thumbnailUrl: absoluteUrl(transformerFilm.poster),
        contentUrl: absoluteUrl(transformerFilm.src),
        uploadDate: transformerFilm.uploadDate,
        duration: transformerFilm.duration,
      }} />
      <TransformerFilmPlayer watchPage />
      <nav aria-label="Программы трансформеров"><Link href="/transformers">Посмотреть программы с трансформерами</Link></nav>
    </div>
  </main>;
}
