import type { Metadata } from "next";
import GazetteNewsroom3D from "./components/gazette-newsroom-3d";
import NewsroomOverlay from "./components/newsroom-overlay";

export const metadata: Metadata = {
  title: "WEIRD — The Trenches Gazette",
  description: "Enter the WEIRD Trenches Gazette: an immersive 3D newsroom with seven editorial desks covering crypto culture.",
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <main id="main-content" className="gazette-page gazette-home-immersive">
      <section
        className="gazette-immersive-scene"
        id="newsroom-scene"
        aria-labelledby="newsroom-title"
        tabIndex={-1}
      >
        <GazetteNewsroom3D />
        <div className="gazette-immersive-vignette" aria-hidden="true" />
        <NewsroomOverlay />
      </section>
    </main>
  );
}
