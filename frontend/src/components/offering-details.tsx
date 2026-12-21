import Image from "next/image";
import { TravelDetails } from "./travel-details";
import { Clock3, ShieldCheck, Users } from "lucide-react";
import { Offering, basePrice, duration, rubles } from "@/lib/types";
import { characterImage, serviceImage } from "@/lib/images";
import { archivePhotoDescription } from "@/lib/archive-photo-descriptions";
import { ChooseButton } from "./choose-button";
import { ProgramExtras } from "./program-extras";
import { NewYearFormats } from "./new-year-formats";
import { extraContent } from "@/lib/extras";
import { getOccasion } from "@/lib/occasions";
import { PackageDetails } from "./package-details";
import { canChooseTransformerCompanion } from "@/lib/booking-catalog";

const defaultPhotoSizes = "(max-width: 900px) 100vw, 600px";
// At tablet widths the two-column layout crops the wide robot photos to a 3:2 frame.
const transformerPhotoSizes = `(min-width: 601px) and (max-width: 900px) calc(60vw - 48px), ${defaultPhotoSizes}`;

export function OfferingDetails({ offering, allOfferings, occasion }: { offering: Offering; allOfferings: Offering[]; occasion?: NonNullable<ReturnType<typeof getOccasion>> }) {
  if (offering.kind === "package") return <PackageDetails offering={offering} allOfferings={allOfferings} occasion={occasion} />;
  const transformer = offering.kind === "transformer";
  const bumblebeeOrOptimus = transformer && (offering.slug === "bumblebee" || offering.slug === "optimus-prime");
  const price = basePrice(offering);
  const twoHeroTariff = transformer && offering.included_performers === 2
    ? offering.duration_minutes && !offering.duration_is_approximate
      ? `за ${duration(offering.duration_minutes)} с обоими героями`
      : "за программу с обоими героями"
    : undefined;
  const extra = offering.kind === "extra" ? extraContent[offering.slug] : undefined;
  const image = transformer ? characterImage(offering.slug) : offering.kind === "seasonal" ? characterImage("new-year-duo") : extra?.image || serviceImage(offering.slug);
  const addon = offering.prices.find(p => p.context === "with_animation");
  const addonOnly = ["sound", "photographer"].includes(offering.slug);
  const hasSupermanPair = offering.slug === "iron-man" && canChooseTransformerCompanion(offering, "superman");
  if (offering.kind === "seasonal") return <div className="container new-year-offer">
    <div className="new-year-intro"><div className="detail-photo photo-mode new-year-photo"><Image loading="eager" fetchPriority="high" src={image!} alt="Дед Мороз и Снегурочка в наших новых костюмах" width={1024} height={1536} sizes="(max-width: 600px) 100vw, 500px" /></div><div><span className="eyebrow">Два героя. Настоящая встреча.</span><h2>От поздравления у ёлки<br />до <em>целого приключения.</em></h2><p>Выберите короткую встречу, поздравление с играми или путешествие в Великий Устюг за подарками. Дед Мороз и Снегурочка проводят программу вместе.</p><p>Дома, в детском саду, школе или во дворе — подберём формат под вашу компанию и площадку.</p><a className="button orange" href="#new-year-formats">Выбрать свою сказку ↓</a><p className="detail-terms">Оплата после праздника. Не понравится — можете не платить.<br />Удалённый выезд согласуем отдельно.</p></div></div>
    <NewYearFormats offering={offering} />
  </div>;
  return <div className={`container detail-layout ${!image ? "detail-layout-single" : ""}`}>
    {image ? <div className={`detail-photo photo-mode ${offering.slug === "pinata" ? "pinata-cover" : ""} service-detail-photo`}><Image loading={transformer ? "eager" : undefined} fetchPriority={transformer ? "high" : undefined} sizes={transformer ? transformerPhotoSizes : defaultPhotoSizes} src={image} alt={archivePhotoDescription(image, offering.name)} width="600" height={transformer ? 700 : 400} /></div> : null}
    <div className="detail-copy"><span className="eyebrow">{transformer ? "Два героя. Один большой праздник." : "Давайте выберем вашу программу"}</span><h2>{transformer ? "Большой герой + второй герой на выбор" : offering.name}</h2><p>{extra?.description || offering.description || "Подберём формат под вашу площадку и гостей."}</p>
      {extra && <><p className="detail-requirements">{extra.note}</p></>}<div className="detail-badges">{offering.duration_minutes && <span className="small-badge"><Clock3 size={14} />{offering.duration_is_approximate ? "Около " : ""}{duration(offering.duration_minutes)}</span>}{transformer && <span className="small-badge"><Users size={14} />{offering.included_performers} {offering.included_performers === 1 ? "аниматор" : "участника команды"}</span>}</div>
      {price && offering.kind !== "seasonal" ? <div className="detail-price">{rubles(price)}{twoHeroTariff && " "}<small>{twoHeroTariff ?? (extra ? offering.duration_minutes ? `за ${duration(offering.duration_minutes)}` : "к стоимости программы" : "за программу")}</small></div> : offering.kind !== "seasonal" && <div className="detail-price">Цену уточним</div>}
      {bumblebeeOrOptimus && <p>Трансформеров чаще приглашают на праздники детей примерно от 4 до 10 лет. Игры подбираем по возрасту детей и месту праздника.</p>}
      {transformer && <ChooseButton offering={offering.slug}>Хочу эту программу</ChooseButton>}
      {hasSupermanPair && <div id="iron-man-with-superman">
        <p>На фото рядом с Железным человеком стоит Супермен. Если хотите пригласить их вместе, проверим, свободны ли оба героя на вашу дату.</p>
        <ChooseButton offering={offering.slug} character="superman" className="button outline">Выбрать пару с Суперменом</ChooseButton>
      </div>}
      <div className="detail-tariffs">{addon && <div><span>Добавить к анимации</span><strong>+ {rubles(addon.amount_rub)}</strong></div>}{offering.prices.filter(p => p.context === "second_performer").map(p => <div key={p.code}><span>Добавить второго аниматора</span><strong>+ {rubles(p.amount_rub)}</strong></div>)}
      </div>
      {offering.requirements && <p className="detail-requirements">{offering.requirements}</p>}
      {offering.kind === "seasonal" && <NewYearFormats offering={offering} />}
      {offering.kind === "show" && <><ChooseButton offering="animation" addons={[offering.slug]}>Добавить к анимации</ChooseButton><p className="muted">Шоу продлевает программу. Анимация оплачивается отдельно — состав и итог покажем в заявке.</p></>}
      {addonOnly && <p className="muted">Доступно только вместе с нашей программой праздника.</p>}
      {!transformer && <ChooseButton offering={addonOnly ? "animation" : offering.slug} addons={addonOnly ? [offering.slug] : undefined} className={offering.kind === "show" ? "button outline" : "button orange"}>{extra?.action || (addonOnly ? "Добавить к программе" : offering.kind === "show" ? "Заказать только шоу" : "Хочу эту программу")}</ChooseButton>}<p className="detail-terms"><ShieldCheck size={15} /> Оплата после праздника. Не понравится — можете не платить.<br />Удалённый выезд оплачивается отдельно, стоимость уточним по адресу.</p>
      {transformer && <TravelDetails />}
    </div>
      {transformer && <section className="transformer-extras" aria-labelledby="transformer-extras-title" data-nosnippet="">
        <div className="section-head"><div><span className="eyebrow">Праздник с продолжением</span><h2 id="transformer-extras-title">Добавьте празднику <em>впечатлений</em></h2></div><p>После встречи с героями оба аниматора переоденутся и проведут шоу. Выберите добавку — продолжим в конструкторе.</p></div>
        <ProgramExtras offering={offering} offerings={allOfferings} />
      </section>}
  </div>;
}
