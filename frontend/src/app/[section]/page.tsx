import { notFound } from "next/navigation";
import { getOfferings } from "@/lib/catalog";
import { OfferingCard, PackageCard } from "@/components/cards";
import { ServiceCard } from "@/components/service-card";
import { PageIntro } from "@/components/page-intro";
import { PackageComparison } from "@/components/package-comparison";
import { PackageOverview } from "@/components/package-overview";
import { TransformerReview } from "@/components/transformer-review";
import { TransformerVideo } from "@/components/transformer-video";
import { ProgramQuestions } from "@/components/program-questions";

import { sortPackages } from "@/lib/packages";
import { pageMetadata } from "@/lib/seo";
const sections: Record<string, { kind: string; title: string; description: string; searchDescription?: string; eyebrow: string }> = {
  transformers: { kind: "transformer", title: "Трансформеры на праздник в Оренбурге", eyebrow: "Аниматоры на день рождения", description: "Кого ребёнок хочет увидеть на своём празднике — Бамблби или Оптимуса Прайма? Посмотрите фото костюмов и цены. Большой робот приезжает со вторым героем, чтобы играть с детьми и фотографироваться на вашей площадке.", searchDescription: "Выездное шоу трансформеров на день рождения в Оренбурге. Бамблби или Оптимус Прайм со вторым героем. Фото костюмов, цены программ и условия для квартиры." },
  packages: { kind: "package", title: "Пакеты детских праздников в Оренбурге", eyebrow: "Праздник уже собран", description: "Анимация с любимым героем и шоу на вашей площадке в Оренбурге. Сравните состав, время с ведущим и цены пяти пакетов. Музыка после программы — фоновая, пока команда собирает оборудование.", searchDescription: "Пять пакетов с аниматором и шоу в Оренбурге. Сравните состав, цены и время игр с ведущим. Фоновая музыка после программы показана отдельно." },
  shows: { kind: "show", title: "Услуги для детских праздников в Оренбурге", eyebrow: "Выберите программу и дополнения", description: "Анимация, шоу, новогодние поздравления, фотосъёмка и звук в Оренбурге. Выберите любимого героя и добавьте впечатлений — состав и цену покажем в конструкторе." },
  extras: { kind: "extra", title: "Маленькие детали большого праздника", eyebrow: "Дополнения к празднику", description: "Фотограф, аквагрим, пиньята, сахарная вата с оператором и дополнительный звук. Некоторые услуги могут идти параллельно основной программе." },
};
export async function generateMetadata({ params }: { params: Promise<{ section: string }> }) { const { section } = await params; const info = sections[section]; if (!info) return {title: "Страница не найдена"}; const title = ({transformers:"Трансформеры на праздник в Оренбурге",packages:"Пакеты детских праздников в Оренбурге",shows:"Услуги для детских праздников",extras:"Дополнения к празднику"} as Record<string,string>)[section]; return pageMetadata(title, info.searchDescription || info.description, `/${section}`); }
export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params, info = sections[section]; if (!info) notFound();
  const allOfferings = await getOfferings();
  const items = allOfferings.filter(item => section === "shows" ? item.service_position != null : item.kind === info.kind);
  if (section === "shows") items.sort((a, b) => a.service_position! - b.service_position! || a.slug.localeCompare(b.slug));
  const transformers = allOfferings.filter(item => item.kind === "transformer");
  // Several transformer programs share one entry point in the services catalog.
  const firstTransformer = items.find(item => item.kind === "transformer");
  const catalogItems = section === "shows" ? items.filter(item => item.kind !== "transformer" || item === firstTransformer) : items;
  const offerings = info.kind === "package" ? sortPackages(catalogItems) : catalogItems;
  return <main id="main"><PageIntro path={`/${section}`} breadcrumbLabel={({ transformers: "Трансформеры", packages: "Пакеты", shows: "Услуги", extras: "Дополнения к празднику" } as Record<string, string>)[section]} {...info} /><section className="container inner-content">{info.kind === "package" && <PackageOverview packages={offerings} />}{info.kind === "show" && <div className="show-catalog-note"><strong>Соберите праздник вокруг любимого героя</strong><p>Выберите анимацию или добавьте к ней шоу, фотосъёмку и звук. Выбранная услуга уже будет отмечена в конструкторе — её можно убрать или дополнить другими. Итоговую стоимость покажем в форме.</p></div>}<div className={info.kind === "package" ? "package-grid inner-packages" : "offering-grid"}>{offerings.map((item, index) => info.kind === "package" ? <PackageCard headingLevel={2} offerings={allOfferings} key={item.slug} offering={item} featured={item.slug === "full-party"} /> : section === "shows" && item.kind !== "show" ? <ServiceCard key={item.slug} offering={item} transformers={transformers} /> : (
    <OfferingCard
      key={item.slug}
      offering={item}
      aboveFold={section === "transformers" && index === 0}
      catalogDateInquiry={section === "transformers" && item.availability !== "unavailable" && (item.slug === "bumblebee" || item.slug === "optimus-prime") ? item.slug : undefined}
    />
  ))}</div>{info.kind === "package" && <PackageComparison packages={offerings} />}</section>
    {section === "transformers" && <><TransformerVideo /><TransformerReview storyKey="yard-party" /></>}
    {(section === "transformers" || section === "packages") && <ProgramQuestions program={section} />}</main>;
}
