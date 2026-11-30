export type GazetteCatVariant = "editor" | "shill" | "professor" | "bagholder";
export type GazetteArticleFormat = "OPINION" | "EXPLAINER" | "SATIRE" | "FIELD NOTE";

export type GazetteArticleSection = {
  heading: string;
  paragraphs: string[];
};

export type GazetteArticle = {
  slug: string;
  format: GazetteArticleFormat;
  desk: string;
  headline: string;
  standfirst: string;
  publishedAt: string;
  readingMinutes: number;
  author: {
    name: string;
    role: string;
    variant: GazetteCatVariant;
  };
  tags: string[];
  opening: string;
  sections: GazetteArticleSection[];
  pullQuote: string;
  editorialNote: string;
  shareFinding: string;
};

export const GAZETTE_ARTICLES: GazetteArticle[] = [
  {
    slug: "the-trenches-always-pay-the-invoice",
    format: "OPINION",
    desk: "THE EDITORIAL DESK",
    headline: "THE TRENCHES ALWAYS PAY THE INVOICE.",
    standfirst: "KOLs sell access. Launchpads sell distribution. Celebrities sell attention. The person in the trench is often left holding the entire stack of promises.",
    publishedAt: "2026-11-30",
    readingMinutes: 5,
    author: { name: "THE EDITOR", role: "EDITOR IN CHIEF", variant: "editor" },
    tags: ["KOL ECONOMY", "LAUNCHPADS", "ATTENTION", "OPINION"],
    opening: "Crypto has learned to package hope in increasingly polished wrappers. A ticker gets a launch window, a narrative gets a face, a thread gets a confident voice and, suddenly, the room is told that history is happening. The uncomfortable question is not whether the show is convincing. It is who gets paid, credited or protected when the audience buys a ticket.",
    sections: [
      {
        heading: "THE PRODUCT IS THE FEELING OF BEING EARLY.",
        paragraphs: [
          "A launchpad can make a token visible. A promoter can make a story easier to repeat. A celebrity can bring an audience that would never have opened the chart on its own. Those are different services, and none of them is proof that a token has durable demand, a working product or a credible plan.",
          "The danger begins when distribution is mistaken for validation. A crowded timeline can make a small market feel inevitable. A familiar face can make a speculative decision feel socially approved. A confident KOL can turn a question into a slogan before anyone has checked the original source."
        ]
      },
      {
        heading: "THE INCENTIVES DO NOT ARRIVE IN THE SAME WALLET.",
        paragraphs: [
          "The platform may be paid for access or launch infrastructure. The promoter may be paid in cash, tokens or attention. The celebrity may be selling reach. The trader is usually making a different bet: that enough people will want the asset later, at a price that makes today's entry look sensible.",
          "These roles are not automatically dishonest, and this article is not an allegation about any named person, project or launchpad. The point is simpler: incentives differ. A reader should not assume that everyone in the promotional chain carries the same risk as the final buyer."
        ]
      },
      {
        heading: "THE INVOICE IS MORE THAN THE ENTRY PRICE.",
        paragraphs: [
          "The bill can include time spent chasing updates, trust transferred to people who have not shown their work, and the pressure to defend a decision in public after the original thesis has changed. A group chat can become an unpaid customer-support department for a promise nobody can locate.",
          "When the attention moves on, the unresolved questions remain: who controls the relevant supply, what can be verified, what would disprove the story, and where does accountability sit if the people who introduced the narrative stop discussing it?"
        ]
      },
      {
        heading: "A BETTER READER CONTRACT.",
        paragraphs: [
          "Ask what each participant is actually providing. Separate reach from evidence, access from quality and confidence from accountability. Look for the original disclosure rather than a screenshot of somebody else's summary. Treat missing information as missing information, not as a secret bullish signal.",
          "The trenches do not need another lecture about being smarter. They need a culture in which the person asking for receipts is not treated as an enemy of the party. The paper can make fun of the circus. It should also help readers see who is selling the tickets."
        ]
      }
    ],
    pullQuote: "Distribution is not validation. A crowded timeline is not a due-diligence document.",
    editorialNote: "OPINION. This is a general critique of promotional incentives in crypto culture, not a report or allegation about any named person, company, token or launchpad. It is not financial advice.",
    shareFinding: "An opinion on KOL incentives, launchpad distribution and who carries the risk when attention moves on."
  },
  {
    slug: "a-screenshot-is-not-a-source",
    format: "EXPLAINER",
    desk: "THE EVIDENCE DESK",
    headline: "A SCREENSHOT IS NOT A SOURCE.",
    standfirst: "A cropped chart, a forwarded wallet label and a confident quote-post can all be real images. That does not make the claims attached to them verified.",
    publishedAt: "2026-11-30",
    readingMinutes: 4,
    author: { name: "PROFESSOR RUG", role: "SENIOR MARKET THEORIST", variant: "professor" },
    tags: ["SOURCE CHECKING", "WALLET LORE", "DYOR", "EXPLAINER"],
    opening: "The modern trenches do not suffer from a shortage of screenshots. They suffer from a shortage of provenance. Before a picture becomes evidence, the reader needs to know who created it, what it shows, when it was captured and whether the original record can be checked.",
    sections: [
      {
        heading: "START WITH THE ORIGINAL RECORD.",
        paragraphs: [
          "A screenshot is a representation of a screen, not the underlying event. For an on-chain claim, look for the actual address, transaction signature or pair reference and open it through a source that can be independently checked. For a statement, find the original post or document rather than a repost of a repost.",
          "If the original record cannot be located, write down exactly that: the claim is unverified from the material available. Do not silently upgrade a missing source into confirmation."
        ]
      },
      {
        heading: "CHECK TIME, CONTEXT AND THE UNIT.",
        paragraphs: [
          "A number without a timestamp can be stale. A percentage without its timeframe can be misleading. A buy count is not a count of unique buyers, and a wallet label is not proof of beneficial ownership. The unit matters as much as the number.",
          "Check whether the image shows a pair, a token, a wallet, a transaction or an account's own interpretation. These are different objects. A chart cropped to remove its timeframe may still be a genuine chart, but the missing context limits what it can establish."
        ]
      },
      {
        heading: "LOOK FOR INDEPENDENT CORROBORATION.",
        paragraphs: [
          "Three accounts repeating the same screenshot are not three independent sources. Trace the posts backwards. If they all point to one anonymous message, you have one origin and three echoes.",
          "Corroboration means a separate record or source that supports the same narrow claim. It does not mean finding another person who uses the same adjectives."
        ]
      },
      {
        heading: "LABEL THE GAP.",
        paragraphs: [
          "A useful report separates observation, inference and unknowns. 'The pair page displayed this value at this time' is an observation. 'A whale is accumulating' is an inference that needs much stronger evidence. 'The wallet owner is unknown' is a valid statement of uncertainty.",
          "The Professor's final formula is deliberately boring: source, timestamp, unit, context, corroboration, limitation. If one of those is missing, keep the claim at the level the evidence supports."
        ]
      }
    ],
    pullQuote: "Three reposts of one screenshot are still one source and three echoes.",
    editorialNote: "EXPLAINER. This article describes a general evidence-checking method. It does not analyse a named token, wallet, trader or current market event.",
    shareFinding: "A practical guide to checking screenshots, wallet claims, timestamps and original sources before repeating them."
  },
  {
    slug: "the-celebrity-arrived-after-the-exit-plan",
    format: "SATIRE",
    desk: "THE CULTURE DESK",
    headline: "THE CELEBRITY ARRIVED AFTER THE EXIT PLAN.",
    standfirst: "A fictional newsroom reconstruction of the moment attention enters the room, takes the best chair and asks whether the early buyers are still available for a group photo.",
    publishedAt: "2026-11-30",
    readingMinutes: 3,
    author: { name: "MR. SHILL", role: "COMMERCIAL CORRESPONDENT", variant: "shill" },
    tags: ["CELEBRITY CULTURE", "HYPE CYCLE", "FICTION", "SATIRE"],
    opening: "The invitation said 'community milestone'. The banner said 'global recognition'. The celebrity's team requested a clean background, a short caption and absolutely no questions about who had been in the room before the photographer arrived.",
    sections: [
      {
        heading: "THE ARRIVAL.",
        paragraphs: [
          "The early crowd had already built the lore, translated the memes, defended the chart and memorised the roadmap. Then came the announcement: a famous face had noticed the ticker. The room stood up. Nobody asked whether the famous face had noticed the token, the contract, the product or merely the lighting.",
          "Mr. Shill immediately prepared three captions, two partnership decks and a sentence containing the words 'organic cultural moment'. The sentence was not reviewed by Legal. Legal was in the Telegram group under a different username."
        ]
      },
      {
        heading: "THE PHOTO OPPORTUNITY.",
        paragraphs: [
          "A camera flash went off. The announcement travelled faster than the original thesis. For several glorious minutes, the timeline looked like a red carpet with a price chart attached. The celebrity smiled. The community supplied the utility.",
          "The Editor asked whether the appearance was paid, sponsored, gifted or simply a fictional scene in an irresponsible newspaper. The press office replied with a thumbs-up emoji. The Professor requested a source. The emoji was not a source."
        ]
      },
      {
        heading: "THE MORNING AFTER.",
        paragraphs: [
          "The caption remained pinned. The crowd had moved on to the next narrative. The early buyers were left debating whether the photograph counted as a catalyst, a roadmap milestone or evidence that the project had entered a new cinematic universe.",
          "This entire scene is invented satire. No real celebrity, project, promotion or payment is being described. The only verified participant is Mr. Shill, and even he denies the invoice."
        ]
      }
    ],
    pullQuote: "The celebrity smiled. The community supplied the utility.",
    editorialNote: "SATIRE. Every event and character interaction in this story is fictional. It is not a report about a real celebrity, token, project, promotion or payment.",
    shareFinding: "A fictional red-carpet dispatch about celebrity hype, promotional optics and the community asked to provide the utility."
  },
  {
    slug: "the-bagholders-guide-to-the-word-early",
    format: "FIELD NOTE",
    desk: "THE TRENCHES FIELD DESK",
    headline: "THE WORD 'EARLY' HAS A VERY FLEXIBLE ADDRESS.",
    standfirst: "The Bagholder follows one small word as it moves from the launch thread to the post-mortem, changing its meaning at every candle.",
    publishedAt: "2026-11-30",
    readingMinutes: 4,
    author: { name: "THE BAGHOLDER", role: "FIELD REPORTER", variant: "bagholder" },
    tags: ["BAGHOLDER CULTURE", "COPE", "FIELD NOTE", "SATIRE"],
    opening: "At launch, 'early' means you arrived before the crowd. After the first green candle, it means you arrived before the next one. After the red candle, it means the market has not understood the timeline yet. The word is resilient. The entry price is less philosophical.",
    sections: [
      {
        heading: "PHASE ONE: EARLY.",
        paragraphs: [
          "The subject joins the chat before the first full explanation exists. A wallet is called smart money because the address is unfamiliar. A chart is called discovery because the timeframe is short. The subject reports that research has been completed, although the research tab remains open on a thread containing the words 'trust me'.",
          "At this stage, 'early' is a timestamp. It is the easiest version of the word to verify and the hardest one to remember."
        ]
      },
      {
        heading: "PHASE TWO: STILL EARLY.",
        paragraphs: [
          "The narrative expands. The ticker appears in more places. The subject now has a thesis, three memes and a favourite reply guy. A missed exit is renamed patience. A new lower price is described as a better average, although nobody can find the spreadsheet.",
          "The word has stopped describing when the subject arrived. It now describes how the subject would prefer the arrival to be remembered."
        ]
      },
      {
        heading: "PHASE THREE: HISTORICALLY EARLY.",
        paragraphs: [
          "The group chat begins discussing the project in the past tense. The pinned message remains optimistic. The subject says the market is irrational, which is an elegant way of avoiding the question of what evidence would change the thesis.",
          "The Bagholder files the final note: 'early' is not a risk assessment, an exit plan or a source. It is a word. It cannot carry a position."
        ]
      }
    ],
    pullQuote: "'Early' is not a risk assessment, an exit plan or a source.",
    editorialNote: "FIELD NOTE / SATIRICAL COMPOSITE. This is a fictional character study of common crypto-culture language, not an account of a specific investor or token.",
    shareFinding: "A satirical field note on how the word 'early' changes meaning from launch day to the bagholder post-mortem."
  }
];

export function getGazetteArticles(): GazetteArticle[] {
  return GAZETTE_ARTICLES;
}

export function getGazetteArticle(slug: string): GazetteArticle | null {
  return GAZETTE_ARTICLES.find((article) => article.slug === slug) ?? null;
}
