import { PageIntro } from "@/components/page-intro";
import Image from "next/image";
import Link from "next/link";
import { ChooseButton } from "@/components/choose-button";
import { businessProfiles, contactHours, messengers, socialProfiles } from "@/lib/contacts";
import { travelAgreement, travelCost, travelHref } from "@/lib/travel";
export const metadata = { title: "Контакты", description: "Свяжитесь с «Миром Улыбок» в Оренбурге: телефон, Telegram и MAX. Обсудим дату, выезд, персонажей и программу детского праздника.", alternates: { canonical: "/contacts" } };
export default function ContactsPage() {
  return <main id="main">
    <PageIntro path="/contacts" breadcrumbLabel="Контакты" title="Контакты «Мира Улыбок»" eyebrow="Давайте устроим праздник" description="Позвоните, напишите в Telegram или MAX, оставьте заявку. Обсудим идеи, свободную дату и выезд на вашу площадку." />
    <section className="container inner-content">
      <div className="contact-panel">
        <div>
          <div className="contact-person">
            <div className="contact-avatar"><Image src="/media/dmitry-morozov-avatar.webp" width={88} height={88} sizes="(max-width: 600px) 92px, 146px" alt="Дмитрий Морозов, основатель «Мира Улыбок»" /></div>
            <div>
              <strong className="contact-person-name">Дмитрий Морозов</strong>
              <span className="contact-person-role">Основатель «Мира Улыбок»</span>
              <a className="contact-number" href="tel:+79033922229">+7 903 392-22-29</a>
            </div>
          </div>
          <p><strong>{`На связи ежедневно, ${contactHours.opens}–${contactHours.closes}.`}</strong><br />Время по Оренбургу, без выходных.</p>
          <div className="contact-channels">{messengers.map(item => <a key={item.name} className="button outline" href={item.href} target="_blank" rel="noopener noreferrer">Написать в {item.name} ↗</a>)}</div>
          <h2 className="contact-social-title">Больше наших праздников</h2>
          <div className="contact-channels">{socialProfiles.map(item => <a key={item.name} className="text-link" href={item.href} target="_blank" rel="noopener noreferrer">{item.name} ↗</a>)}</div>
          <h2 className="contact-social-title">Выезд по Оренбургу и области</h2>
          <p className="contact-travel">Приезжаем домой, в кафе, детский сад, школу или на дачу. {travelAgreement} {travelCost}</p>
          <p><Link className="text-link" href={travelHref}>Как договориться о выезде в посёлок или СНТ →</Link></p>
          <h2 className="contact-social-title">Профили «Мира Улыбок»</h2>
          <div className="contact-channels">{businessProfiles.map(item => <a key={item.name} className="text-link" href={item.href} target="_blank" rel="noopener noreferrer">{item.name} ↗</a>)}</div>
          <h2 className="contact-social-title">Праздники на Ульянова, 81</h2>
          <p>Проводим праздники в кондитерском доме «Винни-Пух» на ул. Ульянова, 81 в Оренбурге. Чтобы забронировать праздник на этой площадке, позвоните или напишите нам. Согласуем дату, время и программу.</p>
          <p><Link className="text-link" href="/venues/vinni-puh">Фотографии и программы в «Винни-Пухе» →</Link></p>
        </div>
        <div className="contact-introduction">
          <span className="eyebrow">Давайте знакомиться</span>
          <h2>Праздники — моё дело с 2008 года</h2>
          <p>Я Дмитрий, основатель «Мира Улыбок». Лично провёл более 15 тысяч праздников. Сегодня вместе с командой подбираем героев и программу под возраст, интересы ребёнка и вашу компанию гостей.</p>
          <p className="contact-guarantee"><strong>Оплата после праздника.</strong><br />Не понравится — можете не платить.</p>
          <p>Расскажите о вашей идее — поможем выбрать подходящий формат.</p>
          <ChooseButton>Подобрать мой праздник</ChooseButton>
        </div>
      </div>
    </section>
  </main>;
}
