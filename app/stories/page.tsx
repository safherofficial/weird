import type { Metadata } from "next";
import Link from "next/link";
import DepartmentHeader from "../components/department-header";
import DepartmentFooter from "../components/department-footer";
import GazetteCat from "../components/gazette-cat";
import { getGazetteArticles } from "./story-data";

export const metadata: Metadata = {
  title: "The Paper | WEIRD — The Trenches Gazette",
  description: "Opinion, explainers, field notes and labelled satire from the WEIRD newsroom. Public-data reporting is kept separate in the Onchain Intelligence Desk.",
  alternates: { canonical: "/stories" },
  openGraph: {
    title: "THE PAPER / WEIRD — THE TRENCHES GAZETTE",
    description: "A newsroom of questionable cats, evidence-first explainers and satirical commentary from the trenches.",
  },
  twitter: {
    card: "summary_large_image",
    title: "THE PAPER / WEIRD — THE TRENCHES GAZETTE",
    description: "Opinion, explainers and satirical dispatches from the newsroom cats.",
  },
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value + "T12:00:00Z"));
}

export default function GazetteStoriesPage() {
  const articles = getGazetteArticles();

  return (
    <main className="gazette-editorial-page" id="main-content">
      <DepartmentHeader
        statusMessage="THE PAPER / EDITORIAL DESK OPEN"
        ctaHref="/daily-office/onchain"
        ctaLabel="READ THE DATA DESK"
      />

      <div className="gazette-editorial-shell" id="content-start" tabIndex={-1}>
        <header className="gazette-paper-header">
          <div className="gazette-paper-header__meta">
            <span>WEIRD PRESS / THE PAPER</span>
            <span>OPINION · EXPLAINERS · FIELD NOTES · SATIRE</span>
          </div>
          <div className="gazette-paper-header__title">
            <div>
              <span className="gazette-editorial-kicker">THE PEOPLE'S PRESS / EDITION 001</span>
              <h1>THE <em>PAPER.</em></h1>
              <p>Stories from the trenches, written by the cats who are also in the screenshot.</p>
            </div>
            <div className="gazette-paper-header__stamp">
              <strong>NO PAID CALLS</strong>
              <span>NO BORROWED CONVICTION</span>
              <span>NO FINANCIAL ADVICE</span>
            </div>
          </div>
        </header>

        <section className="gazette-editorial-policy" aria-labelledby="gazette-editorial-policy-title">
          <div>
            <span className="gazette-editorial-kicker">HOW TO READ WEIRD</span>
            <h2 id="gazette-editorial-policy-title">EVERY STORY CARRIES<br />ITS OWN <em>LABEL.</em></h2>
          </div>
          <div className="gazette-editorial-policy__copy">
            <p><strong>OPINION</strong> is an argument. <strong>EXPLAINER</strong> is a method. <strong>SATIRE</strong> is fiction. <strong>FIELD NOTE</strong> is a character-led composite.</p>
            <p>Real market observations live in the separate Onchain Intelligence Desk, where each report links its public sources and records its collection method. The fictional daily Trenches Desk is labelled as satire. We do not present invented scenes as breaking news.</p>
            <Link href="/daily-office/onchain" className="gazette-editorial-policy__link">OPEN THE PUBLIC-DATA DESK ↗</Link>
          </div>
        </section>

        <section className="gazette-article-list" aria-labelledby="gazette-article-list-title">
          <div className="gazette-article-list__heading">
            <div>
              <span className="gazette-editorial-kicker">01 / THE CURRENT EDITION</span>
              <h2 id="gazette-article-list-title">THE LATEST <em>STORIES.</em></h2>
            </div>
            <span>{String(articles.length).padStart(2, "0")} ARTICLES / {new Set(articles.map((article) => article.author.name)).size} BYLINES</span>
          </div>

          <div className="gazette-article-grid">
            {articles.map((article, index) => (
              <article className={"gazette-article-card" + (index === 0 ? " gazette-article-card--lead" : "")} key={article.slug}>
                <Link className="gazette-article-card__link" href={"/stories/" + article.slug}>
                  <div className="gazette-article-card__visual">
                    <div className="gazette-article-card__visual-meta">
                      <span>{article.desk}</span>
                      <span>FILE / {String(index + 1).padStart(2, "0")}</span>
                    </div>
                    <GazetteCat variant={article.author.variant} size={index === 0 ? 230 : 180} />
                    <span className="gazette-article-card__portrait-label">{article.author.name}</span>
                  </div>
                  <div className="gazette-article-card__copy">
                    <div className="gazette-article-card__meta">
                      <span data-format={article.format}>{article.format}</span>
                      <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
                    </div>
                    <h3>{article.headline}</h3>
                    <p>{article.standfirst}</p>
                    <div className="gazette-article-card__byline">
                      <span>BY {article.author.name}</span>
                      <span>{article.readingMinutes} MIN READ</span>
                    </div>
                    <div className="gazette-article-card__bottom">
                      <span>READ THE STORY</span>
                      <strong aria-hidden="true">↗</strong>
                    </div>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section className="gazette-fact-separation" aria-labelledby="gazette-fact-separation-title">
          <div>
            <span className="gazette-editorial-kicker">02 / FACTS ARE NOT A PUNCHLINE</span>
            <h2 id="gazette-fact-separation-title">REAL NUMBERS.<br /><em>REAL SOURCES.</em></h2>
            <p>When WEIRD reports public DEX observations, the numbers, timestamps, limitations and source links stay visible. The satire begins after the data, not instead of it.</p>
          </div>
          <div className="gazette-fact-separation__actions">
            <span>PUBLIC SOLANA DEX SNAPSHOTS / DAILY ARCHIVE</span>
            <Link className="button button--primary" href="/daily-office/onchain">ENTER THE DATA DESK <span>↗</span></Link>
            <Link className="gazette-fact-separation__archive" href="/daily-office/onchain/archive">BROWSE THE REPORT ARCHIVE ↗</Link>
          </div>
        </section>
      </div>

      <DepartmentFooter message={["THE STORIES ARE LABELLED.", "THE RECEIPTS STAY LINKED."]} />
    </main>
  );
}
