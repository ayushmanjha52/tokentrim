# Metrics

## North Star: qualified reports per week

A **qualified report** is a completed report showing at least $1,000/month in potential savings. That's the moment the tool has created value for the user (a number they can act on) and for Meterline (a team big and inefficient enough to sell to).

People use a cost calculator a few times a year at most: when the bill jumps, at budget time, or when prices change. So daily or weekly active users would measure the wrong thing. What matters is how many teams with real money on the table get a credible answer. Counting all reports would reward hobby projects spending $30/month, so the North Star counts qualified reports only.

## Three input metrics

1. **Report completion rate:** visitors who reach a report ÷ unique visitors. This measures whether the form is easy enough. The plain-English intake exists to move this number.
2. **Share rate:** reports whose link is opened by someone else ÷ reports. This is the growth loop. Every shared report is a free acquisition.
3. **Call-booking rate on qualified reports:** calls booked ÷ qualified reports. This measures whether the report is trusted enough to act on.

## What I'd instrument first

1. Funnel events with no personal data: `page_view` → `first_field_edit` → `report_rendered` (with a savings band) → `share_link_copied` → `email_submitted` → `call_booked`.
2. Which field users abandon on, or edit most often (token counts are the suspected hardest).
3. The savings band and task type of each report, so we know which workloads the tool serves best.

I'd use a privacy-friendly analytics tool (e.g. Plausible) with custom events. No cookies are needed for this.

## What number would make me change direction

- **Report completion below 15% after 500 visitors:** the form is too hard. Pause everything else and ship the plain-English intake and the usage-CSV import.
- **Fewer than 1 in 10 reports qualified after 300 reports:** the audience is too small-spend. Move distribution away from hobbyist communities toward founder and engineering-leader channels.
- **Call-booking rate under 2% of qualified reports:** people don't trust the numbers. Invest in evidence (sources inline, a "spot-check with your real prompt" feature) before more traffic.
