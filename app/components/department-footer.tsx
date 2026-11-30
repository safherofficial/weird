import Link from "next/link";

type DepartmentFooterProps = {
  message: [string, string];
};

export default function DepartmentFooter({ message }: DepartmentFooterProps) {
  return (
    <footer className="site-footer shell">
      <Link className="brand brand--footer" href="/">
        <span className="brand__mark" aria-hidden="true">W.</span>
        <span className="brand__name">
          <strong>WEIRD</strong>
          <small>THE TRENCHES GAZETTE</small>
        </span>
      </Link>
      <p>{message.map((line) => <span key={line}>{line}</span>)}</p>
      <div className="site-footer__right">
        <nav className="site-footer__links" aria-label="Legal and privacy">
          <Link href="/privacy">PRIVACY</Link>
          <Link href="/terms">TERMS</Link>
        </nav>
        <span>SATIRE, NOT ALPHA. NO PAID CALLS. NO FINANCIAL ADVICE.</span>
        <span>© WEIRD PRESS — FOR ENTERTAINMENT ONLY</span>
      </div>
    </footer>
  );
}
