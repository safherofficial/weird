import type { Metadata } from "next";
import Link from "next/link";
import GazetteNewsroom3D from "./components/gazette-newsroom-3d";
import SiteFooter from "./components/site-footer";
import SiteHeader from "./components/site-header";
import { sections } from "./sections/sections-data";

export const metadata: Metadata = {
  title: "WEIRD — The Trenches Gazette",
  description: "Seven editorial desks covering crypto culture, influence, rug pulls, launchpads, bagholders, market contradictions and the strange corners of the trenches.",
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <main id="main-content" className="gazette-page">
      <SiteHeader />
      <section className="gazette-office-home" id="content-start" tabIndex={-1} aria-labelledby="gazette-office-title">
        <div className="gazette-office-home__heading">
          <div>
            <span className="gazette-office-home__eyebrow">WEIRD PRESS / THE TRENCHES GAZETTE / HEAD OFFICE</span>
            <h1 id="gazette-office-title">A NEWSROOM FOR THE THINGS<br /><em>CRYPTO WON'T ADMIT.</em></h1>
          </div>
          <div className="gazette-office-home__instructions">
            <strong>SEVEN DESKS. ONE VERY STRANGE OFFICE.</strong>
            <span>Choose a glowing point in the room to enter that desk. Drag the scene to look around.</span>
          </div>
        </div>
        <div className="gazette-office-home__scene" id="office" aria-label="Interactive three-dimensional WEIRD newsroom. Seven hotspots open the seven editorial desks.">
          <div className="gazette-office-home__scene-hud" aria-hidden="true">
            <span>THE MAIN FLOOR / WEIRD PRESS</span><span>7 EDITORIAL DESKS / 0 PAID CALLS</span>
          </div>
          <GazetteNewsroom3D />
          <div className="gazette-office-home__scene-footer" aria-hidden="true">
            <span><i /> CLICK A MARKER TO ENTER A DESK</span><span>DRAG TO EXPLORE THE NEWSROOM</span>
          </div>
        </div>
        <div className="gazette-office-home__policy">
          <strong>THE EDITORIAL RULE</strong>
          <span>Facts get sources. Claims get attribution. Satire gets a label. The joke includes us.</span>
        </div>
      </section>

      <section className="gazette-desks gazette-shell" id="desks" aria-labelledby="gazette-desks-title">
        <div className="gazette-section-heading">
          <div><span>THE EDITORIAL DIRECTORY / 001—007</span><h2 id="gazette-desks-title">PICK YOUR <em>POISON.</em></h2></div>
          <p>Seven ways to look at the same circus. None of them sells you a ticket to the moon.</p>
        </div>
        <div className="gazette-desk-grid">
          {sections.map((desk) => <Link className="gazette-desk-card" href={"/sections/" + desk.slug + "/"} key={desk.slug}>
            <div className="gazette-desk-card__meta"><span>{desk.number} / {desk.category}</span><strong aria-hidden="true">↗</strong></div>
            <h3>{desk.name}</h3>
            <p>{desk.deck}</p>
            <span className="gazette-desk-card__read">ENTER THE DESK <b>↗</b></span>
          </Link>)}
        </div>
      </section>

      <section className="gazette-editorial-contract gazette-shell" id="about" aria-labelledby="gazette-contract-title">
        <div className="gazette-editorial-contract__copy">
          <span>THE WEIRD EDITORIAL CONTRACT</span>
          <h2 id="gazette-contract-title">WE'RE IN THE SCREENSHOT TOO.<br /><em>THE JOKE INCLUDES US.</em></h2>
          <p>WEIRD is an independent satirical newspaper written from inside crypto culture. We cover the incentives, characters, strange rituals and ordinary people behind the charts. We do not pretend to be above the trenches, and we do not confuse a loud opinion with a verified fact.</p>
        </div>
        <div className="gazette-editorial-contract__rules">
          <div><strong>01</strong><span>Sources before certainty.</span></div>
          <div><strong>02</strong><span>People before punchlines.</span></div>
          <div><strong>03</strong><span>Satire clearly labelled.</span></div>
          <div><strong>04</strong><span>No paid calls. No fake alpha.</span></div>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
