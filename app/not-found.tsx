import Link from "next/link";
import SiteFooter from "./components/site-footer";
import SiteHeader from "./components/site-header";

export default function NotFound() {
  return (
    <main className="gazette-page" id="main-content">
      <SiteHeader />
      <section className="not-found-page shell" id="content-start" tabIndex={-1} aria-labelledby="not-found-title">
        <div className="not-found-page__code">404</div>
        <p className="eyebrow">WEIRD PRESS / ROUTING EXCEPTION</p>
        <h1 id="not-found-title">THIS STORY<br /><em>DOESN'T EXIST.</em></h1>
        <p>The desk has checked the archive, the group chat and one suspiciously confident reply. This page is still missing.</p>
        <div className="not-found-page__actions">
          <Link className="button button--primary" href="/">RETURN TO THE NEWSROOM ↗</Link>
          <Link className="button button--quiet" href="/#desks">BROWSE THE SEVEN DESKS ↗</Link>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
