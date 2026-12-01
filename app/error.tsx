"use client";
import { useEffect } from "react";
import Link from "next/link";
import SiteFooter from "./components/site-footer";
import SiteHeader from "./components/site-header";

type SiteErrorProps = { error: Error & { digest?: string }; reset: () => void };

export default function SiteError({ error, reset }: SiteErrorProps) {
  useEffect(() => { console.error("WEIRD PRESS / PAGE ERROR", error); }, [error]);
  return (
    <main className="gazette-page" id="main-content">
      <SiteHeader />
      <section className="not-found-page shell" id="content-start">
        <div className="not-found-page__code">500</div>
        <p className="eyebrow">WEIRD PRESS / SYSTEM INTERRUPTION</p>
        <h1>THE PRINTING PRESS<br /><em>HAS JAMMED.</em></h1>
        <p>Something interrupted this page. The newsroom has recorded the incident, although the incident has not yet written a statement.</p>
        {error.digest && <p className="not-found-page__digest">INCIDENT REFERENCE / {error.digest}</p>}
        <div className="not-found-page__actions">
          <button className="button button--primary" type="button" onClick={reset}>TRY AGAIN ↻</button>
          <Link className="button button--quiet" href="/">RETURN TO THE NEWSROOM ↗</Link>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
