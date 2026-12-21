# Go-to-market

## Target user

**The founding engineer or first engineering lead at a seed to Series A startup (5–40 people) whose product runs on an LLM API, with a bill between $2,000 and $30,000 a month.** They chose a model in a hackathon week, shipped, and haven't revisited it since. Finance now forwards them the OpenAI or Anthropic invoice with a question mark. They own the code and the bill, but they have no time to benchmark alternatives.

Second user: the **CTO or technical co-founder** at the same stage, who sees the bill in the monthly burn review.

## The moment they need this

The trigger is a specific event: the monthly invoice lands 30–50% higher than last month, a usage alert fires, or an investor asks about gross margin. They search for things like "openai api cost too high", "cheaper alternative to gpt for classification", "claude prompt caching savings", "llm cost calculator" and "batch api 50% discount worth it". TokenTrim should answer that search in under two minutes, with numbers for their own workload and no login.

## Where they spend time online

- **Hacker News**: Show HN, and the comment threads under every model or price launch.
- **r/LocalLLaMA, r/OpenAI, r/ClaudeAI, r/LangChain**: cost threads come up weekly.
- **Discord servers**: Latent Space, the LangChain and LlamaIndex servers, and Vercel's AI SDK community.
- **Newsletters**: Latent Space, The Batch, Ben's Bites, TLDR AI.
- **X**: the people who post model price comparisons and "we cut our bill by X%" threads, plus the official provider accounts announcing price changes.
- **Indie Hackers** and the YC Startup School forum, for bootstrapped and early founders.

## First 100 users in 30 days, no paid budget

1. **Week 1: launch where the search happens.** Post on Show HN with an honest title ("I built a calculator that tells you what your LLM bill should be"). Seed the comments with a real worked example. Post the same example on r/LocalLLaMA and r/OpenAI as a write-up, not an ad. Target: 40 users.
2. **Week 2: price-change hijacking.** Every time a provider changes prices, post a "here's what this means for a typical support bot or RAG app" breakdown within hours, using a TokenTrim share link. Price changes happen several times a month, and each one is a timely reason to post. Target: 30 users.
3. **Week 3: the shareable report as the loop.** Ask the first users to share their (anonymous) report links. Offer a "Top 10 savings this month" page built from public reports. Target: 20 users.
4. **Week 4: direct outreach.** DM 50 founders who have publicly complained about LLM costs on X, Reddit or HN, offering a free 15-minute bill review using the tool. Target: 10 users and the first sales calls.

## A channel only Meterline could use

Meterline's routing gateway sees **anonymised, aggregate price and performance data across real workloads**. It can publish a monthly "State of LLM spend" report: the median cost per 1k requests by task type, the share of traffic on frontier models that doesn't need them, and real cache-hit rates. Each chart links to "run your own numbers in TokenTrim". No calculator built by an individual can publish that data. Gateway customers' invoices could also include a "you could save $X more, here's how" link to their own TokenTrim report.

## Good week-1 numbers

- 500 unique visitors, 150 completed reports (a 30% completion rate)
- 20 reports shared via link
- 25 emails captured (about 15% of reports)
- 3 sales calls booked from users with more than $1,000/month in potential savings
- 1 public mention by someone with an audience that we didn't ask for
