import { createElement, Fragment } from "react";
import Script from "next/script";
import { withBasePath } from "../lib/site-path";

const MODEL_VIEWER_SRC =
  "https://ajax.googleapis.com/ajax/libs/model-viewer/4.4.0/model-viewer.min.js";

const officeDestinations = [
  {
    number: "01",
    label: "THE BAGHOLDER SIMULATOR",
    short: "SIMULATOR",
    href: "/simulator",
    position: "-5.75m 1.62m -1.15m",
    normal: "0m 1m 0m",
  },
  {
    number: "02",
    label: "THE 99% CLUB",
    short: "99% CLUB",
    href: "/club",
    position: "-5.85m 0.48m 4.62m",
    normal: "0m 1m 0m",
  },
  {
    number: "03",
    label: "THE DYOR AUDIT 2.0",
    short: "DYOR AUDIT",
    href: "/audit",
    position: "-5.75m 1.62m 2.25m",
    normal: "0m 1m 0m",
  },
  {
    number: "04",
    label: "THE TRENCHES DESK",
    short: "DAILY DESK",
    href: "/daily-office",
    position: "-4.65m 4.05m -4.10m",
    normal: "0m 0m 1m",
  },
  {
    number: "05",
    label: "THE DEPARTMENT ARCHIVES",
    short: "ARCHIVES",
    href: "/archives",
    position: "-7m 3.05m -3.30m",
    normal: "0m 0m 1m",
  },
  {
    number: "06",
    label: "THE CTO TAKEOVER ROADMAP",
    short: "CTO ROADMAP",
    href: "/roadmap-generator",
    position: "0.64m 1.90m -0.78m",
    normal: "0m 1m 0m",
  },
  {
    number: "07",
    label: "THE TOKEN DOSSIER FACTORY",
    short: "DOSSIER",
    href: "/whitepaper-factory",
    position: "1.83m 1.70m -0.98m",
    normal: "0m 1m 0m",
  },
  {
    number: "08",
    label: "THE TOKEN-PURPOSE INSPECTOR",
    short: "UTILITY",
    href: "/utility-inspector",
    position: "4.65m 4.05m -4.10m",
    normal: "0m 0m 1m",
  },
  {
    number: "09",
    label: "THE TRENCHES RELIC MUSEUM",
    short: "MUSEUM",
    href: "/museum",
    position: "7m 4.18m -3.30m",
    normal: "0m 0m 1m",
  },
  {
    number: "10",
    label: "THE GLOBAL COPE INDEX",
    short: "COPE INDEX",
    href: "/cope-index",
    position: "-5.85m 5.55m -4.075m",
    normal: "0m 0m 1m",
  },
  {
    number: "11",
    label: "THE SNAPSHOT TRIBUNAL",
    short: "AIRDROP",
    href: "/airdrop-office",
    position: "-8.25m 1.15m -0.65m",
    normal: "0m 1m 0m",
  },
  {
    number: "12",
    label: "THE BRIDGE INCIDENT OFFICE",
    short: "BRIDGE",
    href: "/bridge-incident-office",
    position: "8.15m 0.72m -2m",
    normal: "0m 1m 0m",
  },
  {
    number: "13",
    label: "THE QUORUM TRIBUNAL",
    short: "GOVERNANCE",
    href: "/governance-office",
    position: "5.75m 1.62m -1.15m",
    normal: "0m 1m 0m",
  },
] as const;

export default function GazetteNewsroom3D() {
  const hotspots = officeDestinations.map((destination) =>
    createElement(
      "a",
      {
        key: destination.number,
        slot: "hotspot-" + destination.number,
        href: withBasePath(destination.href + "/"),
        className: "gazette-office-hotspot",
        "data-position": destination.position,
        "data-normal": destination.normal,
        "aria-label": "Open " + destination.label,
        title: destination.label,
      },
      createElement("span", { className: "gazette-office-hotspot__number" }, destination.number),
      createElement("span", { className: "gazette-office-hotspot__label" }, destination.short),
    ),
  );

  const viewer = createElement(
    "model-viewer" as any,
    {
      className: "gazette-newsroom-model__viewer",
      src: withBasePath("/assets/weird-trenches-gazette.glb"),
      alt: "The complete WEIRD Trenches Gazette newsroom in 3D. Thirteen glowing interactive markers are positioned on the desks, notice boards, archive shelves and office details.",
      "camera-controls": "",
      "camera-orbit": "24deg 70deg auto",
      "camera-target": "0m 3m -0.8m",
      "field-of-view": "38deg",
      "interaction-prompt": "none",
      "shadow-intensity": "1.1",
      "shadow-softness": "0.9",
      exposure: "1.08",
      "tone-mapping": "aces",
      "environment-image": "neutral",
      "touch-action": "pan-y",
      "disable-pan": "",
      loading: "eager",
      reveal: "auto",
      "min-camera-orbit": "auto 48deg 18m",
      "max-camera-orbit": "auto 82deg 42m",
    },
    ...hotspots,
  );

  return createElement(
    Fragment,
    null,
    createElement(Script, {
      type: "module",
      src: MODEL_VIEWER_SRC,
      strategy: "afterInteractive",
    }),
    createElement("div", { className: "gazette-newsroom-model" }, viewer),
  );
}
