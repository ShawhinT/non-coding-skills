# Luma Guest List

Pulling the authoritative guest list for a Luma event — the "who actually registered" source of truth. What to do with it (reconciling a campaign tracker, advancing statuses) belongs to the skill that asked; this file is just the Luma mechanics.

## Fastest: Luma's admin API from the signed-in browser

From any `luma.com` page in the browser signed in as host, a same-origin-credentialed fetch returns every guest in one call — invited, going, declined — with no export step:

```js
await fetch('https://api2.luma.com/event/admin/get-guests?event_api_id=<evt-id>&pagination_limit=100', {credentials:'include'}).then(r=>r.json())
```

Each entry carries `name`, `email`, `approval_status` (`invited` = invited but not registered, `approved` = Going), `invited_at`, `registered_at`, and `registration_answers` (each question's `label` and `value` — company size, role, and the like), so screening registrants on their answers needs no export; page with `pagination_cursor` while `has_more`. `api.lu.ma` answers 401 for the same call, so use the `api2.luma.com` host. Keep the tool output small (emails + status), since a full dump of a large guest list truncates. This is the source to use when the question is *who was invited*, which the CSV and the filtered views don't answer.

**Across events** (repeat registrants, who came before): `api2.luma.com/home/get-events?period=past&pagination_limit=50` (page while `has_more`) lists every event Shaw is on; entries with `manager_info` are his. Pull `get-guests` for each and match on email. The Past tab in the UI is virtualized and won't surface older events.

## Most reliable for registrants: export the CSV

The Guests tab has an **Export** action that downloads a complete CSV — one row per registrant with `name, first_name, last_name, email, created_at, approval_status, utm_source, has_joined_event`, and more.

**Don't trust `has_joined_event`.** It is wrong in both directions. For actual attendance at an online event, reconcile against the Zoom participant export (outreach's `events/event-attendance-reconciliation.md`). At an in-person event, attendance is the door check-in: each guest from the admin API carries `checked_in_at`, set when they're scanned in. `utm_source` has its own limit: the tag travels when someone forwards the link, so it attributes the *click*, not the relationship. This is the **authoritative, complete** source and the preferred way to reconcile: it carries every registrant (no pagination cap), gives you emails for exact matching, and the `utm_source` column attributes each registration to a channel for free. When Shaw can drop the export in, use it.

Two failure modes of the in-browser methods that the CSV avoids — and why an in-browser negative is never proof someone didn't register:
- **The DOM list caps at ~50 rows.** It renders only the ~50 most-recent guests and does not load more on scroll (page height stops growing; use the admin API above instead). Fine for a spot-check of recent sign-ups, useless for a full reconcile.
- **The search box silently misses registrants.** Searching a name — or even the exact email — of someone genuinely registered can return zero results. A search miss is inconclusive, not a "no".

If the API fails too, the filtered guest view is virtualized (~10–15 rows rendered at a time): scroll its own container in small steps, accumulate emails from `innerText` across calls, exclude the host's row, and treat any negative as inconclusive.

## Calendar people (the ABA list)

Members of the ABA calendar come from the calendar admin API on `api.luma.com` (not `api2`):

```js
await fetch('https://api.luma.com/calendar/admin/get-members?calendar_api_id=[calendar-id]&pagination_limit=100&sort_column=created_at&sort_direction=desc',{credentials:'include'}).then(r=>r.json())
```

Page with `pagination_cursor` while `has_more`; each entry carries `email` and `name`. After adding people (CSV import, or Add People → Enter Manually), match the intended emails against this list. The import dialog closes without saying who landed, and a people count that went up doesn't tell you which people were added.
