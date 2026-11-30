import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test as nodeTest } from "node:test";
import { GAZETTE_ARTICLES, getGazetteArticle } from "../app/stories/story-data";

const read = (path: string) => readFileSync(path, "utf8");

nodeTest("The Paper publishes uniquely identified, explicitly classified and cat-bylined editorial stories", () => {
  const slugs = GAZETTE_ARTICLES.map((article) => article.slug);
  const formats = new Set(GAZETTE_ARTICLES.map((article) => article.format));
  assert.equal(new Set(slugs).size, slugs.length, "story slugs must be unique");
  assert.ok(GAZETTE_ARTICLES.length >= 4, "the first edition must contain a usable editorial slate");

  for (const article of GAZETTE_ARTICLES) {
    assert.ok(article.headline.length >= 12, article.slug + " needs a real headline");
    assert.ok(article.standfirst.length >= 50, article.slug + " needs a useful standfirst");
    assert.ok(article.author.name.length > 0 && article.author.role.length > 0);
    assert.ok(["editor", "shill", "professor", "bagholder"].includes(article.author.variant));
    assert.ok(article.sections.length >= 3, article.slug + " must be a complete article, not a teaser");
    assert.ok(article.sections.every((section) => section.heading.length > 0 && section.paragraphs.length >= 2));
    assert.ok(article.editorialNote.length > 35, article.slug + " needs an editorial disclosure");
    assert.ok(article.shareFinding.length > 30, article.slug + " needs a useful sharing summary");
    assert.ok(Number.isInteger(article.readingMinutes) && article.readingMinutes > 0);
    assert.equal(getGazetteArticle(article.slug)?.slug, article.slug);
  }

  for (const format of ["OPINION", "EXPLAINER", "SATIRE", "FIELD NOTE"]) {
    assert.ok(formats.has(format as typeof GAZETTE_ARTICLES[number]["format"]), "the first edition must include " + format);
  }
  assert.equal(getGazetteArticle("not-a-real-story"), null);
});

nodeTest("The Paper exposes indexable article pages, character bylines, social previews and native X sharing", () => {
  const hub = read("app/stories/page.tsx");
  const articlePage = read("app/stories/[slug]/page.tsx");
  const image = read("app/stories/[slug]/opengraph-image.tsx");
  const header = read("app/components/department-header.tsx");
  const home = read("app/page.tsx");
  const sitemap = read("app/sitemap.ts");
  const layout = read("app/layout.tsx");
  const css = read("app/stories/stories.css");

  assert.ok(existsSync("app/stories/story-data.ts"));
  assert.ok(hub.includes("getGazetteArticles"));
  assert.ok(hub.includes("article.format"));
  assert.ok(hub.includes("GazetteCat"));
  assert.match(hub, /public-data reporting/i);
  assert.ok(articlePage.includes("generateStaticParams"));
  assert.ok(articlePage.includes("generateMetadata"));
  assert.ok(articlePage.includes("DepartmentPublicShare"));
  assert.ok(articlePage.includes('resourceLabel="ARTICLE"'));
  assert.ok(articlePage.includes("article.editorialNote"));
  assert.ok(articlePage.includes("article.author.name"));
  assert.ok(image.includes("ImageResponse"));
  assert.ok(image.includes("WEIRD"));
  assert.ok(header.includes('href="/stories"'));
  assert.ok(home.includes('href="/stories"'));
  assert.ok(sitemap.includes('"/stories"'));
  assert.ok(sitemap.includes("getGazetteArticles"));
  assert.ok(layout.includes('import "./stories/stories.css";'));
  assert.ok(css.includes(".gazette-longform__body"));
  assert.ok(css.includes(".gazette-longform__share-actions"));
});

nodeTest("Editorial labels separate opinion and satire from verifiable Onchain reporting", () => {
  const data = read("app/stories/story-data.ts");
  const hub = read("app/stories/page.tsx");
  const daily = read("app/daily-office/page.tsx");
  const onchain = read("app/daily-office/onchain/page.tsx");
  const brandVoice = read("docs/BRAND_VOICE.md");

  assert.match(data, /OPINION/);
  assert.match(data, /EXPLAINER/);
  assert.match(data, /SATIRE/);
  assert.match(data, /FIELD NOTE/);
  assert.match(data, /not an allegation about any named person/i);
  assert.match(hub, /Real market observations live in the separate Onchain Intelligence Desk/);
  assert.match(daily, /FICTIONAL AND DATE-SEEDED/);
  assert.match(onchain, /real public Solana DEX snapshots/i);
  assert.match(brandVoice, /The evidence boundary/);
  assert.match(brandVoice, /never present invented events or quotations as breaking news/i);
});
