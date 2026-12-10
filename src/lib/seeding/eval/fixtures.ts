/* eslint-disable @typescript-eslint/no-unused-vars */
import type { ThreadContext } from "../harness/types";

export interface EvalFixture {
  id: string;
  count: number;
  maxDepth: number;
  context: ThreadContext;
}

const at = "2026-11-02T18:30:00.000Z";

export const EVAL_FIXTURES: EvalFixture[] = [
  {
    id: "venus-scorpio-relationships",
    count: 8,
    maxDepth: 3,
    context: {
      title: "Venus in Scorpio in the 7th house — why do my relationships always get so intense?",
      category: "Natal Chart Analysis",
      tags: ["venus", "scorpio", "7th-house", "relationships"],
      authorName: "MoonMama",
      createdAt: at,
      body: `So I finally sat down with my chart properly. Venus in Scorpio in the 7th, square Mars in Leo in the 4th, and Pluto conjunct my Descendant within 2 degrees.
Every serious relationship I've had starts with this insane magnetic pull and within six months it turns into power struggles over tiny things. My last partner said I "test" people. I don't think I do it on purpose?
Is this just the Venus–Pluto thing, or is the Mars square doing more of the work? And has anyone with a similar setup found it actually calms down with age or after a Saturn return? I'm 31 now.`,
      replies: [],
    },
  },
  {
    id: "mercury-retrograde-skeptic",
    count: 6,
    maxDepth: 2,
    context: {
      title: "Is Mercury retrograde actually measurable or are we just blaming it for normal bad weeks?",
      category: "General Discussion",
      tags: ["mercury-retrograde", "skepticism"],
      authorName: "CosmicSkeptic",
      createdAt: at,
      body: `I logged every tech failure, missed message and travel delay for 18 months in a spreadsheet, tagged by whether Mercury was retrograde (including shadow periods).
Raw counts: 41 incidents during retrograde windows, 97 outside. Retrograde (with shadows) covers roughly 30% of the year, so that's 29.7% of incidents vs ~30% of time. Basically flat.
BUT communication-specific issues (misunderstandings, emails going to the wrong person) were 2.1x more frequent per day during the actual retrograde, not the shadow. Small sample though.
Am I tracking the wrong thing? What would you actually expect to see if it's real?`,
      replies: [
        { ref: "r1", authorId: "seed_user_mercury_mind", authorName: "MercuryMind", parentRef: null, createdAt: "2026-11-02T19:10:00.000Z", content: "Love that you separated shadow from the actual retrograde. Most people lump them together and then say nothing happens. The comms-specific bump is exactly what I'd expect." },
      ],
    },
  },
  {
    id: "saturn-return-career",
    count: 7,
    maxDepth: 3,
    context: {
      title: "Saturn return hit my 10th house and I quit my job. Was that the lesson or did I fail it?",
      category: "Transits & Predictions",
      tags: ["saturn-return", "10th-house", "career"],
      authorName: "StarSeeker23",
      createdAt: at,
      body: `Saturn crossed my natal Saturn in Capricorn in the 10th last March. Within two months I got passed over for a promotion I'd basically been promised, had a huge fight with my manager, and quit with no backup plan.
Now I'm freelancing, making less money but weirdly calmer. Everyone keeps saying Saturn return is about "building structure" and "commitment" which makes me feel like I did it wrong by walking away.
Do Saturn returns reward leaving things? Or is the real test still coming when it goes direct over that degree again in the autumn?`,
      replies: [],
    },
  },
  {
    id: "synastry-moon-square",
    count: 5,
    maxDepth: 2,
    context: {
      title: "Synastry: his Moon squares my Moon (Aries/Cancer). Dealbreaker?",
      category: "Synastry & Compatibility",
      tags: ["synastry", "moon", "compatibility"],
      authorName: "PartyPlanet",
      createdAt: at,
      body: `Three months in. My Moon is Cancer, his is Aries, 1 degree square. We get along great day to day but when either of us is upset it goes badly: he wants to talk it out immediately and loudly, I need to retreat for a day.
On the plus side his Venus trines my Sun and we have Jupiter conjunct my Venus. A friend who reads charts said Moon squares are "the hardest aspect for living together". We're talking about moving in. Should I be worried?`,
      replies: [],
    },
  },
];
