export type DeskFormat = { title: string; description: string };
export type NewsDesk = {
  number: string; slug: string; name: string; navLabel: string; category: string;
  kicker: string; headline: string; deck: string; mission: string;
  coverage: string[]; formats: DeskFormat[];
  specimen: { label: string; headline: string; standfirst: string; paragraphs: string[]; closing: string };
  standards: { title: string; description: string }[]; related: string[];
};

export const sections: NewsDesk[] = [
  {
    number: "01", slug: "breaking-trenches", name: "BREAKING TRENCHES", navLabel: "BREAKING",
    category: "THE FRONT PAGE / DEVELOPING STORIES",
    kicker: "WHEN THE MARKET CANNOT KEEP A STRAIGHT FACE",
    headline: "THE NEWS MOVES FAST. THE EXCUSES MOVE FASTER.",
    deck: "The strange, consequential and spectacularly unserious moments shaping crypto culture. We separate what happened from what the timeline says happened.",
    mission: "BREAKING TRENCHES is the front page: a fast-moving desk for news that matters to the ecosystem, stories that reveal its contradictions and developments too important to leave buried under a thousand quote-posts. Urgency is not an excuse to lower the standard. A post going viral is a lead, not a confirmed event.",
    coverage: [
      "Major ecosystem developments, platform changes and market events with a clear source trail.",
      "The moments when public statements, incentives and observable outcomes refuse to match.",
      "The absurd side-effects of crypto news cycles: instant experts, emergency pivots and collective selective memory."
    ],
    formats: [
      { title: "THE FIRST ALERT", description: "A concise account of what is known, what is not known and when the information was checked." },
      { title: "THE SECOND LOOK", description: "The follow-up after the initial rush: what changed, what held up and what the first wave missed." },
      { title: "THE TIMELINE CHECK", description: "A sourced sequence of statements and events, with timestamps instead of hindsight presented as foresight." }
    ],
    specimen: {
      label: "SATIRICAL DESK SPECIMEN / NOT A LIVE NEWS REPORT",
      headline: "THE MARKET HAS ANNOUNCED IT IS WAITING FOR CONFIRMATION FROM ITSELF.",
      standfirst: "In a development that surprises absolutely nobody, the latest candle has requested more context before deciding whether it was, in fact, a signal.",
      paragraphs: [
        "The newsroom has received several urgent interpretations of the same chart. One calls it a breakout, another calls it a liquidity event, and a third says the market is simply testing the community's emotional infrastructure.",
        "At the time of this fictional dispatch, no independent source has confirmed that a candle can issue a statement. The desk is therefore treating the quote as satire and the chart as a chart.",
        "The actual reporting rule is less entertaining but more useful: identify the event, record the timestamp, link the primary source and keep commentary separate from the verified sequence."
      ],
      closing: "A loud timeline is not a wire service. The first alert must still survive the second look."
    },
    standards: [
      { title: "SOURCE BEFORE SPEED", description: "Every real breaking claim needs an attributable source and a checked timestamp. Unverified posts stay labelled as claims." },
      { title: "NO INVENTED URGENCY", description: "We do not manufacture a live event, quote, price move or deadline to make a page feel current." },
      { title: "UPDATES STAY VISIBLE", description: "Material corrections and changes in status must be clear. A developing story is allowed to remain unresolved." }
    ],
    related: ["kol-watch", "the-rug-report", "market-circus"]
  },
  {
    number: "02", slug: "kol-watch", name: "KOL WATCH", navLabel: "KOL WATCH",
    category: "THE INFLUENCE DESK / ATTENTION & INCENTIVES",
    kicker: "THE CAMERA IS ON. THE DISCLOSURE IS OFF.",
    headline: "FOLLOW THE THREAD. THEN FOLLOW THE INCENTIVE.",
    deck: "A close look at crypto influencer culture: the calls, the pivots, the sponsorship fog and the extraordinary confidence that arrives after the chart moves.",
    mission: "KOL WATCH examines the machinery around crypto influence. The subject is not whether a loud account is right or wrong on one trade. It is how attention is converted into authority, how commercial relationships are disclosed and how a public thesis changes when the market stops cooperating.",
    coverage: [
      "How calls are framed, repeated, deleted, edited or quietly replaced as a narrative changes.",
      "Disclosure language, paid promotion, referral incentives and conflicts that readers should be able to identify.",
      "The difference between a public opinion, a sponsored message, a track record and an implied promise."
    ],
    formats: [
      { title: "THE CALL / THE RECAP", description: "A claim beside its later outcome, with dates and source links. No selective screenshot archaeology." },
      { title: "DISCLOSURE WATCH", description: "A plain-language look at what is disclosed, what is ambiguous and what a reader cannot verify." },
      { title: "NARRATIVE PIVOT", description: "How the explanation changes between the launch, the peak, the drawdown and the post-mortem." }
    ],
    specimen: {
      label: "FICTIONAL COMPOSITE / NOT ABOUT A REAL ACCOUNT",
      headline: "INFLUENCER DISCOVERS A LONG-TERM CONVICTION EXACTLY ONE CANDLE AFTER THE EXIT.",
      standfirst: "The original short-term thesis has reportedly entered witness protection. A new investment philosophy is being drafted in the replies.",
      paragraphs: [
        "At launch, the fictional commentator described the opportunity as urgent, asymmetric and apparently visible only to people who had activated notifications. The post included a chart, three rocket emojis and no clear sponsorship statement.",
        "After the reversal, the language changed. The trade was now a long-term thesis, the original entry was described as a small experiment and the missing disclosure was attributed to a formatting issue.",
        "This composite is a joke about recurring communication patterns, not an allegation about any identifiable creator. Real KOL coverage requires archived statements, clear dates, context and evidence of any commercial relationship before drawing conclusions."
      ],
      closing: "Confidence is content. Disclosure is information. They are not interchangeable."
    },
    standards: [
      { title: "IDENTIFIABLE EVIDENCE", description: "Claims about real people require primary material, context and careful attribution. Vibes and cropped screenshots are not enough." },
      { title: "DISCLOSURE IS NOT GUILT", description: "A paid relationship is relevant context, not proof of misconduct or a prediction about performance." },
      { title: "NO SCOREBOARD THEATRE", description: "We do not invent win rates, wallet ownership, private motives or performance records." }
    ],
    related: ["breaking-trenches", "the-degen-files", "bagholder-diaries"]
  },
  {
    number: "03", slug: "the-rug-report", name: "THE RUG REPORT", navLabel: "RUG REPORT",
    category: "THE ACCOUNTABILITY DESK / PROMISES & OUTCOMES",
    kicker: "THE PROMISE WAS ON THE WEBSITE. THE WEBSITE IS NOW A PARKING LOT.",
    headline: "EVERY PROMISE LEAVES A PAPER TRAIL.",
    deck: "Rug pulls, abandoned roadmaps, disappearing narratives and projects whose public commitments deserve a closer reading.",
    mission: "THE RUG REPORT follows the gap between what a project publicly promised and what can actually be established later. It is a document-led accountability desk, not a rumour mill. We distinguish a failed product, a stalled project, a disputed allegation and a proven exploit rather than squeezing them all into one dramatic label.",
    coverage: [
      "Public promises, roadmaps, token mechanics and material changes to project communication.",
      "Documented project interruptions, liquidity events, exploit reports and abandoned delivery claims.",
      "The evidence trail: archived pages, public statements, transaction references and later corrections."
    ],
    formats: [
      { title: "PROMISE / DELIVERY", description: "A side-by-side record of the original commitment and the verifiable status later on." },
      { title: "THE RECEIPT FILE", description: "A source-led chronology with links, timestamps and explicit gaps in the public record." },
      { title: "AFTER THE SILENCE", description: "What remains knowable when a team stops communicating and the community is left interpreting fragments." }
    ],
    specimen: {
      label: "ILLUSTRATIVE CASE FILE / FICTIONAL PROJECT",
      headline: "THE ROADMAP HAS BEEN UPDATED. THE DESTINATION HAS NOT.",
      standfirst: "A fictional project has replaced four delivery dates with the word 'soon' and added a new gradient to the homepage.",
      paragraphs: [
        "The archived version promised a product release, a public dashboard and a documented token utility. The newest fictional version describes the same milestones as an evolving vision and moves the timeline below a large community banner.",
        "That change may be embarrassing, but it does not by itself establish fraud, theft or a rug pull. A responsible report would preserve both versions, establish when they were published and check whether any verifiable delivery or onchain change occurred.",
        "The distinction matters. An unfulfilled promise is a fact about delivery. A claim of intentional deception requires evidence about conduct and intent that a missing roadmap cannot provide on its own."
      ],
      closing: "We report what the record supports. The label must never run ahead of the evidence."
    },
    standards: [
      { title: "PRECISE LANGUAGE", description: "We reserve terms such as theft, fraud and rug pull for cases where the available evidence supports them." },
      { title: "PRESERVE THE RECORD", description: "Original statements, dates and later edits matter. The report should let readers inspect the trail themselves." },
      { title: "RIGHT OF REPLY", description: "For serious claims about identifiable teams or projects, relevant responses and unresolved disputes must be represented fairly." }
    ],
    related: ["breaking-trenches", "launchpad-confessional", "the-degen-files"]
  },
  {
    number: "04", slug: "launchpad-confessional", name: "LAUNCHPAD CONFESSIONAL", navLabel: "LAUNCHPADS",
    category: "THE ISSUANCE DESK / LAUNCH MECHANICS",
    kicker: "EVERY LAUNCH HAS A MECHANISM. EVERY MECHANISM HAS A BILL.",
    headline: "THE NEXT BIG THING HAS A VERY BUSY FEE SCHEDULE.",
    deck: "Launchpads, bonding curves, graduation mechanics, creator incentives and the strange ritual of calling every new ticker an opportunity.",
    mission: "LAUNCHPAD CONFESSIONAL explains the plumbing and incentives behind token launches. The desk looks beyond the countdown and the green chart to ask who pays, who receives fees, what changes at graduation and which assumptions are being sold as certainty.",
    coverage: [
      "Launch mechanics, bonding curves, graduation thresholds, liquidity migration and trading costs.",
      "Creator allocations, platform fees, supply changes, lockups and other terms that affect incentives.",
      "The social theatre around fair launches, launch sniping, instant communities and manufactured scarcity."
    ],
    formats: [
      { title: "MECHANISM, NOT MYTH", description: "A visual or plain-language explainer of how a launch actually works." },
      { title: "WHO GETS PAID?", description: "A breakdown of disclosed fees, allocations and incentives, with unknowns called out." },
      { title: "GRADUATION DAY", description: "What graduation changes operationally, what it does not guarantee and where new risks appear." }
    ],
    specimen: {
      label: "EDUCATIONAL SPECIMEN / FICTIONAL LAUNCH",
      headline: "TOKEN GRADUATES. COMMUNITY IMMEDIATELY ENROLS IN A DIFFERENT SCHOOL.",
      standfirst: "The fictional launch has crossed its threshold. The celebratory graphic is ready; the post-graduation liquidity questions are still waiting in reception.",
      paragraphs: [
        "Before graduation, the market followed one set of mechanics. After graduation, liquidity, routing, fees and available trading venues may change. The word 'graduated' describes a transition in a system; it is not a quality certificate.",
        "A serious launch review asks what the threshold means, where liquidity goes, which parties receive fees, whether allocations are locked and how the public supply can change. If a number is not published or independently verifiable, it belongs in the unknown column.",
        "The fictional community has instead chosen to celebrate with a countdown, a new mascot and a promise that the next milestone will be even more historic."
      ],
      closing: "A launch is a mechanism, not a thesis. Read the rules before the confetti."
    },
    standards: [
      { title: "EXPLAIN THE MECHANISM", description: "Define thresholds, fees, liquidity and supply terms instead of treating launch jargon as proof." },
      { title: "NO ENDORSEMENTS", description: "Coverage is not an invitation to buy, snipe, hold or provide liquidity." },
      { title: "SHOW THE UNKNOWN", description: "Undisclosed allocations, unverifiable locks and missing fee schedules remain unknown—not assumed to be safe." }
    ],
    related: ["the-rug-report", "market-circus", "bagholder-diaries"]
  },
  {
    number: "05", slug: "bagholder-diaries", name: "BAGHOLDER DIARIES", navLabel: "BAGHOLDER",
    category: "THE PEOPLE'S DESK / FIRST-PERSON STORIES",
    kicker: "THE CHART HAS A HISTORY. SO DOES THE PERSON HOLDING IT.",
    headline: "THE MARKET IS PERSONAL. THE STORY IS OURS.",
    deck: "Stories of ordinary crypto investors: the entries, exits, missed chances, stubborn convictions and lessons that never fit inside a candle.",
    mission: "BAGHOLDER DIARIES gives the microphone to the people who live through the market rather than narrate it from a sponsored thread. The desk is about the human experience around speculation: hope, embarrassment, patience, regret, community and the often comic stories we tell ourselves while a position moves against us.",
    coverage: [
      "First-person accounts of market cycles, learning curves, missed exits and unexpected resets.",
      "The emotional mechanics of FOMO, loss aversion, revenge entries and the pressure to perform success online.",
      "The everyday rituals of crypto culture: alerts, group chats, chart refreshes and the long walk back to a thesis."
    ],
    formats: [
      { title: "ONE POSITION, ONE STORY", description: "A personal narrative focused on a decision and what the author learned from it." },
      { title: "THE MISSED EXIT", description: "A candid account of hindsight, memory and the difference between a plan and a feeling." },
      { title: "FROM THE TRENCHES", description: "Short reader dispatches, published only with permission and with identifying details removed when requested." }
    ],
    specimen: {
      label: "FICTIONAL COMPOSITE / NOT A REAL READER TESTIMONY",
      headline: "I SAID I WAS HOLDING FOR THE THESIS. THE THESIS WAS A TELEGRAM MESSAGE.",
      standfirst: "One ordinary investor looks back at the moment research became a group chat and a red number became a personality trait.",
      paragraphs: [
        "The entry was supposed to be small. The plan was supposed to be clear. Then somebody posted a thread, the group chat found a wallet, and the original reason for buying slowly disappeared beneath a pile of new reasons not to sell.",
        "The fictional narrator remembers every green candle and almost none of the moments when the plan should have been reviewed. The story is not a performance report. It is a portrait of how social proof can make a decision feel more researched than it really is.",
        "The lesson is not that every loss is a moral failure or that every investor should have known better. It is that the person behind the chart deserves more than a punchline—and that a written plan is easier to evaluate than a feeling shared by 400 strangers."
      ],
      closing: "The joke includes the newsroom. Nobody here has a perfect entry history."
    },
    standards: [
      { title: "HUMAN FIRST", description: "We do not mock financial hardship, shame readers for losses or turn private pain into engagement bait." },
      { title: "CONSENT AND ANONYMITY", description: "Real reader stories require permission. Names, wallet details and identifying clues are removed when agreed." },
      { title: "COMPOSITES ARE LABELLED", description: "Illustrative stories are clearly marked as fictional composites and never presented as reader submissions." }
    ],
    related: ["kol-watch", "market-circus", "launchpad-confessional"]
  },
  {
    number: "06", slug: "market-circus", name: "MARKET CIRCUS", navLabel: "MARKET CIRCUS",
    category: "THE COMMENTARY DESK / MARKET CONTRADICTIONS",
    kicker: "A SERIOUS LOOK AT A VERY UNRELIABLE PERFORMANCE",
    headline: "THE NUMBERS ARE REAL. THE STORY AROUND THEM IS WILD.",
    deck: "Satirical market analysis about price action, liquidity, narratives and the contradictions between what the market does and what the timeline says.",
    mission: "MARKET CIRCUS is the analysis and opinion desk. It uses market concepts to examine incentives, reflexivity and crowd behaviour, then applies the newsroom's favourite instrument: a raised eyebrow. It does not publish trading signals or present satire as quantitative research.",
    coverage: [
      "How price, liquidity, volume and market structure can tell different stories at the same time.",
      "The gap between a chart, a narrative and the confidence with which people explain both.",
      "Market rituals, indicator worship, hindsight analysis and the invention of certainty after a move."
    ],
    formats: [
      { title: "THE CANDLE & THE CAPTION", description: "A chart concept beside the social story attached to it—and the assumptions that story requires." },
      { title: "CIRCUS ECONOMICS", description: "A satirical analysis of incentives, reflexivity, liquidity and crowd behaviour." },
      { title: "THE HINDSIGHT DESK", description: "A post-event review of predictions, missed signals and explanations that appeared after the outcome." }
    ],
    specimen: {
      label: "SATIRICAL ANALYSIS / ILLUSTRATIVE SCENARIO",
      headline: "THREE INDICATORS AGREE. THE MARKET HAS DECLINED TO COMMENT.",
      standfirst: "A fictional dashboard has reached unanimous agreement that conditions are perfect. Price action has requested the meeting minutes.",
      paragraphs: [
        "The first indicator says momentum is improving. The second says volatility is compressing. The third has drawn a green arrow and appears deeply satisfied with itself. None of the three has been appointed chief executive of the market.",
        "Indicators describe selected properties of data over selected windows. They can help frame a question, but they do not remove uncertainty, explain every cause or guarantee that a pattern will repeat. The same chart can support different interpretations when the assumptions and time horizons change.",
        "The circus begins when a conditional observation becomes a confident prediction, then becomes a claim that the prediction was obvious all along. Our commentary aims at that transformation, not at the reader for trying to make sense of a noisy market."
      ],
      closing: "Analysis should make uncertainty clearer, not hide it behind a more expensive chart template."
    },
    standards: [
      { title: "OBSERVATION VS. OPINION", description: "Numbers, assumptions and interpretations are separated. A satirical conclusion is labelled as commentary." },
      { title: "NO SIGNALS", description: "We do not tell readers when to buy, sell, hold, short or rotate into an asset." },
      { title: "CONTEXT MATTERS", description: "A single metric or selected timeframe is never presented as a complete picture of a market." }
    ],
    related: ["breaking-trenches", "launchpad-confessional", "bagholder-diaries"]
  },
  {
    number: "07", slug: "the-degen-files", name: "THE DEGEN FILES", navLabel: "DEGEN FILES",
    category: "THE CULTURE DESK / PEOPLE, PATTERNS & ODDITIES",
    kicker: "THE ECOSYSTEM IS FULL OF STORIES. SOME EVEN HAVE RECEIPTS.",
    headline: "A FIELD GUIDE TO THE STRANGEST CORNERS OF CRYPTO.",
    deck: "Investigations into ecosystem characters, online rituals, mysterious narratives, recurring oddities and the folklore that grows around tokens and wallets.",
    mission: "THE DEGEN FILES is the magazine's long-form culture and investigation desk. It explores the people, systems, tools, rituals and strange subcultures that make crypto recognisable. It is curious without being credulous: a good mystery deserves a method, not an invented culprit.",
    coverage: [
      "The recurring characters and social rituals of Crypto Twitter, trading groups and onchain communities.",
      "Bots, wallet clusters, launch lore, meme economies and the stories people build around incomplete signals.",
      "Unusual ecosystem mechanics and cultural phenomena that deserve more than a screenshot and a hot take."
    ],
    formats: [
      { title: "THE DOSSIER", description: "A long-form file that follows a question through public documents, observable data and unanswered gaps." },
      { title: "FIELD GUIDE", description: "A practical cultural explainer for a recurring tool, role, ritual or ecosystem behaviour." },
      { title: "ODDITY OF THE WEEK", description: "A compact look at a strange, funny or revealing detail—without pretending it proves more than it does." }
    ],
    specimen: {
      label: "FICTIONAL INVESTIGATION EXERCISE / NO REAL WALLET OR PERSON",
      headline: "THE MYSTERY WALLET HAS BEEN IDENTIFIED AS THREE PEOPLE, TWO BOTS AND A SCREENSHOT.",
      standfirst: "A fictional investigation follows a label as it travels from one reply to an entire community theory.",
      paragraphs: [
        "The first post identifies an address as a mystery whale. A second account calls it an insider. By the end of the afternoon, the same address has become a founder, a market maker and somebody's cousin, depending on which thread is being quoted.",
        "A public address can show transactions. It does not automatically identify the person controlling it, explain intent or prove a relationship with a project. Labels copied from dashboards and social posts are hypotheses until supported by independent evidence.",
        "The Degen Files approach is to follow the claim back to its earliest available source, examine what the observable record actually shows and preserve the unresolved questions. The fictional case is absurd; the method is deliberately boring."
      ],
      closing: "Curiosity opens the file. Evidence decides what can be written on the cover."
    },
    standards: [
      { title: "NO DOXXING", description: "We do not expose private identities, encourage harassment or publish sensitive personal information." },
      { title: "WALLETS ARE NOT PEOPLE", description: "Public transaction history is not proof of identity, beneficial ownership, coordination or motive." },
      { title: "MYSTERY IS NOT EVIDENCE", description: "Open questions remain open. We do not invent a culprit to give an investigation a tidy ending." }
    ],
    related: ["kol-watch", "the-rug-report", "breaking-trenches"]
  }
];

export function getDesk(slug: string): NewsDesk | undefined {
  return sections.find((section) => section.slug === slug);
}

export function getRelatedDesks(desk: NewsDesk): NewsDesk[] {
  return desk.related.map((slug) => getDesk(slug)).filter((section): section is NewsDesk => Boolean(section));
}
