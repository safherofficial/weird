"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import ThemeSwitcher from "./theme-switcher";
import { sections } from "../sections/sections-data";

export default function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  function closeMenu() { setMenuOpen(false); }

  return (
    <>
      <a className="skip-link" href="#content-start">SKIP TO CONTENT</a>
      <div className="topline">
        <span>WEIRD PRESS / INDEPENDENT CRYPTO CULTURE</span>
        <span className="topline__right"><i aria-hidden="true" /><span>THE PRESS IS NOT FOR SALE</span></span>
      </div>
      <header className="site-header shell">
        <Link className="brand" href="/" onClick={closeMenu} aria-label="WEIRD — The Trenches Gazette home">
          <span className="brand__mark" aria-hidden="true">W.</span>
          <span className="brand__name"><strong>WEIRD</strong><small>THE TRENCHES GAZETTE</small></span>
        </Link>
        <nav className="main-nav" aria-label="Editorial desks">
          {sections.map((desk) => {
            const active = pathname.startsWith("/sections/" + desk.slug);
            return <Link key={desk.slug} className="main-nav__desk" href={"/sections/" + desk.slug + "/"} aria-current={active ? "page" : undefined} title={desk.name}>
              <span>{desk.number}</span>{desk.navLabel}
            </Link>;
          })}
        </nav>
        <div className="site-header__actions">
          <ThemeSwitcher />
          <Link className="header-cta" href="/#newsroom-scene" onClick={closeMenu}>THE OFFICE <span aria-hidden="true">↗</span></Link>
          <button ref={buttonRef} className={"menu-toggle" + (menuOpen ? " is-open" : "")} type="button" aria-controls={menuId} aria-expanded={menuOpen} aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} onClick={() => setMenuOpen((open) => !open)}>
            <span className="menu-toggle__label">{menuOpen ? "CLOSE" : "MENU"}</span>
            <span className="menu-toggle__icon" aria-hidden="true"><i /><i /></span>
          </button>
        </div>
        <nav id={menuId} className="mobile-nav" aria-label="All editorial desks" hidden={!menuOpen}>
          <div className="mobile-nav__heading"><span>THE SEVEN EDITORIAL DESKS</span><span>WEIRD PRESS / INDEX 001</span></div>
          {sections.map((desk) => {
            const active = pathname.startsWith("/sections/" + desk.slug);
            return <Link key={desk.slug} className="mobile-nav__item" href={"/sections/" + desk.slug + "/"} aria-current={active ? "page" : undefined} onClick={closeMenu}>
              <span className="mobile-nav__number">{desk.number}</span><span className="mobile-nav__item-label">{desk.name}</span><span className="mobile-nav__arrow" aria-hidden="true">↗</span>
            </Link>;
          })}
          <div className="mobile-nav__utility">
            <Link href="/#newsroom-scene" onClick={closeMenu}>THE NEWSROOM <span aria-hidden="true">↗</span></Link>
            <Link href="/privacy" onClick={closeMenu}>PRIVACY <span aria-hidden="true">↗</span></Link>
            <Link href="/terms" onClick={closeMenu}>TERMS <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="mobile-nav__foot">SATIRE, NOT ALPHA. FACTS ARE SOURCED. FICTION IS LABELLED.</div>
        </nav>
      </header>
    </>
  );
}
