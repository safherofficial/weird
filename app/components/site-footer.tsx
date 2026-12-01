import Link from "next/link";
import { sections } from "../sections/sections-data";

export default function SiteFooter() {
  return (
    <footer className="site-footer shell">
      <Link className="brand brand--footer" href="/">
        <span className="brand__mark" aria-hidden="true">W.</span>
        <span className="brand__name"><strong>WEIRD</strong><small>THE TRENCHES GAZETTE</small></span>
      </Link>
      <p><span>THE MARKET IS A JOKE.</span><span>WE JUST REPORT IT.</span></p>
      <div className="site-footer__right">
        <nav className="site-footer__links" aria-label="Editorial and legal links">
          {sections.map((desk) => <Link key={desk.slug} href={"/sections/" + desk.slug + "/"}>{desk.navLabel}</Link>)}
          <Link href="/privacy">PRIVACY</Link><Link href="/terms">TERMS</Link>
        </nav>
        <span>SATIRE, NOT ALPHA. NO PAID CALLS. NO FINANCIAL ADVICE.</span>
        <span>© WEIRD PRESS — THE TRENCHES HAVE A VOICE.</span>
      </div>
    </footer>
  );
}
