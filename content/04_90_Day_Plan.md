---
title: 90-Day Execution Plan
---

# 90-Day Execution Plan: AI Dating Skills Simulator

## Weeks 1–4: MVP Build

### Repo Structure

```
rizz-sim/
├── apps/
│   ├── web/                        # Next.js 14 PWA (primary launch surface)
│   │   ├── app/
│   │   │   ├── (auth)/
│   │   │   │   ├── login/
│   │   │   │   └── onboarding/
│   │   │   ├── (dashboard)/
│   │   │   │   ├── score/          # Rizz Score dashboard
│   │   │   │   └── history/        # Session replay + feedback
│   │   │   ├── practice/
│   │   │   │   ├── [sessionId]/    # Active chat interface
│   │   │   │   └── select/         # Persona + scenario picker
│   │   │   ├── api/
│   │   │   │   ├── chat/           # Streaming persona endpoint
│   │   │   │   ├── score/          # Post-session scoring
│   │   │   │   └── webhook/        # Stripe webhooks
│   │   │   └── layout.tsx
│   │   ├── components/
│   │   │   ├── chat/
│   │   │   ├── score-ring/
│   │   │   └── streak-bar/
│   │   └── lib/
│   │       ├── ai/
│   │       │   ├── persona-engine.ts
│   │       │   └── scoring-engine.ts
│   │       ├── supabase/
│   │       └── stripe/
│   └── mobile/                     # React Native + Expo (Week 3 scaffold only)
│       └── app/
├── packages/
│   ├── personas/                   # Shared persona config + system prompts
│   │   └── src/
│   │       ├── easy.ts             # Sofia — warm, responsive, easy difficulty
│   │       ├── medium.ts           # Jade — guarded, skeptical, medium difficulty
│   │       └── hard.ts             # Aria — avoidant, high standards, hard difficulty
│   ├── scoring/                    # Rizz Score algorithm + rubric types
│   └── types/                      # Shared TypeScript types
├── supabase/
│   ├── migrations/
│   │   ├── 001_users.sql
│   │   ├── 002_sessions.sql
│   │   ├── 003_rizz_scores.sql
│   │   └── 004_streaks.sql
│   └── seed.sql
├── .env.example
├── turbo.json
└── package.json
```

### Vendor API Keys

Acquire these accounts and keys before Day 1. Anthropic and Stripe are blockers for the core loop.

| Vendor | Environment Variable | Purpose |
|---|---|---|
| Anthropic | `ANTHROPIC_API_KEY` | Claude Sonnet 4.6 — primary persona engine |
| OpenAI | `OPENAI_API_KEY` | GPT-4o-mini — post-session scoring JSON output |
| Stripe | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PUBLISHABLE_KEY` | Subscription billing ($12 Starter, $24 Premium) |
| Supabase | `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | PostgreSQL + Auth + Realtime |
| PostHog | `POSTHOG_KEY` | Product analytics — funnel tracking, session events |
| RevenueCat | `REVENUECAT_PUBLIC_SDK_KEY` | iOS/Android in-app purchase management (Week 3 scaffold) |
| Vercel | via CLI (`vercel link`) | PWA hosting + Edge Functions |
| Resend | `RESEND_API_KEY` | Transactional email — streak reminders, weekly reports |
| Sentry | `SENTRY_DSN` | Error tracking in production |

### Tech Decisions

**Framework: Next.js 14 App Router on Vercel.** Edge Runtime enables sub-100ms cold starts for the streaming chat endpoint; Server Components reduce client bundle size; the PWA manifest means users can install from mobile Safari or Chrome without App Store review.

**Database: Supabase (PostgreSQL).** All conversation logs, Rizz Score history, gamification state, and auth live in one managed service — zero DevOps overhead for a solo founder in Weeks 1–4. Row Level Security enforces that users can only read their own data. Switch to dedicated Postgres on RDS at 50,000 MAU if latency becomes an issue.

**AI Architecture:** Claude Sonnet 4.6 via streaming for the persona engine; GPT-4o-mini called once per session end for structured JSON scoring output (rubric: opener quality, conversation pacing, question-to-statement ratio, emotional attunement, close attempt). Separating persona from scorer cuts API cost by ~30%.

**Mobile Scaffold:** React Native + Expo in `apps/mobile/`. Scaffold in Week 3, share `packages/personas` and `packages/scoring` logic, but ship nothing to app stores before Week 8.

**State Management:** Zustand for client-side session state. No Redux — the session state surface is small enough that Zustand covers it with 80% less boilerplate.

### Week-by-Week Milestones

**End of Week 1**
- Monorepo initialized (`turbo.json`, all `apps/` and `packages/` directories created)
- Supabase project live with all four migration files applied
- Auth working end-to-end (email + Google OAuth via Supabase Auth)
- Environment variables set in Vercel Preview + Production
- All vendor API keys acquired and tested with a `curl` ping

**End of Week 2**
- Three AI personas (`easy`, `medium`, `hard`) returning streaming responses in the chat interface
- Three scenario types selectable at session start (Cold Approach, Text Conversation, Rejection Recovery)
- GPT-4o-mini scoring endpoint returning valid JSON rubric after each session
- Rizz Score written to database after each completed session

**End of Week 3**
- Rizz Score dashboard rendering score history with a line chart (Recharts)
- Daily streak system live (streak increments on any completed session; Resend sends reminder email at 8 PM if no session that day)
- Confidence XP bar visible in nav
- Onboarding quiz (5 questions) routes user to correct starting persona
- Stripe subscription checkout functional for Starter ($12/month) and Premium ($24/month) tiers
- Free tier limit enforced (10 sessions/month gated in middleware)

**End of Week 4 — MVP Complete**
- End-to-end user journey working on mobile Safari and Chrome desktop: sign up → quiz → pick scenario → chat with persona → receive post-session feedback → see Rizz Score update → hit paywall after session 10
- Stripe webhook handling `customer.subscription.created` and `customer.subscription.deleted` events correctly
- PostHog funnel tracking all six key events: `signup`, `onboarding_complete`, `session_start`, `session_complete`, `score_viewed`, `upgrade_clicked`
- Vercel Production deployment live at custom domain
- Five paying beta users on Starter tier
- React Native + Expo project scaffolded in `apps/mobile/` with shared packages linked

---

## Weeks 5–8: Launch + TikTok Content Engine

Post-MVP, the entire focus splits between stabilizing the product and building the TikTok distribution machine. No new features ship until Week 9 — every hour not spent on bugs goes to content.

### Week 5 — Awareness: "What is this thing?"

| Day | Hook | CTA |
|---|---|---|
| Mon | I practiced rizzing an AI for 30 days. Here's what changed in real life. | Link in bio — try it free |
| Tue | POV: The AI said "try again" 12 times before my opener was good enough. | Your turn — free in bio |
| Wed | This AI gets visibly uninterested if you're boring. She won't pretend otherwise. | Can you keep her interested? |
| Thu | My Rizz Score went from 14 to 76 in one month — here's the training log. | Check your score free |
| Fri | POV: The AI character actually rejected me and explained exactly why. | Try getting rejected — it's educational |
| Sat | I finally understand why I keep getting friend-zoned. The AI showed me. | Find your pattern |
| Sun | AI dating personas ranked easiest to hardest rizz level. | Which one can you beat? |
| Mon+1 | The AI pointed out I say "I" 3x more than "you" in conversations. Game changer. | See your conversation patterns |

### Week 6 — Social Proof: "Real people, real results"

| Day | Hook | CTA |
|---|---|---|
| Mon | I let my girlfriend test her skills on the AI trainer. I regretted it. | See how she did |
| Tue | Watch my progression from awkward opener to smooth first date simulation over 7 days. | Start your 7-day run |
| Wed | The AI gave my opener a 2/10. She wasn't wrong. | Get your opener rated |
| Thu | My Rizz Score before and after 30 days. With actual date receipts. | Get your baseline score |
| Fri | I'm a dating coach and this AI simulator is better than my $500 courses. | Try what I'm now recommending |
| Sat | Testing: 30 days of AI practice then going out in real life. Cringe to clean. | Start your 30-day run |
| Sun | What the AI taught me about holding attention that 5 years of dating never did. | Learn it in your first session |
| Mon+1 | I finally got the AI persona to flirt back after 3 weeks. Here's the conversation. | See if you can do it faster |

### Week 7 — Comparison: "Why this vs. alternatives"

| Day | Hook | CTA |
|---|---|---|
| Mon | POV: You spent $100 on a dating coach vs $19 on AI rizz training. The math. | Run the math yourself |
| Tue | Dating apps should require a Rizz Score certification before profile creation. | Get certified first |
| Wed | The hardest dating scenario I've ever faced... with an AI. | Can you handle it? |
| Thu | Warning: This AI dating trainer is dangerously addictive. | Don't say I didn't warn you |
| Fri | Character.AI will never reject you. This one will. That's the whole point. | Practice getting rejected safely |
| Sat | Duolingo for dating is already built. Nobody's talking about it. | Try it before everyone else does |
| Sun | POV: First session. The AI's first response to my opener. Brutal. | Start brutal |
| Mon+1 | I asked 20 guys what they'd pay for a personal dating coach. Then showed them this. | Their reaction |

### Week 8 — Conversion: "Sign up now"

| Day | Hook | CTA |
|---|---|---|
| Mon | Free vs paid Rizz training: what you actually get at each level. | Start free |
| Tue | 10 things the AI scored me on after one conversation. I only knew about 3. | See your full report |
| Wed | POV: You complete the 10-session free trial and your Rizz Score hits 60. | Start the trial |
| Thu | The 3 conversation patterns the AI catches that every guy does wrong. | Find out which ones you do |
| Fri | I ran the same opener on 5 different AI personas. The results were not the same. | Test your opener |
| Sat | Before you go on your next date, do this for 20 minutes. | The 20-minute prep |
| Sun | 30-day results thread: everyone who started the rizz training 4 weeks ago. | Join the next cohort |
| Mon+1 | The one thing the AI told me to stop doing that I still do on every date. | Find your one thing |

---

## Weeks 9–13: Scale

### Weekly Metric Targets

| Week | DAU | D7 Retention | MRR | Notes |
|---|---|---|---|---|
| Week 9 | 400 | 28% | $4,800 | TikTok content compounding; 250 paying subscribers |
| Week 10 | 700 | 31% | $8,400 | Influencer reviews (50K–500K tier) going live |
| Week 11 | 1,200 | 33% | $14,400 | First Reddit seeding posts in r/seduction + r/dating_advice |
| Week 12 | 2,000 | 35% | $24,000 | V2 personas (10 total) shipped; adaptive difficulty live |
| Week 13 | 3,200 | 38% | $38,400 | Weekly pattern recognition report live; leaderboard shipped |

D7 retention is the single most important number through Week 13. Every product decision that does not directly move D7 retention is deprioritized. A product with 38% D7 retention and 3,200 DAU is fundable; the same DAU with 20% D7 retention is not.

MRR targets assume a 60/30/10 split across Starter ($12), Premium ($24), and Elite ($49) tiers, with a 4–5% monthly churn rate. If churn exceeds 6% in any single week, freeze all new feature work and run user interviews for 48 hours.

### First 3 Hires

**Hire 1: Full-Stack Engineer — Trigger: $15,000 MRR**

Focus 100% on shipping V2: 10 AI personas, adaptive difficulty engine, conversation replay with annotation overlays, and Pinecone semantic search integration. Persona and scoring prompt engineering is the core moat — this hire must understand AI system prompt design, not just TypeScript.

Compensation: $8,000–$10,000/month contract → full-time at $120,000–$140,000/year + 0.75–1.5% equity.

**Hire 2: Content Creator / Growth — Trigger: $25,000 MRR**

Owns the TikTok account end-to-end: shoots, edits, posts, and responds to comments. Must have prior experience building a personal account past 10,000 followers through original content — not reposts.

Compensation: $60,000–$75,000/year + performance bonus tied to monthly signups attributed to TikTok traffic.

**Hire 3: Head of B2B / Partnerships — Trigger: $50,000 MRR**

Owns the therapist licensing channel ($500/seat/month white-label) and dating/lifestyle influencer partnerships above 500K followers. This role takes 3–6 months to generate revenue — hire early relative to the trigger to allow time for the sales cycle.

Compensation: $80,000–$100,000/year base + 8% commission on closed ARR.

### Fundraise Trigger Conditions

**Seed Round** — raise at these conditions, not before:
- $30,000 MRR with three consecutive months of less than 5% MoM churn
- D7 retention at or above 35% for four consecutive weeks
- At least one B2B therapist licensing pilot signed (even at a discounted pilot rate)
- TikTok channel at 25,000+ followers with at least one organic video above 500,000 views

Target: $1.5M–$3M pre-seed or seed at a $10M–$15M post-money cap. Use seed capital to hire the first engineer and fund 6–8 months of paid TikTok amplification on top of the organic channel.

**Series A** — 12–18 months out:
- $300,000 MRR ($3.6M ARR run rate) with D30 retention above 20%
- B2B channel generating at least $50,000 MRR independently
- Clear evidence that the Rizz Score dataset is training a proprietary scoring model that outperforms baseline GPT-4o-mini
- V3 voice mode in closed beta with measurable engagement uplift over text-only sessions

Target: $8M–$12M at a $40M–$60M post-money valuation. The Series A narrative is not "dating app" — it is "behavioral AI training platform with proven consumer retention and an emerging B2B clinical channel."
