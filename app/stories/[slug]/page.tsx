import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import DepartmentHeader from "../../components/department-header";
import DepartmentFooter from "../../components/department-footer";
import GazetteCat from "../../components/gazette-cat";
import DepartmentPublicShare from "../../components/department-public-share";
import { buildDepartmentShareText } from "../../lib/department-share-copy";
import { getGazetteArticle, getGazetteArticles } from "../story-data";

type StoryPageProps = {
  params: Promise<{ slug: string }>;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(value + "T12:00:00Z"));
}

function buildShareText(article: NonNullable<ReturnType<typeof getGazetteArticle>>) {
  return buildDepartmentShareText({
    opening: "WEIRD / THE TRENCHES GAZETTE.",
    finding: article.headline + " " + article.shareFinding,
    punchline: "By " + article.author.name + ".",
    evidence: article.format + " / " + article.desk + ".",
    invitation: "Read the full story.",
  });
}

export function generateStaticParams() {
  return getGazetteArticles().map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: StoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getGazetteArticle(slug);
  if (!article) {
    return {
      title: "Story not found",
      robots: { index: false, follow: false },
    };
  }

  const title = article.headline.replace(/\.$/, "");
  const image = "/stories/" + article.slug + "/opengraph-image";
  return {
    title,
    description: article.standfirst,
    alternates: { canonical: "/stories/" + article.slug },
    authors: [{ name: article.author.name }],
    openGraph: {
      title: title + " | WEIRD — THE TRENCHES GAZETTE",
      description: article.standfirst,
      type: "article",
      publishedTime: new Date(article.publishedAt + "T12:00:00Z").toISOString(),
      authors: [article.author.name],
      tags: article.tags,
      images: [{ url: image, width: 1200, height: 630, alt: "WEIRD Gazette story: " + title }],
    },
    twitter: {
      card: "summary_large_image",
      title: title + " | WEIRD — THE TRENCHES GAZETTE",
      description: article.standfirst,
      images: [image],
    },
  };
}

export default async function GazetteStoryPage({ params }: StoryPageProps) {
  const { slug } = await params;
  const article = getGazetteArticle(slug);
  if (!article) notFound();

  const shareText = buildShareText(article);
  const related = getGazetteArticles().filter((candidate) => candidate.slug !== article.slug).slice(0, 2);

  return (
    <main className="gazette-editorial-page" id="main-content">
      <DepartmentHeader
        statusMessage={"THE PAPER / " + article.format}
        ctaHref="/stories"
        ctaLabel="BACK TO THE PAPER"
      />

      <div className="gazette-editorial-shell" id="content-start" tabIndex={-1}>
        <nav className="gazette-story-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">WEIRD</Link>
          <span>/</span>
          <Link href="/stories">THE PAPER</Link>
          <span>/</span>
          <span>{article.desk}</span>
        </nav>

        <article className="gazette-longform">
          <header className="gazette-longform__header">
            <div className="gazette-longform__classification">
              <span data-format={article.format}>{article.format}</span>
              <span>{article.desk}</span>
              <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
            </div>
            <h1>{article.headline}</h1>
            <p className="gazette-longform__standfirst">{article.standfirst}</p>
            <div className="gazette-longform__byline">
              <div className="gazette-longform__portrait">
                <GazetteCat variant={article.author.variant} size={128} />
              </div>
              <div className="gazette-longform__author">
                <span>BYLINE / WEIRD PRESS</span>
                <strong>{article.author.name}</strong>
                <small>{article.author.role} · {article.readingMinutes} MIN READ</small>
              </div>
              <div className="gazette-longform__issue">
                <strong>WG / 001</strong>
                <span>THE TRENCHES GAZETTE</span>
              </div>
            </div>
          </header>

          <div className="gazette-longform__body">
            <p className="gazette-longform__opening">{article.opening}</p>
            {article.sections.map((section, index) => (
              <section className="gazette-longform__section" key={section.heading}>
                <span className="gazette-longform__section-number">{String(index + 1).padStart(2, "0")} / FILED</span>
                <h2>{section.heading}</h2>
                {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                {index === 1 && (
                  <blockquote className="gazette-longform__pullquote">
                    <span>THE EDITORIAL LINE</span>
                    <p>“{article.pullQuote}”</p>
                  </blockquote>
                )}
              </section>
            ))}
            <aside className="gazette-longform__editorial-note" aria-label="Editorial classification and disclosure">
              <span>EDITORIAL CLASSIFICATION / DISCLOSURE</span>
              <p>{article.editorialNote}</p>
            </aside>
            <div className="gazette-longform__tags">
              {article.tags.map((tag) => <span key={tag}>{tag}</span>)}
            </div>
          </div>

          <footer className="gazette-longform__share">
            <div>
              <span className="gazette-editorial-kicker">PASS IT ON / NOT AS FINANCIAL ADVICE</span>
              <h2>GOOD STORIES TRAVEL.</h2>
              <p>Share the article with its label, byline and context intact.</p>
            </div>
            <div className="gazette-longform__share-actions">
              <DepartmentPublicShare
                title={article.headline + " | WEIRD"}
                shareText={shareText}
                casePath={"/stories/" + article.slug}
                resourceLabel="ARTICLE"
              />
            </div>
          </footer>
        </article>

        <section className="gazette-related-stories" aria-labelledby="gazette-related-title">
          <div className="gazette-related-stories__heading">
            <span className="gazette-editorial-kicker">MORE FROM THE NEWSROOM</span>
            <h2 id="gazette-related-title">KEEP READING.</h2>
          </div>
          <div className="gazette-related-stories__grid">
            {related.map((item) => (
              <Link href={"/stories/" + item.slug} key={item.slug}>
                <span>{item.format} / {item.desk}</span>
                <strong>{item.headline}</strong>
                <small>BY {item.author.name} ↗</small>
              </Link>
            ))}
          </div>
          <Link className="gazette-related-stories__back" href="/stories">RETURN TO ALL STORIES ↗</Link>
        </section>
      </div>

      <DepartmentFooter message={["THE STORY HAS BEEN FILED.", "THE RECEIPTS REMAIN OPEN FOR REVIEW."]} />
    </main>
  );
}
