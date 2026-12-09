import { Breadcrumbs } from "@/components/breadcrumbs";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ShieldCheck } from "lucide-react";
import { Suspense } from "react";
import { getOccasion } from "@/lib/occasions";
import { pageMetadata } from "@/lib/seo";
import { getOfferings } from "@/lib/catalog";
import { basePrice, duration, rubles } from "@/lib/types";
import { ChooseButton } from "@/components/choose-button";
import { OfferingCard, PackageCard } from "@/components/cards";
import { ExperienceLinks } from "@/components/experience-links";
import { PartyReview } from "@/components/party-review";
import { PreparationReading } from "@/components/program-reading";
import styles from "./occasion.module.css";

type Props = { params: Promise<{ occasion: string }> };
export async function generateMetadata({ params }: Props) {
  const { occasion } = await params, item = getOccasion(occasion);
  if (!item) notFound();
  const title = item.slug === "graduation"
    ? "Выпускной в детском саду и начальной школе в Оренбурге"
    : `${item.title} в Оренбурге`;
  return pageMetadata(title, item.description, `/holidays/${item.slug}`);
}
export default async function OccasionPage({ params }: Props) {
  const { occasion } = await params, item = getOccasion(occasion);
  if (!item) notFound();
  const offerings = await getOfferings();
  const largeGroup = item.slug === "large-events";
  const kindergarten = item.slug === "kindergarten";
  const groupAddons = item.soundRequired ? ["sound"] : undefined;
  const programs = item.programs.flatMap(slug => offerings.filter(program => program.slug === slug));
  const animation = offerings.find(program => program.kind === "animation");
  const birthdayAnimation = kindergarten && animation?.availability !== "unavailable" ? animation : undefined;
  const sound = offerings.find(program => program.slug === "sound");
  const animationPrice = animation && basePrice(animation), soundPrice = sound && basePrice(sound);
  const animationDuration = animation?.duration_minutes
    ? `${animation.duration_is_approximate ? "≈ " : ""}${duration(animation.duration_minutes)}`
    : undefined;
  const example = animationPrice && soundPrice && animation?.duration_minutes === 60 ? animationPrice * 2 + soundPrice : undefined;
  return <main id="main">
    <section className="container occasion-hero">
      <Breadcrumbs current={{ label: item.title, href: `/holidays/${item.slug}` }} parents={[{ label: "Праздники для групп", href: "/holidays" }]} />
      <div className="occasion-hero-grid">
        <div>
          <span className="eyebrow">{item.eyebrow}</span>
          <h1>{item.title}<em>в Оренбурге</em></h1>
          <p>{item.intro}</p>
          {birthdayAnimation && <a className={`text-link ${styles.birthdayLink}`} href="#kindergarten-birthday">
            День рождения с аниматором{animationPrice !== undefined && ` · ${rubles(animationPrice)}`} <span aria-hidden="true">↓</span>
          </a>}
          <ul>{item.points.map(point => <li key={point}><Check size={19} />{point}</li>)}</ul>
          <ChooseButton addons={groupAddons}>Подобрать программу для группы</ChooseButton>
        </div>
        <figure>
          <Image src={item.image} alt={item.imageAlt} width={850} height={650} sizes="(max-width: 800px) 100vw, 650px" fetchPriority="high" />
          <figcaption>Настоящие фотографии наших праздников</figcaption>
        </figure>
      </div>
    </section>
    {birthdayAnimation && <section id="kindergarten-birthday" className={`container ${styles.birthday}`} aria-labelledby="kindergarten-birthday-title">
      <div>
        <h2 id="kindergarten-birthday-title">Аниматор на день рождения в детском саду</h2>
        <p>Согласуйте праздник с воспитателями, а мы подберём героя и игры для именинника и его друзей с учётом возраста детей и места для программы.</p>
        <Link href="/animators" className="text-link">Аниматор в детский сад без шоу</Link>
      </div>
      <div className={styles.booking}>
        <p className={styles.price}>
          <strong>{animationPrice !== undefined ? rubles(animationPrice) : "Стоимость уточним"}</strong>
          <span>{animationDuration && `${animationDuration} · `}{birthdayAnimation.included_performers === 1 ? "один аниматор" : `участников команды: ${birthdayAnimation.included_performers}`}</span>
        </p>
        <ChooseButton offering={birthdayAnimation.slug}>Обсудить день рождения в саду</ChooseButton>
      </div>
    </section>}
    <section className="container section"><div className="section-head"><div><span className="eyebrow">Выбираем основу</span><h2>С чего начнётся <em>ваш праздник?</em></h2></div><p>{largeGroup ? "Три пакета с анимацией и шоу. «Полный Расколбас» — насыщенный вариант с двумя шоу." : kindergarten ? "Четыре пакета с играми и шоу, Бамблби и Оптимус Прайм — выберите программу для вашей группы." : "Пять пакетов с играми и шоу. Комплект мощного звука с двумя микрофонами включён в цену."}</p></div><p className="occasion-pricing-note">{kindergarten ? "Цены пакетов ниже — с одним аниматором, без комплекта мощного звука с микрофонами и без второго аниматора. Если детей больше 20, рекомендуем второго ведущего; если больше 30 — комплект мощного звука с двумя микрофонами. Дополнения выбирайте в форме. У трансформеров два героя уже входят в цену. Возможный выезд оплачивается отдельно." : largeGroup ? "Цены ниже уже включают комплект звука с двумя микрофонами. В базовом составе один аниматор; если детей больше 20, рекомендуем второго — добавьте его и выберите героя в форме пакета. Второй ведущий и удалённый выезд оплачиваются отдельно." : "Цены ниже включают комплект звука с двумя микрофонами — он обязателен для выпускного. Дополнительных ведущих и возможную доплату за выезд согласуем отдельно."}</p><div className="occasion-program-grid">{programs.map(program => program.kind === "package" ? <PackageCard occasion={item.slug} includeSound={item.soundRequired} groupSoundOptional={kindergarten} offerings={offerings} key={program.slug} offering={program} featured={program.slug === "full-party"} /> : <OfferingCard key={program.slug} offering={program} includeSound={item.soundRequired} groupSoundOptional={kindergarten} soundPrice={soundPrice} />)}</div><div className="occasion-links">{kindergarten && animation?.availability === "unavailable" && <Link href="/animators" className="text-link">Аниматор в детский сад без шоу</Link>}<Link href="/packages" className="text-link">Все пакеты</Link>{kindergarten && <Link href="/transformers" className="text-link">Все трансформеры</Link>}<Link href="/extras" className="text-link">Дополнения к празднику</Link></div>
    {item.slug === "graduation" && example && <aside className="occasion-estimate"><div><span className="eyebrow">Пример расчёта</span><h3>1 час · два аниматора · комплект звука</h3><p>Два ведущих по {rubles(animationPrice!)} и колонка с двумя микрофонами за {rubles(soundPrice!)}. Шоу и возможный выезд оплачиваются отдельно. Это пример состава, а не фиксированная цена любого выпускного.</p></div><strong>{rubles(example)}</strong></aside>}</section>
    <section className="container occasion-planning"><div><span className="eyebrow">Соберём всё по делу</span><h2>Четыре детали.<br /><em>И уже есть план.</em></h2><p>В заявке можно сразу указать эти сведения. Если пока знаете не всё — поможем определиться.</p><ChooseButton addons={groupAddons} className="button navy">Обсудить мой праздник</ChooseButton></div><ol>{item.planning.map((point, index) => <li key={point}><span>0{index + 1}</span>{point}</li>)}</ol></section>
    <section className="container section faq-section"><div><span className="eyebrow">До встречи с героями</span><h2>Что важно знать заранее</h2><div className="guarantee-card"><ShieldCheck size={27} /><h3>Гарантия хорошего праздника</h3><p>Оплата после праздника.<br />Не понравится — можете не платить.</p></div></div><div className="faq-list">{item.questions.map(([question, answer]) => <details key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}</div></section>
    {largeGroup && <ExperienceLinks />}
    {(kindergarten || item.slug === "graduation") && <PreparationReading slugs={["vypusknoy-dlya-gruppy", "podgotovka-k-priezdu-animatora", "igry-shou-i-tort"]} />}
    {kindergarten && <Suspense fallback={null}><PartyReview storyKey="kindergarten-birthday" /></Suspense>}
  </main>;
}
