# Unit economics

All numbers are assumptions. They're rough on purpose, and every one is stated so it can be challenged.

## What a converted customer is worth to Meterline

- Typical customer: a startup spending **$15,000/month** on LLM APIs.
- Meterline sells committed capacity at 20% off list. If Meterline buys capacity at about 30% off list, its **gross margin is about 10% of list spend**, roughly **$1,500/month**, or **$18,000/year**.
- Routing gateway fee: assume **$500/month** on top. That's high-margin software.
- Contract: 12 months, 80% renewal.
- **First-year gross profit per customer: about $24,000.** Lifetime value over 2.5 years at 80% retention: about **$50,000**.

## Customer acquisition cost by channel (from GTM.md)

| Channel | Cost | Reports | Calls | Customers | CAC |
|---|---|---|---|---|---|
| Show HN / Reddit / Discord (organic) | ~20 hours of founder time ≈ $1,000 | 400 | 8 | 1 | ~$1,000 |
| Price-change posts | ~4 h/week ≈ $800/month | 150/month | 3 | 0.5 | ~$1,600 |
| Shared report links (growth loop) | ~$0 marginal | 100/month | 2 | 0.3 | ~$0 marginal |
| Founder outreach (DMs, bill reviews) | 15 h/month ≈ $750 | 30 | 6 | 1 | ~$750 |
| "State of LLM spend" report (Meterline only) | ~$3,000 per edition | 600 | 12 | 2 | ~$1,500 |

Time is valued at $50/hour. Even the worst channel has a CAC under 10% of first-year gross profit.

## Conversion rates needed

Funnel: **report → email → call booked → paying customer**.

- Only high-savings reports (more than $1,000/month) get the call offer. Assume 20% of reports qualify.
- Needed: 3% of all reports book a call (15% of qualifying reports), and 20% of calls convert to paying customers.
- So **1 customer per ~170 reports**. At a $1,000 blended CAC, each report needs to cost less than about $6 to acquire. For organic traffic it's close to $0, so this is profitable even if call-to-customer conversion is half that (10%).

## What would have to be true for $1M ARR in 18 months

- ARR per customer: $15k × 12 × 10% margin = $18k, plus $6k gateway fee = **$24k ARR**.
- $1M ÷ $24k ≈ **42 customers** live at month 18.
- With 20% annual churn, sign about **48 customers** over 18 months, or **about 2.7 a month**.
- At 1 customer per 170 reports, that's about **460 reports a month**, roughly **15 a day**. With a 30% visitor-to-report rate, that's about **50 visitors a day**.
- So what has to be true: (1) about 1,500 qualified visitors a month, which price-change posts and the shared-report loop can plausibly deliver, (2) the average customer really spends around $15k/month, and (3) Meterline can buy capacity at about 30% off list. Assumption (3) is the riskiest. If the margin is 5% instead of 10%, Meterline needs about 70 customers and the growth loop has to work twice as hard.
