"use client";

import Script from "next/script";
import { createElement, useEffect, useRef, useState } from "react";
import "./chief-cat-scene.css";

const MODEL_URL =
  "https://cdn.jsdelivr.net/gh/safherofficial/weird@745e44fa43009009348fe68af3c3d42cfe477b7f/assets/chief-cat.glb";
const MODEL_VIEWER_SCRIPT =
  "https://ajax.googleapis.com/ajax/libs/model-viewer/4.4.0/model-viewer.min.js";

export default function ChiefCatScene() {
  const viewerRef = useRef<HTMLElement | null>(null);
  const [status, setStatus] = useState("LOADING CHIEF EDITOR");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) return;

    const handleLoad = () => {
      setFailed(false);
      setStatus("CHIEF EDITOR ONLINE");
    };
    const handleError = () => {
      setFailed(true);
      setStatus("MODEL LOAD FAILED");
    };

    viewer.addEventListener("load", handleLoad);
    viewer.addEventListener("error", handleError);
    return () => {
      viewer.removeEventListener("load", handleLoad);
      viewer.removeEventListener("error", handleError);
    };
  }, []);

  const model = createElement(
    "model-viewer" as any,
    {
      ref: viewerRef as any,
      src: MODEL_URL,
      alt: "The three-dimensional chief editor cat of THE DYOR DEPARTMENT",
      loading: "eager",
      reveal: "auto",
      "camera-controls": true,
      "disable-pan": true,
      "interaction-prompt": "none",
      "shadow-intensity": "1.05",
      "shadow-softness": "0.85",
      exposure: "1.05",
      "tone-mapping": "aces",
      "camera-orbit": "0deg 76deg 110%",
      "field-of-view": "30deg",
      "touch-action": "pan-y",
      style: {
        width: "100%",
        height: "100%",
        background: "transparent",
      },
    } as any,
  );

  return (
    <section className="chief-office" aria-label="The chief editor's office">
      <Script
        src={MODEL_VIEWER_SCRIPT}
        type="module"
        strategy="afterInteractive"
        onError={() => {
          setFailed(true);
          setStatus("3D ENGINE UNAVAILABLE");
        }}
      />

      <div className="chief-office__heading">
        <div>
          <span className="chief-office__eyebrow">EDITORIAL COMMAND / ROOM 001</span>
          <h2>THE CHIEF <span>EDITOR.</span></h2>
        </div>
        <span className={"chief-office__live" + (failed ? " is-error" : "")}>
          <i aria-hidden="true" />
          {status}
        </span>
      </div>

      <div className="chief-office__stage">
        <div className="chief-office__back-wall" aria-hidden="true">
          <div className="chief-office__window chief-office__window--left">
            <span>ON-CHAIN EVIDENCE</span>
            <b>TX / WALLET / TIMESTAMP</b>
            <i />
            <i />
            <i />
          </div>
          <div className="chief-office__window chief-office__window--right">
            <span>EDITORIAL MONITOR</span>
            <b>VERIFY BEFORE PUBLISH</b>
            <div className="chief-office__monitor-lines"><i /><i /><i /><i /></div>
          </div>
          <div className="chief-office__wall-light" />
        </div>

        <div className="chief-office__model">{model}</div>

        <div className="chief-office__desk" aria-hidden="true">
          <div className="chief-office__desk-edge" />
          <div className="chief-office__keyboard" />
          <div className="chief-office__paper chief-office__paper--one" />
          <div className="chief-office__paper chief-office__paper--two" />
          <div className="chief-office__desk-label">THE DYOR DEPARTMENT / EDITOR IN CHIEF</div>
        </div>

        {!failed && status !== "CHIEF EDITOR ONLINE" && (
          <div className="chief-office__loading" aria-live="polite">
            <span className="chief-office__spinner" />
            <span>ESTABLISHING EDITORIAL CONNECTION</span>
          </div>
        )}
        {failed && (
          <div className="chief-office__error" role="status">
            THE 3D MODEL COULD NOT BE LOADED. CHECK THE GLB CDN REQUEST.
          </div>
        )}
        <span className="chief-office__corner-code" aria-hidden="true">DD / 001 / CAT</span>
      </div>

      <div className="chief-office__brief">
        <div><span>DESK STATUS</span><strong className="is-positive">ON DUTY</strong></div>
        <div><span>EDITORIAL POLICY</span><strong>RECEIPTS OVER NARRATIVES</strong></div>
        <div><span>CASE FILE</span><strong>PF-000001 / YOU</strong></div>
      </div>
      <div className="chief-office__findings" aria-label="Fictional case file findings">
        <div><span>RESEARCH EFFORT</span><strong className="is-positive">OVERCOOKED</strong></div>
        <div><span>ENTRY TIMING</span><strong className="is-negative">POST-GRADUATION</strong></div>
        <div><span>KOL DEPENDENCY</span><strong>CRITICAL</strong></div>
        <div><span>EXIT STRATEGY</span><strong>NOT DETECTED</strong></div>
      </div>
      <div className="chief-office__footer">
        <span>THE BLOCKCHAIN DOES NOT CARE ABOUT YOUR THREAD.</span>
        <span><i aria-hidden="true" /> CHIEF EDITOR PRESENT</span>
      </div>
    </section>
  );
}
