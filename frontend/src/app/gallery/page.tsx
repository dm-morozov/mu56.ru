import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { PhotoGallery } from "@/components/photo-gallery";
import { offeringGalleries } from "@/lib/offering-gallery";
import { servicePath } from "@/lib/seo";
import { transformerFilm } from "@/lib/transformer-film";

const title = "Фото детских праздников в Оренбурге";
export const metadata = {
  title,
  description: "Фотографии детских праздников «Мира Улыбок» в Оренбурге. Бамблби, другие герои и игры с детьми.",
  alternates: { canonical: "/gallery" },
};

const photos = [
  ["bumblebee-live.jpg", "Бамблби и детские впечатления"],
  ["party-colour.jpg", "Игры с любимыми героями"],
  ["hatter-live.jpg", "Шляпник на празднике"],
  ["party-friends.jpg", "Весело всей компании"],
  ["party-games.jpg", "Праздник в детском саду"],
  ["bumblebee-party.jpg", "Большие герои на празднике"],
];

export default function GalleryPage() {
  return <main id="main">
    <PageIntro
      path="/gallery"
      breadcrumbLabel="Галерея"
      title={title}
      description="Костюмы, знакомство с героями и игры на праздниках из нашего архива."
    />
    <nav className="container hero-actions" aria-label="Бамблби на празднике">
      <Link className="button outline" href={servicePath("transformer", "bumblebee")}>Бамблби на день рождения</Link>
      <Link className="button outline" href={transformerFilm.path}>Видео с Бамблби и Оптимусом</Link>
    </nav>
    <PhotoGallery
      title="Маленькие моменты большого праздника"
      description="Нажмите на любой кадр, чтобы рассмотреть фотографии поближе."
      photos={[
        ...photos.map(([file, caption], index) => ({ url: `/media/${file}`, alt: caption, position: index + 1 })),
        ...offeringGalleries.pinata,
      ]}
    />
  </main>;
}
