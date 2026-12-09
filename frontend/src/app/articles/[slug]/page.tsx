import { Breadcrumbs } from "@/components/breadcrumbs";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle, getArticles, articleDate } from "@/lib/editorial";
import { getOfferings, getCharacters } from "@/lib/catalog";
import { ArticlePlanning } from "@/components/article-planning";
import { offeringUrl } from "@/lib/images";
import { ChooseButton } from "@/components/choose-button";
import { PhotoGallery } from "@/components/photo-gallery";
import { articleStories } from "@/lib/article-stories";

import { absoluteUrl } from "@/lib/seo";
import { StructuredData } from "@/components/structured-data";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params, article = await getArticle(slug);
  if (!article) return { title: "Статья не найдена" };
  return { title: article.seo_title || article.title, description: article.seo_description || article.excerpt, alternates: { canonical: `/articles/${slug}` }, openGraph: { type: "article", title: article.title, description: article.excerpt, publishedTime: article.published_at } };
}
export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params, article = await getArticle(slug);
  if (!article) notFound();
  const story = articleStories[slug];
  const [offerings, articles, characters] = await Promise.all([getOfferings(), getArticles(), (slug === "kak-vybrat-geroya" || story) ? getCharacters() : Promise.resolve([])]);
  const archive = characters.find(item => item.slug === "tiktok")?.photos || [];
  const photos = story ? story.photoIndexes.flatMap(index => archive[index] ? [archive[index]] : []) : [];
  const blocks = article.body.split(/\n\s*\n/).filter(Boolean);
  const headings = blocks.flatMap((block, index) => block.startsWith("## ") ? [{ id: `section-${index}`, title: block.slice(3) }] : []);
  return <main id="main">
    <StructuredData data={{"@context":"https://schema.org","@type":"Article",headline:article.title,description:article.excerpt,datePublished:article.published_at,author:story ? {"@type":"Person",name:"Дмитрий Морозов"} : {"@type":"Organization",name:"Мир Улыбок"},publisher:{"@id":absoluteUrl("/#organization")},mainEntityOfPage:absoluteUrl(`/articles/${slug}`),inLanguage:"ru-RU"}} />
    <article className="container article-detail">
      <Breadcrumbs current={{ label: article.title, href: `/articles/${slug}` }} parents={[{ label: "Идеи для родителей", href: "/articles" }]} />
      <header>
        <span className="eyebrow">{story ? "Дмитрий Морозов · Из практики" : "Мир Улыбок · Для родителей"}</span>
        <h1>{article.title}</h1>
        <p className="article-lead">{article.excerpt}</p>
        <time dateTime={article.published_at}>{articleDate(article.published_at)}</time>
        {slug === "vypusknoy-dlya-gruppy" && <p>
          <Link className="text-link" href="/holidays/graduation">Посмотреть программы выпускного в Оренбурге</Link>
        </p>}
      </header>
      {headings.length > 1 && <nav className="article-toc" aria-label="Оглавление статьи">
        <strong>В этой статье</strong>
        <ul>{headings.map(heading => <li key={heading.id}><a href={`#${heading.id}`}>{heading.title}</a></li>)}</ul>
      </nav>}
      <div className="article-body">{blocks.map((block, index) => block.startsWith("## ") ? <h2 id={`section-${index}`} key={index}>{block.slice(3)}</h2> : <p key={index}>{block}</p>)}</div>
      {photos.length > 0 && <PhotoGallery photos={photos} title="Общие игры и работа ведущих" description="Фотографии из архива «Мира Улыбок»: игры на свежем воздухе и ведущие TikTok. Кадры иллюстрируют формат, о котором рассказывает Дмитрий." />}
      <ArticlePlanning slug={slug} offerings={offerings} articles={articles} characters={characters} />
      <aside className="article-cta">
        <span className="eyebrow">От идеи — к празднику</span>
        <h2>Обсудим вашу программу?</h2>
        <p>Расскажите о ребёнке, гостях и площадке — вместе выберем формат.</p>
        {article.related_offering && <Link className="text-link" href={article.related_offering.kind === "animation" ? "/animators" : offeringUrl(article.related_offering.kind, article.related_offering.slug)}>{article.related_offering.name} →</Link>}
        <ChooseButton offering={article.related_offering?.slug}>Обсудить праздник</ChooseButton>
      </aside>
      <Link className="text-link" href="/articles">← Все статьи</Link>
    </article>
  </main>;
}
