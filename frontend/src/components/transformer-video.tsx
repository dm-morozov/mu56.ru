import Link from "next/link";
import { transformerFilm } from "@/lib/transformer-film";
import { DeferredVideo } from "./deferred-video";
import styles from "./transformer-video.module.css";

export function TransformerVideo() {
  return <section id="video" className="section container" aria-labelledby="transformer-video-title">
    <div className="section-head">
      <h2 id="transformer-video-title">Бамблби и Оптимус на одном празднике</h2>
    </div>
    <TransformerFilmPlayer />
  </section>;
}

export function TransformerFilmPlayer({ watchPage = false }: { watchPage?: boolean }) {
  return <figure className={styles.film}>
    <DeferredVideo src={transformerFilm.src} poster={transformerFilm.poster} label={transformerFilm.label} eagerPoster={watchPage} />
    <figcaption>
      {transformerFilm.caption}
      {!watchPage && <><br /><Link href={transformerFilm.path}>Открыть страницу видео</Link></>}
    </figcaption>
  </figure>;
}
