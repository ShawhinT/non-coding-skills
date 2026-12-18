# Screening Registrations

How to decide who gets a seat at a Claude SMB workshop. These events are free and every attendee gets a Claude Max code, so they draw people who want the code, not the workshop. A seat that goes to them is a seat a local business leader didn't get. The guest data needed for every check below is in the admin API (`guest-list.md`): registration answers, `geo_city`/`geo_country` (where they signed up from), `linkedin_handle` when they gave one, and each guest's status across all of Shaw's events.

## Verify before recommending

Registration answers are self-reported, so look each person up before recommending: their LinkedIn profile (current role, employer, location, connection degree) and their company. A business email on a company domain names the company: open its website and find its LinkedIn company page, and report what the business is and its size (or that the site is parked or doesn't load). An operating business is strong evidence of a real person.

The form and LinkedIn often describe different parts of someone's life — a side business, a nonprofit, a past employer, a job they just left — so a difference between them is normal, not a signal. Report what each source shows and never claim a profile isn't theirs; you can't know that. What LinkedIn settles is whether this is a real person with a presence in Texas. A parked domain fits a business that's days old, so on its own it's a question, not a signal.

A Texas signup you can't verify is still ranked, on what the form claims, and labeled unverified. A credible form answer (a leadership seat at a 10–200-person company) or arrival through one of Shaw's own campaign links counts toward admitting.

Check whether Shaw already knows them: the campaign's outreach tracker, the Friends database, the CRM (Active Leads, Clients), and a 1st-degree LinkedIn connection. Anyone he knows gets flagged as such, leaning admit.

## Three buckets

The workshop is for small-to-medium businesses, so seats go first to the people who run them. Real people at large companies aren't the audience: Shaw holds them and fills leftover seats as the event gets close, ranking leaders and managers ahead of individual contributors. Highly technical, AI-fluent people get less from the room.

- **Admit:** someone Shaw knows, or anyone whose fit clears about 18 at a company of 10+ people with a Texas presence. Fit is seat × size × company type × geography, scored with `linkedin-audience`'s `scripts/score.js`. Size counts most, so an individual contributor at a 30–500-person company can clear the bar while the founder of a 3-person shop won't. Put "fit ~N" and the company's LinkedIn headcount in each call, and say why in a few words.
- **Spam:** recommend declining, using the signals below. Say which signals.
- **Decline (student):** a student who doesn't also work at or run a company under 200 people. Recommend declining, and say it's a student call, not spam. A student who works at an SMB is screened under that role instead.
- **Shaw's call:** everyone else — people at large companies (note leader/manager vs. individual contributor), founders or owners of companies under 10, technical folks, and anyone you couldn't verify who signed up from Texas. The table already carries the facts (role, employer, size, location, how Shaw knows them). Don't recommend declining anyone in this bucket; that decision is Shaw's.

Waitlist and Pending approval are one queue for screening: rank them together, and when Shaw asks about either, answer from both.

Name each guest exactly as Luma displays them, with any name taken from their email or LinkedIn in parentheses, since the display name is what Shaw searches for.

## Spam signals

No presence in Texas is spam on its own. Any other signal alone is a flag; two or more together is spam.

- **Already got a Max code at another workshop**, or emails asking where their code is. Anthropic issues one code per person, so this person is collecting codes across trainers.
- **The same person under several emails or accounts** (same company domain, the same Claude account email, a Claude account on a domain another flagged guest uses).
- **Skipped a past workshop and registered again.**
- **No presence in Texas** — decisive on its own. Presence means a Texas LinkedIn location or a company with a Texas site (a large employer with a DFW office counts when the form says the company is in Texas). Where they signed up from never settles it either way: an out-of-state signup is often travel or a VPN, and a Texas signup doesn't establish presence when LinkedIn and the company are both elsewhere. Someone you can't find on LinkedIn who signed up from outside Texas has no presence to show.
- **An email that's a string of numbers**, or answers that contradict each other across registrations.

Where they found the event shifts the odds either way, so weigh it alongside the signals rather than as one. A guest's `utm_source` that matches one of the campaign's own links (the UTM Tracker on the campaign hub, including venue and partner QR codes) means they reached the event through Shaw's network, which makes spam less likely and counts toward admitting. No tag means they came from the Claude workshop page or Luma's own listings, where most code-collectors find the event, so the odds are slightly higher. An untracked third-party referrer (like chatgpt.com) leans higher still.

## What to change, and how

- **Approved guest who is spam:** set them to Not Going with **Notify Guest unchecked**. An email only invites a reply asking why.
- **Pending guests:** recommend only. Shaw admits, declines and makes his calls himself unless he approves a batch.
