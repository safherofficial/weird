"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import ThemeSwitcher from "./theme-switcher";
import { sections } from "../sections/sections-data";

export default function NewsroomOverlay() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  return (
    <>
      <a className="skip-link" href="#newsroom-scene">SKIP TO THE NEWSROOM</a>

      <div className="gazette-immersive-overlay">
        <header className="gazette-immersive-topbar">
          <Link className="gazette-immersive-brand" href="/" aria-label="WEIRD — The Trenches Gazette home">
            <span className="gazette-immersive-brand__mark" aria-hidden="true">W.</span>
            <span className="gazette-immersive-brand__copy">
              <strong>WEIRD</strong>
              <small>THE TRENCHES GAZETTE</small>
            </span>
          </Link>

          <div className="gazette-immersive-edition" aria-label="Independent crypto culture, seven editorial desks">
            <span>INDEPENDENT CRYPTO CULTURE</span>
            <i aria-hidden="true" />
            <span>THE PRESS IS NOT FOR SALE</span>
          </div>

          <div className="gazette-immersive-actions">
            <ThemeSwitcher />
            <button
              ref={menuButtonRef}
              className={"gazette-immersive-index-trigger" + (menuOpen ? " is-open" : "")}
              type="button"
              aria-controls={menuId}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close editorial index" : "Open editorial index"}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span>DESK INDEX</span>
              <span className="gazette-immersive-index-trigger__count">07</span>
              <span className="gazette-immersive-index-trigger__icon" aria-hidden="true">{menuOpen ? "×" : "+"}</span>
            </button>
          </div>
        </header>

        <nav
          id={menuId}
          className="gazette-immersive-index"
          aria-label="Seven editorial desks"
          hidden={!menuOpen}
        >
          <div className="gazette-immersive-index__heading">
            <span>THE EDITORIAL DIRECTORY</span>
            <small>SELECT A DESK</small>
          </div>
          {sections.map((desk) => (
            <Link
              className="gazette-immersive-index__link"
              href={"/sections/" + desk.slug + "/"}
              key={desk.slug}
              onClick={() => setMenuOpen(false)}
            >
              <span>{desk.number}</span>
              <strong>{desk.name}</strong>
              <b aria-hidden="true">↗</b>
            </Link>
          ))}
          <div className="gazette-immersive-index__legal">
            <Link href="/privacy/">PRIVACY</Link>
            <Link href="/terms/">TERMS</Link>
          </div>
        </nav>

        <div className="gazette-immersive-bottom">
          <div className="gazette-immersive-signature">
            <span className="gazette-immersive-signature__eyebrow">WEIRD PRESS / HEAD OFFICE</span>
            <h1 id="newsroom-title">THE TRENCHES HAVE A VOICE.</h1>
            <p>THE MARKET IS A JOKE. WE JUST REPORT IT.</p>
          </div>

          <div className="gazette-immersive-instructions">
            <span><i aria-hidden="true" /> 07 EDITORIAL DESKS / 0 PAID CALLS</span>
            <strong>DRAG TO EXPLORE <b aria-hidden="true">·</b> SELECT A MARKER TO ENTER</strong>
          </div>
        </div>
      </div>
    </>
  );
}
