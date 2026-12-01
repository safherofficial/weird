import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteFooter from "../../components/site-footer";
import SiteHeader from "../../components/site-header";
import { getDesk, getRelatedDesks, sections } from "../sections-data";

type DeskPageProps = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return sections.map((desk) => ({ slug: desk.slug }));
}

export async function generateMetadata({ params }: DeskPageProps): Promise<Metadata> {
  const { slug } = await params;
  const desk = getDesk(slug);
  if (!desk) return { title: "Desk not found" };
  return {
    title: desk.name,
    description: desk.deck,
    alternates: { canonical: "/sections/" + desk.slug + "/" },
    openGraph: {
      title: desk.name + " | WEIRD — THE TRENCHES GAZETTE",
      description: desk.deck,
      type: "article",
    },
  };
}

export default async function DeskPage({ params }: DeskPageProps) {
  const { slug } = await params;
  const desk = getDesk(slug);
  if (!desk) notFound();
  const related = getRelatedDesks(desk);

  return (
    <main id="main-content" className="gazette-page desk-page">
      <SiteHeader />
      <div className="desk-page__breadcrumb shell" id="content-start" tabIndex={-1}>
        <Link href="/">WEIRD PRESS / HEAD OFFICE</Link><span aria-hidden="true">/</span><span>{desk.number} / {desk.name}</span>
      </div>

      <section className="desk-page__hero gazette-shell" aria-labelledby="desk-title">
        <div className="desk-page__hero-copy">
          <span className="desk-page__kicker">{desk.kicker}</span>
          <p className="desk-page__category">{desk.number} / {desk.category}</p>
          <h1 id="desk-title">{desk.headline}</h1>
          <p className="desk-page__deck">{desk.deck}</p>
        </div>
        <aside className="desk-page__index">
          <span>WEIRD PRESS / DESK FILE</span><strong>{desk.number}</strong><b>{desk.name}</b>
          <small>THE TRENCHES GAZETTE</small><Link href="/#newsroom-scene">BACK TO THE NEWSROOM ↗</Link>
        </aside>
      </section>

      <section className="desk-page__mission gazette-shell" aria-labelledby="desk-mission-title">
        <div className="desk-page__section-label"><span>THE MANDATE</span><span>FILE / {desk.number}</span></div>
        <div className="desk-page__mission-grid">
          <h2 id="desk-mission-title">WHAT THIS<br /><em>DESK COVERS.</em></h2>
          <div>
            <p className="desk-page__mission-copy">{desk.mission}</p>
            <ul className="desk-page__coverage">{desk.coverage.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="desk-page__formats gazette-shell" aria-labelledby="desk-formats-title">
        <div className="desk-page__section-label"><span>THE REGULAR COLUMNS</span><span>HOW WE FILE IT</span></div>
        <h2 id="desk-formats-title">THE DESK'S <em>BEAT.</em></h2>
        <div className="desk-page__format-grid">
          {desk.formats.map((format, index) => <article className="desk-page__format" key={format.title}>
            <span>0{index + 1} / RECURRING FORMAT</span><h3>{format.title}</h3><p>{format.description}</p>
          </article>)}
        </div>
      </section>

      <article className="desk-page__specimen gazette-shell" aria-labelledby="desk-specimen-title">
        <div className="desk-page__section-label"><span>FROM THE NEWSROOM</span><span>ILLUSTRATIVE EDITION / NOT A LIVE CLAIM</span></div>
        <div className="desk-page__specimen-paper">
          <div className="desk-page__specimen-meta"><span>{desk.name}</span><span>{desk.specimen.label}</span></div>
          <h2 id="desk-specimen-title">{desk.specimen.headline}</h2>
          <p className="desk-page__specimen-standfirst">{desk.specimen.standfirst}</p>
          <div className="desk-page__specimen-body">{desk.specimen.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
          <p className="desk-page__specimen-closing">{desk.specimen.closing}</p>
        </div>
      </article>

      <section className="desk-page__standards gazette-shell" aria-labelledby="desk-standards-title">
        <div className="desk-page__section-label"><span>THE EVIDENCE STANDARD</span><span>NO SHORTCUTS</span></div>
        <h2 id="desk-standards-title">WHAT WE <em>WON'T FAKE.</em></h2>
        <div className="desk-page__standard-grid">
          {desk.standards.map((standard, index) => <div className="desk-page__standard" key={standard.title}>
            <strong>0{index + 1}</strong><div><h3>{standard.title}</h3><p>{standard.description}</p></div>
          </div>)}
        </div>
      </section>

      <section className="desk-page__related gazette-shell" aria-labelledby="desk-related-title">
        <div><span>KEEP READING / THE OTHER DESKS</span><h2 id="desk-related-title">THE CIRCUS HAS <em>OTHER ROOMS.</em></h2></div>
        <div className="desk-page__related-grid">
          {related.map((item) => <Link className="desk-page__related-card" href={"/sections/" + item.slug + "/"} key={item.slug}>
            <span>{item.number} / {item.category}</span><strong>{item.name}</strong><b aria-hidden="true">↗</b>
          </Link>)}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
