import Link from "next/link";
import { ChooseButton } from "./choose-button";
import { travelAgreement, travelCost } from "@/lib/travel";
import "./animation-planning.css";

const venues = [
  {
    title: "Аниматор на дом",
    text: "Для игр понадобится свободное место. Перед праздником обсудим число детей, проходы и вещи, которые лучше убрать. Для большого костюма отдельно проверим высоту потолка и двери.",
    links: [
      { href: "/articles/podgotovka-k-priezdu-animatora", text: "Как подготовиться к приезду аниматора" },
      { href: "/transformers", text: "Условия для больших героев" },
    ],
  },
  {
    title: "В кафе или детской студии",
    text: "Вы выбираете и бронируете площадку, мы приезжаем с программой. Заранее согласуйте с площадкой время, место для игр и возможность выбранного шоу.",
    links: [{ href: "/packages#compare", text: "Сравнить программы с шоу" }],
  },
  {
    title: "В детском саду, школе или на улице",
    text: "Для праздника на улице обсудим погоду, а для большой компании — число детей, ведущих и звук.",
    links: [
      { href: "/holidays/kindergarten", text: "День рождения в детском саду" },
      { href: "/holidays/large-events", text: "Праздники для групп" },
    ],
  },
];

export function AnimationPlanning() {
  return <section className="container animation-planning" aria-labelledby="animation-planning-title">
    <div className="section-head"><div><span className="eyebrow">Выезд на вашу площадку</span><h2 id="animation-planning-title">Где будет <em>праздник?</em></h2></div><p>Игры и состав подбираем под вашу компанию. До заказа проверим, что программе подходит место, которое вы выбрали.</p></div>
    <div className="animation-venue-grid">
      {venues.map(venue => <article key={venue.title}>
        <h3>{venue.title}</h3>
        <p>{venue.text}</p>
        <div className="animation-venue-links">
          {venue.links.map(link => <Link className="text-link" key={link.href} href={link.href}>{link.text} →</Link>)}
        </div>
      </article>)}
    </div>
    <div className="animation-booking" id="vyezd">
      <div>
        <h3>Как заказать аниматора за город?</h3>
        <p>{travelAgreement} Приезжаем в Ростоши, Экодолье, Нежинку и Пригородный.
          Для праздника в Саракташе или Чёрном Отроге проверим время в пути.</p>
        <ol>
          <li><strong>В поле «Пожелания»</strong> напишите посёлок или название СНТ и ориентир у въезда.</li>
          <li><strong>Уточните дату и время,</strong> возраст и число детей. Для трансформера в доме нужен потолок от 2,30 м.</li>
          <li><strong>Проверим, свободен ли герой.</strong> {travelCost} Оплата после праздника.</li>
        </ol>
      </div>
      <ChooseButton offering="animation">Обсудить выезд и дату</ChooseButton>
    </div>
  </section>;
}
