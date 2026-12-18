# Reading threads the Gmail MCP can't see

Last resort only. If the CRM notes (or any other source) reference an email exchange but `search_threads` in the right account's connector comes back empty, fall back to Claude in Chrome:

1. Open Gmail at `https://mail.google.com/mail/u/2/#search/<keyword>` for the non-ABA business account (`shawhintalebi@gmail.com`), or `u/1` for the ABA business account. Pick the account based on where the thread should live (contact form → `u/2`; ABA outbound sales → `u/1`).
2. Read the results list with `javascript_tool` — not `get_page_text`. See below.
3. Click into the thread you want.
4. *Now* `get_page_text` works: an opened thread renders inline, so one call returns the whole body.
5. Treat what you read like normal email context: extract goals, asks, pain points, then move on.

**A results list and an opened thread need different tools.** `get_page_text` targets article-like content — which an opened thread is and a results list isn't. The list is a virtualized grid, so text extraction returns a few lines of chrome (`1–40 of 40`, `Conversations`) and not one actual row. `read_page` does see the rows, but Gmail's label sidebar dominates the accessibility tree and burns ~13k characters before the first result. Pull the rows as structured data instead:

```js
Array.from(document.querySelectorAll('tr.zA')).map(r => ({
  from: r.querySelector('.yW span[email]')?.getAttribute('email') || '',
  name: r.querySelector('.yW span')?.innerText || '',
  subj: r.querySelector('.bog')?.innerText || '',
  snip: (r.querySelector('.y2')?.innerText || '').slice(0, 150),
  date: r.querySelector('.xW span')?.getAttribute('title') || '',
  labels: Array.from(r.querySelectorAll('.av,.at')).map(e => e.innerText).join('|')
}))
```

`tr.zA` is one conversation row. The `labels` field is the quiet win — it surfaces Shaw's own filing (`stv/lead connections`, `stv/networking`, `stv/collabs/*`), which often says what a relationship *is* faster than reading any single thread in it. This also scales: one call returns 40 rows of sender, subject, snippet, date, and labels, which is usually enough to decide what's worth opening at all.

Reach for this only when the MCP comes back empty for a thread that other evidence says exists. The MCP is faster and quieter for everything else.
