import { ImageResponse } from "next/og";
import { getGazetteArticle, getGazetteArticles } from "../story-data";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export function generateStaticParams() {
  return getGazetteArticles().map((article) => ({ slug: article.slug }));
}
export const alt = "WEIRD — The Trenches Gazette editorial story.";

type OpenGraphProps = {
  params: Promise<{ slug: string }>;
};

export default async function StoryOpenGraphImage({ params }: OpenGraphProps) {
  const { slug } = await params;
  const article = getGazetteArticle(slug);

  const headline = article?.headline ?? "THE TRENCHES HAVE A VOICE.";
  const format = article?.format ?? "THE PAPER";
  const author = article?.author.name ?? "WEIRD PRESS";
  const standfirst = article?.standfirst ?? "Stories from the trenches.";

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          padding: "52px 58px",
          backgroundColor: "#0b100b",
          color: "#f0eee3",
          border: "2px solid #48563e",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", paddingBottom: 20, borderBottom: "4px double #526149" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "#b6ff65", fontSize: 64, lineHeight: 0.9, fontWeight: 900, letterSpacing: -5 }}>WEIRD</span>
            <span style={{ color: "#aebaa3", fontSize: 13, letterSpacing: 4, marginTop: 7 }}>THE TRENCHES GAZETTE</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", color: "#a6b099", fontSize: 13, letterSpacing: 2, lineHeight: 1.8 }}>
            <span>{format}</span>
            <span>BY {author}</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", marginTop: 54 }}>
          <span style={{ color: "#b6ff65", fontSize: 15, letterSpacing: 4 }}>FROM THE PAPER / {format}</span>
          <span style={{ display: "flex", marginTop: 19, fontSize: 58, lineHeight: 0.98, fontWeight: 900, letterSpacing: -3, flexWrap: "wrap" }}>{headline}</span>
          <span style={{ display: "flex", marginTop: 20, maxWidth: 1020, color: "#aeb8a4", fontSize: 19, lineHeight: 1.35 }}>{standfirst}</span>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto", paddingTop: 18, borderTop: "1px solid #384334" }}>
          <span style={{ color: "#a6b099", fontSize: 16 }}>THE MARKET IS A JOKE. WE JUST REPORT IT.</span>
          <span style={{ color: "#b6ff65", fontSize: 13, fontWeight: 700 }}>SATIRE / NOT ALPHA / NO PAID CALLS</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
