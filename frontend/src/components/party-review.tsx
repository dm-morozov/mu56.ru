import Link from "next/link";
import { ReviewCard } from "@/components/editorial-cards";
import { getReviews } from "@/lib/editorial";

// Match the chosen published stories by their defining details, without copying review text.
const stories = new Map([
  ["home-birthday", { title: "Как прошёл день рождения дома", matches: [/приглашали домой/iu, /детей в возрасте/iu] }],
  ["kindergarten-birthday", { title: "Как прошёл день рождения в детском саду", matches: [/отмечали сыну день рождения в детском саду/iu, /пригласили Дмитрия и Александра/iu] }],
  ["yard-party", { title: "Как прошёл праздник с Бамблби и Человеком-пауком во дворе", matches: [/бамблби/iu, /человека[\s-]+паука/iu, /на улице возле дома/iu] }],
  ["bumblebee", { title: "Бамблби на дне рождения на футбольном поле", matches: [/бамблби/iu, /футбольном поле/iu] }],
  ["optimus-prime", { title: "Оптимус Прайм и Человек-паук на празднике", matches: [/оптимус/iu, /человек[\s+-]+паук/iu] }],
]);

export async function PartyReview({ storyKey }: { storyKey: string }) {
  const story = stories.get(storyKey);
  if (!story) return null;

  const reviews = await getReviews().catch(() => []);
  const review = reviews.find(item =>
    item.source_label === "Avito" && story.matches.every(pattern => pattern.test(item.text))
  );
  if (!review) return null;

  const headingId = `party-review-${storyKey}`;
  return <section className="section container" aria-labelledby={headingId}>
    <div className="section-head">
      <h2 id={headingId}>{story.title}</h2>
      <Link className="text-link" href="/reviews">Все отзывы →</Link>
    </div>
    <ReviewCard review={review} />
  </section>;
}
