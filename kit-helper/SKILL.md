---
name: "kit-helper"
description: "Work Shaw's Kit (ConvertKit) account — the Kit connector, the Kit web app, and billing. Load before any Kit read or write: subscriber, tag, or segment queries; list cleanups and pruning; bulk tagging or unsubscribing; exports; broadcast stats; plan or billing questions. Triggers include \"check Kit\", \"who's on the list\", \"prune my list\", \"clean up Kit\", \"export the subscribers\", \"tag these people\", \"how much is Kit costing me\". Skills that touch Kit (newsletter-writer, outreach, campaign-retrospective) own what to do; this skill owns how Kit behaves."
---

# Kit Helper

Kit holds Shaw's newsletter list (ABN). This skill is the mechanics: which surface does which job, where reads mislead, and the safe route for bulk changes. What to send, who to target, and why belong to the calling skill.

## Which surface for which job

- **Connector (API)** — reads, counts, engagement queries (`filter_subscribers` with open/click/date thresholds), and small writes (`bulk_tag_subscribers` takes up to 100 per call).
- **Web app** — anything bulk or destructive: unsubscribing, tagging thousands, exports, building segments. The API can't exclude (no negation in filters) and unsubscribes one subscriber per call. Kit is signed in on Shaw's Chrome, not the built-in browser.
- **Broadcasts are never created through the connector** — its HTML lands in Kit with broken formatting. Shaw pastes copy into Kit's editor himself.

## Where reads mislead

- **A/B broadcasts:** the top-level `subject` and `preview_text` go stale (the preview can carry a leftover from an earlier send). Read each variant from `ab_test.variants`.
- **Tag reads lag writes by minutes.** `list_subscribers_for_tag` and tag filters in `filter_subscribers` return stale counts (often 0) right after tagging. Confirm a tagging with `list_tags_for_a_subscriber` on the record itself, or wait before counting.
- **Tag reads return only active subscribers**, so someone who unsubscribed is indistinguishable from someone never tagged. Check with `list_subscribers` (`status: all`) before calling a person missed, and never re-add a `cancelled` one.
- **"Came from this form" has two definitions.** The API's `attribution` filter is first-touch source; a segment's "Subscribed to form" is anyone who ever submitted it. On a popular lead magnet they differ by hundreds. Decide which question you're answering, and build any keep or exclude list against the same definition you'll act on.
- **A filter key the API doesn't support is ignored silently**, not rejected, so the count comes back unfiltered. If a narrowed query returns the same total as the broad one, the narrowing didn't apply.

## Targeting and bulk changes

Broadcast targeting accepts tags and segments only — no raw email lists or signup dates. To reach an arbitrary subset, create a temporary tag, apply it, target it, delete it after.

For a bulk change that has exceptions (prune everyone in X except Y):

1. Tag the people to protect. Small sets via the API; large ones by building a segment of them in the web app, then select all → Add Tag. The segment builder's tag/form picker has "Select all" for search results, which grabs a tag family (e.g. every `ABA:*` tag) in one filter.
2. Build the action segment: an include group (matching any) plus a second group set to **none** that holds the protect tag.
3. Filter the subscriber list to that segment with Status = Confirmed, and read the "Select all N" count. Reconcile it against your expected number before going further — a gap usually means a definition mismatch (see forms above), not noise.
4. Spot-check one known keeper (should be absent) and one known cut (should be present).
5. Export, then act. Bulk unsubscribe asks you to type "DO IT"; there's no bulk resubscribe, so this step is the commit.

## Exports

Bulk actions → Export. The file is announced in Kit's Notifications (sidebar bell); its Download saves to Shaw's Downloads folder with a numeric filename, so rename it descriptively. Columns include status, tags, signup date, referrer, and UTMs, but no engagement or form data — those come from the API.

## Billing

- Kit bills on unique **active** subscribers. Unsubscribed people don't count; cold people who are still subscribed do.
- Crossing a tier limit upgrades automatically. Dropping below one doesn't: on the Creator plan, Shaw asks support (in-app chat or help@kit.com) to move down. Refunds cover only payments from the last 30 days, so a downgrade request should land before the renewal date.
- The Billing page (Settings → Billing, `app.kit.com/account_settings/billing`) shows the plan, tier, live count, and renewal date. Kit's public pricing page lists only the smallest tier, so confirm other tier prices there or with support rather than from third-party sites, which disagree.
