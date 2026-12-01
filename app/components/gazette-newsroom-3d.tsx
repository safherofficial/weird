import { createElement, Fragment } from "react";
import Script from "next/script";
import { withBasePath } from "../lib/site-path";

const MODEL_VIEWER_SRC =
  "https://ajax.googleapis.com/ajax/libs/model-viewer/4.4.0/model-viewer.min.js";

export default function GazetteNewsroom3D() {
  const viewer = createElement("model-viewer" as any, {
    className: "gazette-newsroom-model__viewer",
    src: withBasePath("/assets/weird-trenches-gazette.glb"),
    alt: "The WEIRD Trenches Gazette newsroom in 3D, with four workstations and an empty central cat stage.",
    "camera-controls": "",
    "camera-orbit": "0deg 70deg 25m",
    "camera-target": "0m 3m 0m",
    "field-of-view": "40deg",
    "interaction-prompt": "none",
    "shadow-intensity": "1.1",
    "shadow-softness": "0.9",
    exposure: "1.12",
    "tone-mapping": "aces",
    "environment-image": "neutral",
    "touch-action": "pan-y",
    "disable-zoom": "",
    loading: "eager",
    reveal: "auto",
    "auto-rotate": "",
    "auto-rotate-delay": "1800",
    "rotation-per-second": "7deg",
  });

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
