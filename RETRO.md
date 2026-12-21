# Retro

## 1. The hardest bug I hit, and how I found it

The hardest bug was in the engine's numbers on Day 1, not in a crash. Pricing each lever separately against the original workload and adding the results overstates the savings. The clearest case is caching: it was being priced on the current model's cache rates, which is the very model the report tells the user to drop. That saving disappears the moment they switch. The "lever savings add up exactly to current minus optimised" test pins this down: with independent pricing, the sum of the levers can't match the end-to-end cost.

The fix was structural. The engine now keeps a pricing state (the model mix, caching on or off, batching on or off) and applies the levers in a fixed order: downgrade, routing, caching, batch, committed. Each step records the cost after it is applied, and its saving is the difference from the step before. The lever savings then add up exactly to current minus optimised cost. I wrote a test for exactly that property ("never double-counts"), and a second one that checks caching is priced on the recommended model.

A smaller one on Day 6: CI-style lint suddenly reported 35 errors, all `no-undef` for `history` and `location`, at line 39, column 693. No source file has a line that long. It was ESLint linting the minified bundle in `docs/app.js`. Adding `docs` to the ignore list fixed it.

## 2. A decision I reversed during the week, and what changed my mind

The Day 1 plan was Next.js on Vercel: server routes for the LLM intake and the lead form, Supabase for storage, Resend for email, and a dynamic OG image route. That's the right architecture for the full brief, and it's still what I'd build next.

I reversed it on Day 6 for a static vanilla-TypeScript page on GitHub Pages. What changed my mind was time, plainly. I lost four days to travel, and on the last evening there was no way to set up and test a database, an email provider, an LLM key with a spend cap, and a serverless deployment properly. A half-configured backend that fails in front of a reviewer is worse than a smaller, honest scope that works.

Keeping the engine and validator as framework-free modules made the reversal cheap: the static page only imports them. Moving to Next.js later means adding API routes and a report table, not rewriting the logic. The cost of the reversal is real, though. Without a server there's no dynamic OG image and no stored report IDs, which are part of the growth loop the brief cares about.

## 3. How my intake prompt evolved

It didn't, because the intake isn't built. I don't have a broken input and a fix to show, and inventing one would be worse than admitting it.

What exists is the half of the feature I think matters most: the validator that any LLM output would have to pass (`parseWorkloadLines`). Its tests are modelled on the failures I'd expect from an LLM. One is a hallucinated model ID like "gpt-4o", which is rejected rather than quietly mapped to something. Others are "60" returned instead of 0.6 for a share, volumes returned as strings like "40k", and the wrong top-level shape. The planned prompt in PROMPTS.md gives the model a closed list of model IDs plus `null`, and an `inferred` list, so uncertain fields are highlighted for the user instead of hidden.

The first real test I would run is the brief's own example: "support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets". I expect "GPT-4-class" to be the hard part, because no current model has that ID, so the prompt has to return `null` and make the user choose.

## 4. How I used AI coding tools

I used an AI coding assistant (Claude) heavily. It helped draft the engine, the tests, the page, and the first drafts of these documents. I directed the work and the decisions: what to build, the lever order, cutting scope on Day 6, and being honest about what's missing.

What I didn't trust it with:
- **Prices.** Every price in `pricing.ts` was checked against the provider's official page and written into PRICING_SOURCES.md with a date.
- **Customer conversations.** No tool can stand in for talking to a real person. That file is empty rather than generated.
- **Claims about what works.** The README's status note and BUILD_LOG.md list exactly what's built.

A time it was wrong and I caught it: the Day 1 tier table, written with AI help, put every provider's flagship in tier 1 for every task. On a test workload, the engine then recommended replacing Claude Opus with DeepSeek V4 Pro for a "must stay frontier" agentic job, just because it was cheaper. Leaderboards don't support DeepSeek V4 Pro being frontier for agentic coding, and nobody managing a real budget would accept that swap. I flagged it in the Day 1 log and fixed it on Day 6 with an override that puts DeepSeek V4 Pro in tier 2 for code and agentic work, alongside Mistral Large 4 and Qwen4 Max. MODEL_TIERS.md has the reasoning.

## 5. Self-rating

- **Discipline: 2/10.** I worked on Day 1 and Day 6 only, and the git history shows it.
- **Code quality: 7/10.** The engine is pure, typed and tested, and the lever logic is structured so double-counting can't happen, but the UI is one large file with string templates.
- **Design sense: 6/10.** The report is clean and readable on mobile, but it's plain and doesn't have a shareable visual (OG image).
- **Problem-solving: 6/10.** The lever-ordering fix and the validator-first approach to AI are sound, but I left the hardest parts (intake, backend) unbuilt.
- **Product thinking: 6/10.** The GTM, unit economics and metrics are concrete, and the honest "already efficient" state is the right call, but without real customer conversations my product decisions aren't grounded in user evidence.

Overall, the parts I did build are the parts I'd defend in an interview: the deterministic engine, the tests around it, and the honest handling of what's missing. The gap is effort across the week, not understanding of the problem.
