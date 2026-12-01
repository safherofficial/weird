import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "../components/site-footer";
import SiteHeader from "../components/site-header";

export const metadata: Metadata = {
  title: "Privacy Notice",
  description: "How WEIRD handles technical website requests, theme preferences and the external 3D model viewer.",
  alternates: { canonical: "/privacy/" },
};

const sections = [
  { title: "01 / WHAT THIS SITE IS", paragraphs: [
    "WEIRD — The Trenches Gazette is an independent editorial and satire website about crypto culture. It does not offer trading, token sales, investment products, wallet connections or financial advice.",
    "This notice describes the current website implementation. It is an operational explanation and should not be treated as a guarantee of legal compliance in every jurisdiction."
  ]},
  { title: "02 / INFORMATION YOU PROVIDE", paragraphs: [
    "The website does not require visitor accounts, email registration, wallet connection, user submissions or profile creation. It has no application database for reader accounts, comments or submitted stories.",
    "The editorial examples on the site are written content. Where an example is fictional or composite, the page labels it accordingly. No private information is requested to read the website."
  ]},
  { title: "03 / BROWSER STORAGE", paragraphs: [
    "The optional theme selector stores the selected visual theme in the browser's localStorage so the preference can persist on that device. This preference is not sent to WEIRD and is not used to create an identity or behavioural profile.",
    "The site does not use this storage for achievement tracking, visitor scoring, a passport, saved investment cases or cross-device synchronization. Visitors can clear the preference by clearing this site's browser storage."
  ]},
  { title: "04 / THE 3D NEWSROOM AND THIRD-PARTY RESOURCES", paragraphs: [
    "The interactive newsroom loads its 3D model from this website and uses the model-viewer library loaded from Google's ajax.googleapis.com content delivery domain. When the 3D newsroom is opened, the browser may request that script from the external provider. The provider may process technical request information under its own terms and privacy documentation.",
    "The site uses Next.js font optimization to bundle DM Mono and Space Grotesk font files with the application. Font files are served from the site's hosting origin rather than requested directly from Google Fonts at runtime."
  ]},
  { title: "05 / HOSTING AND TECHNICAL LOGS", paragraphs: [
    "The public website is hosted through GitHub Pages. Like other web hosting services, the hosting infrastructure may process technical request information such as IP address, requested path, browser information and operational or security logs to deliver and protect the service. The hosting provider controls its own log handling and retention.",
    "WEIRD does not operate a separate visitor analytics database, advertising profile, tracking pixel or cross-site behavioural tracking system in this release."
  ]},
  { title: "06 / EXTERNAL LINKS", paragraphs: [
    "Editorial pages may link to public documents, social platforms or other websites. Opening an external link takes the visitor to a third party whose privacy and content practices are outside WEIRD's control. Review that provider's own information before submitting data."
  ]},
  { title: "07 / CONTACT AND REVIEW", paragraphs: [
    "The legal identity and a dedicated contact channel for the site operator have not been supplied in this release. They should be added before this notice is relied upon as a complete statutory privacy notice.",
    "This page was rewritten for the seven-desk editorial release on 1 December 2026. It should be reviewed whenever hosting, browser storage, scripts or data flows change."
  ]}
];

export default function PrivacyPage() {
  return (
    <main className="gazette-page" id="main-content">
      <SiteHeader />
      <article className="legal-document shell" id="content-start" tabIndex={-1}>
        <div className="legal-document__meta"><span>WEIRD PRESS / READER INFORMATION</span><span>REVIEWED / 01 DEC 2026</span></div>
        <p className="eyebrow">TRANSPARENCY / DATA MINIMIZATION</p>
        <h1>PRIVACY<br /><span>NOTICE.</span></h1>
        <p className="legal-document__lead">We publish stories about the trenches. We do not need your identity to read them.</p>
        <div className="legal-document__notice"><strong>AT A GLANCE</strong><p>No visitor accounts, no wallet connection, no application database, no advertising pixels and no behavioural analytics. The optional theme preference remains in local browser storage. The interactive 3D newsroom loads a model-viewer script from an external CDN.</p></div>
        {sections.map((section) => <section className="legal-section" key={section.title}><h2>{section.title}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)}
        <div className="legal-document__actions">
          <Link className="button button--quiet" href="/terms/">READ TERMS & DISCLAIMER ↗</Link>
          <Link className="button button--quiet" href="/">RETURN TO THE NEWSROOM ↗</Link>
        </div>
      </article>
      <SiteFooter />
    </main>
  );
}
