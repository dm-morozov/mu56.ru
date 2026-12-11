import { notFound } from "next/navigation";
import { getOfferings } from "@/lib/catalog";
import { PageIntro } from "@/components/page-intro";
import { CharacterGallery } from "@/components/character-gallery";
import { NewYearExtras } from "@/components/new-year-extras";
import { OfferingDetails } from "@/components/offering-details";
import { pageMetadata, serviceSchema } from "@/lib/seo";
import { StructuredData } from "@/components/structured-data";
import { ProgramQuestions } from "@/components/program-questions";
import { DeferredVideo } from "@/components/deferred-video";
import { duration, rubles, type Offering } from "@/lib/types";

const newYearPath = "/new-year";
const newYearTitle = "Дед Мороз и Снегурочка в Оренбурге";
const fallbackDescription = "Дед Мороз и Снегурочка вместе: поздравления на дому, в саду и школе в Оренбурге. Сравните программы, цены и тарифы на 31 декабря. Подарки для вручения передают родители.";

function shortGreetingSummary(offering?: Offering) {
  const tariff = offering?.prices.find(price => price.code === "minutes-15" && price.context === "base");
  if (!tariff || !tariff.duration_minutes || tariff.duration_minutes < 0 || tariff.amount_rub <= 0 || offering?.availability === "unavailable") return "";
  return `Поздравление у ёлки — ${rubles(tariff.amount_rub)} за ${duration(tariff.duration_minutes)}.`;
}

export async function generateMetadata() {
  const offerings = await getOfferings();
  const greeting = shortGreetingSummary(offerings.find(item => item.slug === "new-year"));
  const description = greeting
    ? `Дед Мороз и Снегурочка приедут вместе. ${greeting} Вечером 31 декабря и в новогоднюю ночь действуют отдельные тарифы.`
    : fallbackDescription;
  const metadata = pageMetadata("Дед Мороз и Снегурочка на дом в Оренбурге", description, newYearPath);
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      images: [{ url: "/media/new-year/duo-studio.jpg", width: 1024, height: 1536, alt: "Дед Мороз и Снегурочка — Мир Улыбок" }],
    },
  };
}

export default async function NewYearPage() {
  const offerings = await getOfferings();
  const item = offerings.find(program => program.slug === "new-year");
  if (!item) notFound();

  const intro = [
    "В этой программе всегда два героя вместе. Приедем домой, в детский сад, школу или на другую вашу площадку.",
    shortGreetingSummary(item),
    "Дату и формат поздравления согласуем заранее.",
  ].filter(Boolean).join(" ");

  return <main id="main">
    <StructuredData data={serviceSchema(item, "Дед Мороз и Снегурочка: новогоднее поздравление двумя героями на вашей площадке в Оренбурге.")} />
    <PageIntro path={newYearPath} breadcrumbLabel="Новый год" title={newYearTitle} eyebrow="Новый год с Миром Улыбок" description={intro} />
    <OfferingDetails offering={item} allOfferings={offerings} />
    <section className="container character-gallery new-year-video-section">
      <div className="section-head">
        <div><span className="eyebrow">Такие встречи уже случались</span><h2>Новогодняя встреча — в видео</h2></div>
        <p>Посмотрите видео с нашей новогодней встречи. Атмосфера праздника — в движении, голосах и улыбках.</p>
      </div>
      <figure className="new-year-video">
        <DeferredVideo src="/media/new-year/new-year-party.mp4" poster="/media/new-year/video-poster-studio.webp" label="Видео новогодней встречи с Дедом Морозом и Снегурочкой" />
        <figcaption>Новогодняя встреча с Миром Улыбок. Нажмите на воспроизведение, чтобы посмотреть видео со звуком.</figcaption>
      </figure>
    </section>
    <CharacterGallery photos={item.characters.find(character => character.slug === "new-year-duo")?.photos} name="Дед Мороз и Снегурочка" />
    <NewYearExtras offerings={offerings} />
    <ProgramQuestions program="new-year" />
  </main>;
}
