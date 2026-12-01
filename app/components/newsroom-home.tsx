"use client";

import Link from "next/link";
import Script from "next/script";
import { createElement, useEffect, useRef, useState } from "react";
import { departments, departmentGroups } from "../divisions";
import ThemeSwitcher from "./theme-switcher";
import "./newsroom-home.css";

const MODEL_URL = "https://safherofficial.github.io/weird/assets/newsroom-with-chief.glb";
const POSTER_URL = "https://safherofficial.github.io/weird/assets/newsroom-preview.png";
const MODEL_VIEWER_SCRIPT = "https://ajax.googleapis.com/ajax/libs/model-viewer/4.4.0/model-viewer.min.js";

const HOTSPOTS: Record<string, { position: string; normal: string }> = {
  "01": { position: "-1.2m 2.52m -1.64m", normal: "0m 0m 1m" },
  "02": { position: "0m 1.8m 0.88m", normal: "0m 0m 1m" },
  "03": { position: "0m 1.57m -1.1m", normal: "0m 0m 1m" },
  "04": { position: "-6m 2.52m -1.35m", normal: "0m 0m 1m" },
  "05": { position: "-7m 2.65m -3.4m", normal: "0m 0m 1m" },
  "06": { position: "6m 2.52m -1.35m", normal: "0m 0m 1m" },
  "07": { position: "1.2m 2.52m -1.64m", normal: "0m 0m 1m" },
  "08": { position: "-6.05m 2.52m 2.22m", normal: "0m 0m 1m" },
  "09": { position: "7m 2.65m -3.4m", normal: "0m 0m 1m" },
  "10": { position: "-5.85m 5.55m -4.1m", normal: "0m 0m 1m" },
  "11": { position: "-7.62m 0.25m 4.78m", normal: "0m 0m 1m" },
  "12": { position: "8.25m 0.58m -0.65m", normal: "0m 0m 1m" },
  "13": { position: "4.65m 3.92m -4.1m", normal: "0m 0m 1m" },
};

export default function NewsroomHome() {
  const viewerRef = useRef<HTMLElement | null>(null);
  const directoryButtonRef = useRef<HTMLButtonElement | null>(null);
  const [status, setStatus] = useState("BUILDING THE NEWSROOM");
  const [failed, setFailed] = useState(false);
  const [activeOffice, setActiveOffice] = useState<string | null>(null);
  const [directoryOpen, setDirectoryOpen] = useState(false);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;

    const handleLoad = () => {
      setFailed(false);
      setStatus("HEADQUARTERS ONLINE");
    };
    const handleError = () => {
      setFailed(true);
      setStatus("SCENE CONNECTION FAILED");
    };

    viewer.addEventListener("load", handleLoad);
    viewer.addEventListener("error", handleError);
    return () => {
      viewer.removeEventListener("load", handleLoad);
      viewer.removeEventListener("error", handleError);
    };
  }, []);

  useEffect(() => {
    if (!directoryOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setDirectoryOpen(false);
      directoryButtonRef.current?.focus();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [directoryOpen]);

  const hotspots = departments.map((department) => {
    const point = HOTSPOTS[department.number];
    return createElement(
      "a",
      {
        key: department.number,
        slot: `hotspot-office-${department.number}`,
        href: department.href,
        className:
          "newsroom-hotspot" +
          (activeOffice === department.number ? " is-active" : ""),
        "data-position": point.position,
        "data-normal": point.normal,
        "aria-label": `Division ${department.number}: ${department.title}. Open ${department.pageTitle}.`,
        title: department.title,
        onMouseEnter: () => setActiveOffice(department.number),
        onFocus: () => setActiveOffice(department.number),
        onMouseLeave: () => setActiveOffice(null),
        onBlur: () => setActiveOffice(null),
      },
      createElement(
        "span",
        { className: "newsroom-hotspot__marker", "aria-hidden": true },
        department.number,
      ),
      createElement(
        "span",
        { className: "newsroom-hotspot__label", "aria-hidden": true },
        createElement("b", null, department.title),
        createElement("small", null, department.pageTitle),
      ),
    );
  });

  const viewer = createElement(
    "model-viewer" as any,
    {
      ref: viewerRef as any,
      src: MODEL_URL,
      poster: POSTER_URL,
      alt: "The complete three-dimensional headquarters of THE DYOR DEPARTMENT. Thirteen clickable office markers are positioned around the newsroom.",
      loading: "eager",
      reveal: "auto",
      "camera-controls": true,
      "disable-pan": true,
      "disable-zoom": true,
      "interaction-prompt": "none",
      "camera-orbit": "24deg 73deg 26m",
      "min-camera-orbit": "10deg 73deg 26m",
      "max-camera-orbit": "38deg 73deg 26m",
      "camera-target": "0m 3m -0.8m",
      "field-of-view": "34deg",
      "min-field-of-view": "34deg",
      "max-field-of-view": "34deg",
      "shadow-intensity": "1.1",
      "shadow-softness": "0.9",
      exposure: "1.0",
      "tone-mapping": "aces",
      "touch-action": "pan-y",
      "interaction-prompt-style": "basic",
      style: { width: "100%", height: "100%", background: "transparent" },
    } as any,
    ...hotspots,
  );

  const selected = departments.find((department) => department.number === activeOffice);

  return (
    <main className="newsroom-home" aria-label="THE DYOR DEPARTMENT interactive headquarters">
      <h1 className="newsroom-home__sr-only">
        THE DYOR DEPARTMENT — Explore the interactive editorial headquarters
      </h1>

      <Script
        src={MODEL_VIEWER_SCRIPT}
        type="module"
        strategy="afterInteractive"
        onError={() => {
          setFailed(true);
          setStatus("3D ENGINE UNAVAILABLE");
        }}
      />

      <div className="newsroom-home__scene">
        {viewer}
      </div>

      <div className="newsroom-home__vignette" aria-hidden="true" />

      <header className="newsroom-hud newsroom-hud--top">
        <Link className="newsroom-brand" href="/" aria-label="THE DYOR DEPARTMENT home">
          <span className="newsroom-brand__mark">D.</span>
          <span className="newsroom-brand__copy">
            <strong>THE DYOR DEPARTMENT</strong>
            <small>THE TRENCHES GAZETTE / OFFICIAL HQ</small>
          </span>
        </Link>

        <div className={"newsroom-status" + (failed ? " is-error" : "")} role="status" aria-live="polite">
          <i aria-hidden="true" />
          <span>{status}</span>
        </div>

        <div className="newsroom-actions">
          <ThemeSwitcher />
          <button
            ref={directoryButtonRef}
            className="newsroom-action newsroom-action--directory"
            type="button"
            aria-expanded={directoryOpen}
            aria-controls="newsroom-directory"
            onClick={() => setDirectoryOpen((open) => !open)}
          >
            {directoryOpen ? "CLOSE OFFICES" : `${departments.length} OFFICES`} <span aria-hidden="true">⌄</span>
          </button>
          <Link className="newsroom-action newsroom-action--passport" href="/passport">
            PASSPORT <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </header>

      <aside
        className={"newsroom-directory" + (directoryOpen ? " is-open" : "")}
        id="newsroom-directory"
        aria-label="All Department destinations"
        aria-hidden={!directoryOpen}
      >
        <div className="newsroom-directory__heading">
          <span>DEPARTMENT DIRECTORY</span>
          <small>{departments.length} ROUTES / ALL OFFICES OPEN</small>
        </div>
        {departmentGroups.map((group) => (
          <section className="newsroom-directory__group" key={group.number}>
            <p>{group.title}</p>
            <div>
              {group.items.map((department) => (
                <Link
                  href={department.href}
                  key={department.number}
                  onClick={() => setDirectoryOpen(false)}
                >
                  <span>{department.number}</span>
                  <strong>{department.pageTitle}</strong>
                  <i aria-hidden="true">↗</i>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </aside>

      <div className="newsroom-hud newsroom-hud--bottom">
        <div className="newsroom-discovery" aria-live="polite">
          {selected ? (
            <>
              <span>DEPT. {selected.number} / {selected.category}</span>
              <strong>{selected.pageTitle}</strong>
              <small>{selected.mandate}</small>
            </>
          ) : (
            <>
              <span>{departments.length} DIVISIONS / {departments.length} DESTINATIONS</span>
              <strong>THE ROOM IS THE MENU.</strong>
              <small>SELECT A MARKER TO ENTER AN OFFICE.</small>
            </>
          )}
        </div>

        <div className="newsroom-controls">
          <span className="newsroom-controls__instruction">
            <b>DRAG ↔</b> ROTATE GENTLY / ±14° MAX
          </span>
          <span className="newsroom-controls__instruction">
            <b>CLICK A SIGNAL</b> OPEN A DEPARTMENT
          </span>
          <span className="newsroom-controls__lock">
            <i aria-hidden="true" /> CAMERA LOCKED / NO AUTO-ROTATION
          </span>
        </div>
      </div>

      {failed && (
        <div className="newsroom-error" role="alert">
          <strong>THE NEWSROOM IS TEMPORARILY OFFLINE.</strong>
          <span>The 3D scene could not be loaded. The Department directory remains available above.</span>
        </div>
      )}
    </main>
  );
}
