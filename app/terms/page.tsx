import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "../components/site-footer";
import SiteHeader from "../components/site-header";

export const metadata: Metadata = {
  title: "Terms & Editorial Disclaimer",
  description: "Terms and editorial boundaries for the WEIRD Trenches Gazette.",
  alternates: { canonical: "/terms/" },
};

const sections = [
  { title: "01 / EDITORIAL AND ENTERTAINMENT PURPOSE", paragraphs: [
    "WEIRD — The Trenches Gazette publishes commentary, cultural reporting, explainers and satire about crypto markets and online communities. The website is provided for information, criticism, education and entertainment.",
    "Nothing on the site is financial, investment, legal, tax, accounting or technical-security advice. Nothing is an offer, solicitation, recommendation or promise to buy, sell, hold or use an asset or service."
  ]},
  { title: "02 / FACTS, CLAIMS AND SATIRE", paragraphs: [
    "Factual reporting should identify sources, dates and material limitations. Claims that remain unverified must be attributed as claims. Editorial interpretation and opinion are not presented as established fact.",
    "Fictional scenarios, illustrative desk specimens and composite characters are labelled. They must not be presented as real events, quotations, transactions, reader submissions or allegations about identifiable people or projects."
  ]},
  { title: "03 / MARKET INFORMATION", paragraphs: [
    "The site does not provide trading signals, investment recommendations, personalised portfolio guidance or a promise of market performance. A market chart, indicator, public wallet address, influencer post or quoted statement is not proof of future results, beneficial ownership, endorsement or intent.",
    "Readers are responsible for independently checking original sources and deciding how to interpret information. WEIRD does not execute trades, connect wallets, move funds or interact with smart contracts."
  ]},
  { title: "04 / PEOPLE, PROJECTS AND REPUTATION", paragraphs: [
    "Commentary about identifiable people, creators, teams or projects must be grounded in relevant public evidence, fairly attributed and written with care. Disclosure of a commercial relationship is context, not proof of misconduct. An unfulfilled roadmap is not by itself proof of fraud or theft.",
    "Visitors must not use the website or its content to impersonate others, harass people, reveal private information or knowingly misrepresent fictional material as a verified report."
  ]},
  { title: "05 / READER STORIES AND SUBMISSIONS", paragraphs: [
    "The BAGHOLDER DIARIES desk may describe the editorial format for first-person reader stories. The current website does not provide a submission form or accept public uploads. A story should not be assumed to have come from a real reader unless it is explicitly identified and published with permission."
  ]},
  { title: "06 / EXTERNAL LINKS AND AVAILABILITY", paragraphs: [
    "External links are provided for reference and do not imply endorsement. Third-party sites and resources may change without notice. WEIRD does not guarantee uninterrupted availability, completeness or permanent support for every page or external resource.",
    "Editorial classifications and labels reflect the published article and its stated evidence at the time of review. They may be updated when material new information becomes available."
  ]},
  { title: "07 / OPERATOR DETAILS", paragraphs: [
    "The legal identity and contact details for the site operator have not been supplied in this release. They should be added before these terms are treated as a complete legal agreement.",
    "Last reviewed: 1 December 2026."
  ]}
];

export default function TermsPage() {
  return (
    <main className="gazette-page" id="main-content">
      <SiteHeader />
      <article className="legal-document shell" id="content-start" tabIndex={-1}>
        <div className="legal-document__meta"><span>WEIRD PRESS / READER INFORMATION</span><span>REVIEWED / 01 DEC 2026</span></div>
        <p className="eyebrow">THE SMALL PRINT / A NECESSARY SPECIES</p>
        <h1>TERMS &<br /><span>DISCLAIMER.</span></h1>
        <p className="legal-document__lead">The jokes can be sharp. The boundaries should be clear.</p>
        <div className="legal-document__notice"><strong>IMPORTANT</strong><p>WEIRD is an editorial and satire project. It is not a trading platform, wallet service, token issuer, financial adviser or source of personalised investment advice.</p></div>
        {sections.map((section) => <section className="legal-section" key={section.title}><h2>{section.title}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)}
        <div className="legal-document__actions">
          <Link className="button button--quiet" href="/privacy/">READ PRIVACY NOTICE ↗</Link>
          <Link className="button button--quiet" href="/">RETURN TO THE NEWSROOM ↗</Link>
        </div>
      </article>
      <SiteFooter />
    </main>
  );
}
