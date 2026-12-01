import { createElement, Fragment } from "react";
import Script from "next/script";
import { withBasePath } from "../lib/site-path";

const MODEL_VIEWER_SRC = "https://ajax.googleapis.com/ajax/libs/model-viewer/4.4.0/model-viewer.min.js";

const officeDestinations = [
  { number: "01", label: "BREAKING TRENCHES", slug: "breaking-trenches", position: "-5.85m 6.72m -4.16m", normal: "0m 0m 1m" },
  { number: "02", label: "KOL WATCH", slug: "kol-watch", position: "4.65m 4.34m -4.13m", normal: "0m 0m 1m" },
  { number: "03", label: "THE RUG REPORT", slug: "the-rug-report", position: "-7m 4.04m -3.30m", normal: "0m 0m 1m" },
  { number: "04", label: "LAUNCHPAD CONFESSIONAL", slug: "launchpad-confessional", position: "-5.75m 1.65m -1.15m", normal: "0m 1m 0m" },
  { number: "05", label: "BAGHOLDER DIARIES", slug: "bagholder-diaries", position: "0m 1.62m -1.45m", normal: "0m 1m 0m" },
  { number: "06", label: "MARKET CIRCUS", slug: "market-circus", position: "5.75m 1.65m -1.15m", normal: "0m 1m 0m" },
  { number: "07", label: "THE DEGEN FILES", slug: "the-degen-files", position: "7m 2.88m -3.30m", normal: "0m 0m 1m" },
] as const;

export default function GazetteNewsroom3D() {
  const hotspots = officeDestinations.map((destination) => createElement(
    "a",
    {
      key: destination.number,
      slot: "hotspot-" + destination.number,
      href: withBasePath("/sections/" + destination.slug + "/"),
      className: "gazette-office-hotspot",
      "data-position": destination.position,
      "data-normal": destination.normal,
      "aria-label": "Enter " + destination.label,
      title: destination.label,
    },
    createElement("span", { className: "gazette-office-hotspot__number" }, destination.number),
    createElement("span", { className: "gazette-office-hotspot__label" }, destination.label),
  ));

  const viewer = createElement("model-viewer" as any, {
    className: "gazette-newsroom-model__viewer",
    src: withBasePath("/assets/weird-trenches-gazette.glb"),
    alt: "The three-dimensional WEIRD newsroom with the turquoise Editor-in-Chief cat seated at the central desk. Seven glowing, clickable markers lead to the seven editorial desks.",
    "camera-controls": "",
    "camera-orbit": "4deg 88deg 18m",
    "camera-target": "0m 2.7m -0.3m",
    "field-of-view": "48deg",
    "interaction-prompt": "none",
    "shadow-intensity": "1.1",
    "shadow-softness": "0.9",
    exposure: "1.08",
    "tone-mapping": "aces",
    "environment-image": "neutral",
    "touch-action": "none",
    loading: "eager",
    reveal: "auto",
    "min-camera-orbit": "auto 70deg 10m",
    "max-camera-orbit": "auto 89deg 36m",
  }, ...hotspots);

  return createElement(Fragment, null,
    createElement(Script, { type: "module", src: MODEL_VIEWER_SRC, strategy: "afterInteractive" }),
    createElement("div", { className: "gazette-newsroom-model" }, viewer),
  );
}
