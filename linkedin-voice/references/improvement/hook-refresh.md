# Hook bank refresh: keeping the borrowed hooks current

Part 2 of `hook-bank.md` goes stale on its own. A format that wins gets copied within weeks, and an undated entry can't show its age. This loop replaces old entries with what is working now. Run it when Shaw asks to refresh the hook bank or to study what's working for other creators.

## 1. Research in parallel
Run three subagents at once, in the background. Each returns 10–15 fill-in-the-blank templates. Every template comes with a real example hook, its engagement, the post date, and the source URL.
- **Named creators Shaw studies.** Matt Gray to start. Ask whether to add others.
- **Viral business posts:** founders, leadership, hiring, B2B. This is where Shaw's buyers are.
- **Viral AI/tech posts.** Note which reach business leaders and which reach only builders.

Optionally, run a fourth pass over Shaw's own top posts since the last refresh (`linkedin-post-analytics`) to refresh Part 1.

## 2. What the agents need to know
- **Sources.** LinkedIn blocks direct fetches. These worked in Nov 2026:
  - bestlinkedinposts.com, a public mirror of about 50 large creators, with per-creator and per-year pages
  - CaptureFlow playbooks
  - MagicPost and ViralBrain creator profiles
  - Chime breakdowns on dev.to

  Skip a blocked source instead of retrying it.
- **Dates.** Date a post by decoding the activity ID in its URL: `activity_id >> 22` gives milliseconds since the Unix epoch.
- **Engagement.** Judge a hook by reactions and reposts. DM-keyword and comment-to-get CTAs inflate comment counts.
- **Missing data.** An engagement number nobody found stays "unknown". A hook known only from a URL slug gets labeled as such.

## 3. Merge and propose
- **Swap, don't append.** A new entry replaces the weakest or oldest one, so Part 2 stays at about 15. Every entry carries author, month and year, and reactions / comments / reposts.
- **Rank by audience.** A format Shaw's buyers respond to (decisions, headcount, money, hiring) outranks one that only reaches builders.
- **"Your version" lines.** Give each mechanism new to the bank a "Your version" line built on something Shaw has actually said or done (Hook Principle 8).
- **Approval.** Propose the swaps through `skill-updater`, like any other change.
