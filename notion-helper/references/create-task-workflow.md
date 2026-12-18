# Create Task Workflow

Read this when creating a new task or follow-up page in one of Shaw's main databases. Most
requests are "add a task for X on [date]" or "create a FU for [person] [when]."

## Title

Titles are short and action-first. Sample recent rows of the same type and mirror them — Shaw's
patterns drift, so the most recent examples win. A follow-up is `FU - <First Name>`: "remind me
to follow up with [Person 3] tomorrow" becomes `FU - [Person 3]`, not "Reminder: Follow up with [Person 3]
tomorrow."

## Duplicate check

Before creating, check the target database for a likely duplicate. Use `notion-query-data-sources`
— either a SQL query on the data source filtering `date("date:Date:start")` to the relevant range
(cheapest for a date-targeted check), or view mode (`{"mode": "view", "view_url": ...}`) with the
database's default (full-scan) view URL below:

| DB | View URL |
|---|---|
| ABA | `https://www.notion.so/[page-id]?v=[page-id]` |
| ABA Trainings | `https://www.notion.so/[page-id]?v=[page-id]` |
| ABA Calls | `https://www.notion.so/[page-id]?v=[page-id]` |
| ABN | `https://www.notion.so/[page-id]?v=[page-id]` |
| LFC | `https://www.notion.so/[page-id]?v=[page-id]` |
| SFC | `https://www.notion.so/[page-id]?v=[page-id]` |

If a page with the same (or very similar) title and date already exists, stop and tell Shaw —
don't auto-create. Example: if `FU - [Person 2]` already exists for `2026-04-17`, surface that and ask
if he wants to update it, create anyway, or skip.

## Body

Default body: **just a link to the most relevant call/session page**. Shaw's preference is
minimal body content; he adds more himself when needed. If there are multiple clearly relevant
pages (e.g., a CRM entry AND a recent call), link both.

Body format (keep it minimal):

```
<mention url="https://www.notion.so/<call-or-session-page-id>"/>
```

Or, if two pages are clearly relevant:

```
Call: <mention url="https://www.notion.so/<call-page-id>"/>
CRM: <mention url="https://www.notion.so/<crm-page-id>"/>
```

Do NOT add agendas, next steps, context sections, or other prose unless Shaw explicitly asks
for them. The call/session page already has that detail — linking is enough.

## Icon

Which icon a page gets is in SKILL.md → Rules and Preferences. Pass each emoji in its canonical
form — `⭕` (U+2B55), `⭐` (U+2B50), `✅` (U+2705) are bare; `✍️` (U+270D U+FE0F) and `✉️`
(U+2709 U+FE0F) carry a variation selector and Notion accepts them that way. Don't add a
selector to one that lacks it or strip one that has it — copy the character as written here.
