import Link from "next/link";
import DepartmentHeader from "./components/department-header";
import DepartmentFooter from "./components/department-footer";
import GazetteCat from "./components/gazette-cat";
import GazetteNewsroom3D from "./components/gazette-newsroom-3d";
import { departmentGroups, departments } from "./divisions";

const editorialStaff = [
  {
    variant: "editor" as const,
    role: "EDITOR IN CHIEF",
    name: "THE EDITOR",
    description: "Runs the paper with absolute authority and a highly selective relationship with facts.",
    quote: "“I don't make mistakes. I commission alternative angles.”",
  },
  {
    variant: "shill" as const,
    role: "COMMERCIAL CORRESPONDENT",
    name: "MR. SHILL",
    description: "Can turn any ticker into a generational opportunity. Disclosure pending. Always pending.",
    quote: "“This is not financial advice. It is a paid appearance.”",
  },
  {
    variant: "professor" as const,
    role: "SENIOR MARKET THEORIST",
    name: "PROFESSOR RUG",
    description: "Builds elaborate models to explain why the chart did exactly the opposite.",
    quote: "“The data is wrong. My thesis is peer-reviewed by me.”",
  },
  {
    variant: "bagholder" as const,
    role: "FIELD REPORTER",
    name: "THE BAGHOLDER",
    description: "Lives in the trenches, files dispatches from underwater and never misses a bounce.",
    quote: "“I'm not trapped. I'm building a long-term position.”",
  },
];

export default function Home() {
  return (
    <main id="main-content" className="gazette-page">
      <DepartmentHeader
        activeSection="home"
        statusMessage="THE PRESS IS NOT FOR SALE"
        ctaHref="/daily-office"
        ctaLabel="READ THE DISPATCH"
      />

      <section className="gazette-office-home" id="content-start" tabIndex={-1} aria-labelledby="gazette-office-title">
        <div className="gazette-office-home__heading">
          <div>
            <span className="gazette-office-home__eyebrow">WEIRD PRESS / HEAD OFFICE / EST. IN THE CHAOS</span>
            <h1 id="gazette-office-title">THE MARKET IS A JOKE.<br /><em>WE JUST REPORT IT.</em></h1>
          </div>
          <div className="gazette-office-home__instructions">
            <strong>13 LOCATIONS. 13 DESTINATIONS.</strong>
            <span>Click the glowing markers placed around the newsroom to enter a department.</span>
          </div>
        </div>

        <div className="gazette-office-home__scene" aria-label="Interactive three-dimensional WEIRD newsroom. Each glowing marker opens a different website section.">
          <div className="gazette-office-home__scene-hud" aria-hidden="true">
            <span>01 / THE MAIN FLOOR</span>
            <span>4 WORKSTATIONS · 13 DEPARTMENTS</span>
          </div>
          <GazetteNewsroom3D />
          <div className="gazette-office-home__scene-footer" aria-hidden="true">
            <span><i /> CLICK A MARKER TO ENTER A DEPARTMENT</span>
            <span>DRAG TO LOOK AROUND</span>
          </div>
        </div>

        <div className="gazette-office-home__policy">
          <strong>EDITORIAL POLICY / 001</strong>
          <span>Facts are sourced. Satire is labelled. Fictional characters stay fictional. We don't sell alpha or pretend to predict the market.</span>
        </div>
      </section>

      <section className="gazette-frontpage gazette-shell" id="featured-desks" aria-labelledby="gazette-frontpage-title">
        <div className="gazette-section-head">
          <div>
            <span className="gazette-section-head__eyebrow">01 / THE FRONT PAGE</span>
            <h2 id="gazette-frontpage-title">WHAT'S HAPPENING<br /><em>IN THE TRENCHES.</em></h2>
          </div>
          <p>Three desks. Three kinds of receipts.<br />No manufactured certainty.</p>
        </div>

        <div className="gazette-story-grid">
          <Link className="gazette-story" href="/stories">
            <div className="gazette-story__meta">
              <span>THE PAPER / EDITORIAL</span>
              <span className="gazette-story__number">01 / OPINION &amp; EXPLAINERS</span>
            </div>
            <h3>THE TRENCHES HAVE A VOICE. THE STORIES HAVE BYLINES.</h3>
            <p>Opinion, explainers, field notes and labelled satire — signed by the four questionable cats in the newsroom.</p>
            <div className="gazette-story__bottom"><span>READ THE PAPER</span><strong>↗</strong></div>
          </Link>

          <Link className="gazette-story" href="/daily-office/onchain">
            <div className="gazette-story__meta">
              <span>THE ON-CHAIN DESK</span>
              <span className="gazette-story__number">02 / PUBLIC DATA</span>
            </div>
            <h3>REAL METRICS. ZERO MAGIC. NO INVENTED ALPHA.</h3>
            <p>Evidence-led Solana DEX snapshots. Public-source figures stay separate from the newsroom's editorial commentary.</p>
            <div className="gazette-story__bottom"><span>READ THE DATA DESK</span><strong>↗</strong></div>
          </Link>

          <Link className="gazette-story" href="/daily-office">
            <div className="gazette-story__meta">
              <span>THE DAILY SATIRE DESK</span>
              <span className="gazette-story__number">03 / FICTIONAL DISPATCH</span>
            </div>
            <h3>THE DAILY AFTERMATH, WITHOUT PRETENDING IT IS BREAKING NEWS.</h3>
            <p>A date-seeded fictional CT briefing. The newsroom labels the theatre; it does not invent market reporting.</p>
            <div className="gazette-story__bottom"><span>READ THE SATIRICAL DISPATCH</span><strong>↗</strong></div>
          </Link>
        </div>
      </section>

      <section className="gazette-newsroom gazette-shell" id="newsroom" aria-labelledby="gazette-newsroom-title">
        <div className="gazette-newsroom__intro">
          <div>
            <span className="gazette-section-head__eyebrow">02 / MEET THE STAFF</span>
            <h2 id="gazette-newsroom-title">QUESTIONABLE JOURNALISTS.<br /><em>EXCELLENT HAIR.</em></h2>
          </div>
          <p>Every story needs a byline. Every newsroom needs a few characters. Ours has four cats with strong opinions, weak credentials and no access to the company card.</p>
        </div>

        <div className="gazette-staff-grid">
          {editorialStaff.map((member) => (
            <article className="gazette-staff-card" key={member.variant}>
              <div className="gazette-staff-card__art">
                <GazetteCat variant={member.variant} size={250} />
              </div>
              <div className="gazette-staff-card__copy">
                <span className="gazette-staff-card__role">{member.role}</span>
                <h3>{member.name}</h3>
                <p>{member.description}</p>
                <span className="gazette-staff-card__quote">{member.quote}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="gazette-manifesto gazette-shell" id="manifesto" aria-labelledby="gazette-manifesto-title">
        <div>
          <span className="gazette-section-head__eyebrow">03 / WHY WE EXIST</span>
          <h2 id="gazette-manifesto-title">WE'RE NOT ABOVE<br />THE <span>CIRCUS.</span></h2>
          <p>
            We're in the screenshot too. We chased the narrative, trusted the thread, refreshed the chart and
            called it research. WEIRD doesn't lecture the trenches from the outside. We document the theatre
            we're all standing in — and give the people paying the bill a front page of their own.
          </p>
        </div>
        <div className="gazette-manifesto__stamp" aria-label="The trenches deserve a voice">
          <strong>THE TRENCHES</strong>
          <span>DESERVE<br />A VOICE</span>
          <strong>WEIRD PRESS</strong>
        </div>
      </section>

      <section className="gazette-desk-directory gazette-shell" id="departments" aria-labelledby="gazette-desks-title">
        <div className="gazette-section-head">
          <div>
            <span className="gazette-section-head__eyebrow">04 / THE EDITORIAL DIRECTORY</span>
            <h2 id="gazette-desks-title">THIRTEEN DESKS.<br /><em>ONE CIRCUS.</em></h2>
          </div>
          <p>The existing WEIRD experiences remain open.<br />The newsroom gives them a shared voice.</p>
        </div>

        <div className="gazette-desk-grid">
          {departmentGroups.map((group) => (
            <div className="gazette-desk-group" id={"department-group-" + group.number} key={group.number}>
              <div className="gazette-desk-group__head">
                <span>{group.code}</span>
                <strong>{group.title}</strong>
              </div>
              {group.items.map((item) => (
                <Link className="gazette-desk-link" href={item.href} key={item.number}>
                  <span>{item.number}</span>
                  <span>{item.pageTitle}</span>
                  <span aria-hidden="true">↗</span>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="gazette-reader-cta gazette-shell" aria-labelledby="gazette-reader-title">
        <div className="gazette-reader-cta__copy">
          <span>05 / THE READERS' CLUB</span>
          <h2 id="gazette-reader-title">THE TRENCHES ARE THE STORY. YOU'RE IN IT.</h2>
          <p>Find your fictional degen archetype, claim your reader pass and help decide what the newsroom investigates next.</p>
        </div>
        <Link className="button button--primary" href="/club">JOIN THE 99% CLUB <span>↗</span></Link>
      </section>

      <DepartmentFooter message={["The trenches deserve a voice.", "The cats reserve the right to be wrong."]} />
    </main>
  );
}
