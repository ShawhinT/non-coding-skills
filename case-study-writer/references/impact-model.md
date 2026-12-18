# Impact model

## Wins inventory

One row per win: person, role/team, what they built or now do, before → after, frequency (and
whether stated or assumed), evidence (own words verified / quote not re-checked / Shaw's notes only),
attribution (direct = built in an ABA session or follow-up; indirect = self-built after training;
unclear), category, low/base/high hours and dollars, source link. Save it in the client's folder
(its `analysis/` area when the repo has one) with the script that turns hours into dollars. Every
hour, dollar, and headline figure in the doc comes out of that script, so a client exec asking where
a number came from gets an answer.

## Two categories

- **Cost savings**: existing work done faster. Hours saved per year × loaded rate.
- **Expansion**: work the team always wanted but never had time to do (e.g. answering ~[N] client
  feature requests a quarter). Value at replacement cost: hours it would take an analyst by hand ×
  the IC rate. Revenue effects (retention, pipeline) are named but not counted.

Faster versions of work that was already happening (prospecting, outreach, research) are cost
savings, not expansion, even when they let someone do more of it.

## Rates

Fully loaded hourly cost = salary × 1.35 ÷ 2,080 (midpoint of the 1.3–1.4x US SaaS benefits multiplier):

| Level | Salary | Loaded rate |
|---|---|---|
| IC / analyst | $95K | ~$62/h |
| Manager / senior IC | $140K | ~$91/h |
| Director / Head of | $190K | ~$123/h |
| VP / C-level | $260K | ~$169/h |

Use 46 working weeks a year.

## Rules

- Value only wins with a stated before/after and a frequency you can justify; mark assumed ones.
- Give low/base/high and say which wins drive most of the total. Two wins usually do; their frequency
  assumptions are the questions to send Shaw.
- Haircut or drop wins with weak attribution or single-speaker ambiguity; don't let one shaky row sit
  in the top five.
- Report the headline as a floor ("at least $X, from just N of M documented wins").
- Top-down cross-check: daily users × published hours saved per AI user per week (St. Louis Fed ~2.2)
  × 46 × manager rate. Use it in the iceberg paragraph with a reference, never as the headline.
- Keep ABA fees and the client's financials out of the doc.
