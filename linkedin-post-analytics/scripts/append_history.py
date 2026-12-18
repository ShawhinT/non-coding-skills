#!/usr/bin/env python3
"""
Add one weekly pull to the LinkedIn split dashboard's history file.

    python3 append_history.py history.csv posts.json PULLED_ON out.csv

history.csv  the dashboard's current history file (read back from the artifact)
posts.json   this week's feed rows, as scrape-feed-api.js leaves them on window.__feed,
             each with a short `title` and its `repurposed` status (No, YTC, ABN, ABN/YTC)
PULLED_ON    Shaw's local date of the pull (YYYY-MM-DD); the window is the 28 days ending it

Rows already in the file for PULLED_ON are replaced, so a rerun the same day is safe.
A post's `repurposed` status is a current fact about the post, so it is updated on every
row that post has in the history; its metrics in earlier weeks stay frozen as pulled.

COLUMNS is the schema the dashboard reads. Never rename or reorder a column: the page
and any later move to a real database depend on these names.
"""
import csv, datetime as dt, json, statistics, sys

COLUMNS = ['pulled_on', 'window_start', 'window_end', 'backfilled', 'id', 'date', 'title', 'url',
           'format', 'poll_votes', 'impressions', 'reactions', 'comments', 'shares',
           'interactions', 'eng_rate', 'repurposed']


def main():
    if len(sys.argv) != 5:
        sys.exit('usage: append_history.py history.csv posts.json PULLED_ON out.csv')
    hist_path, posts_path, pulled_on, out_path = sys.argv[1:]
    end = dt.date.fromisoformat(pulled_on)
    start = end - dt.timedelta(days=27)
    history = list(csv.DictReader(open(hist_path, newline='')))
    if history and list(history[0].keys()) != COLUMNS:
        sys.exit(f'history columns differ from the schema: {list(history[0].keys())}')
    posts = json.load(open(posts_path))
    missing = [p['id'] for p in posts if not p.get('title') or not p.get('repurposed')]
    if missing:
        sys.exit(f'posts without a title or repurposed status: {missing}')

    new = []
    for p in posts:
        if not (start.isoformat() <= p['date'] <= end.isoformat()):
            continue
        im = int(p['im'])
        eng = int(p.get('re') or 0) + int(p.get('co') or 0) + int(p.get('sh') or 0)
        new.append({
            'pulled_on': pulled_on, 'window_start': start.isoformat(), 'window_end': end.isoformat(),
            'backfilled': 'no', 'id': p['id'], 'date': p['date'], 'title': p['title'],
            'url': f"https://www.linkedin.com/feed/update/urn:li:activity:{p['id']}/",
            'format': p.get('media', 'text'), 'poll_votes': p.get('votes') or '',
            'impressions': im, 'reactions': int(p.get('re') or 0), 'comments': int(p.get('co') or 0),
            'shares': int(p.get('sh') or 0), 'interactions': eng,
            'eng_rate': round(eng / im * 100, 2) if im else 0.0, 'repurposed': p['repurposed'],
        })
    if not new:
        sys.exit('no posts fall inside the window; nothing written')

    status = {r['id']: r['repurposed'] for r in new}
    kept = [r for r in history if r['pulled_on'] != pulled_on]
    for r in kept:
        if r['id'] in status:
            r['repurposed'] = status[r['id']]
    rows = sorted(kept + new, key=lambda r: (r['pulled_on'], r['date'], r['id']))
    with open(out_path, 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=COLUMNS)
        w.writeheader()
        w.writerows(rows)

    # Print the numbers the dashboard will show for this week, as the sanity check.
    rates = sorted((r['eng_rate'] for r in new), reverse=True)
    half = len(new) // 2
    weeks = sorted({r['pulled_on'] for r in rows})
    print(json.dumps({
        'week': pulled_on, 'window': [start.isoformat(), end.isoformat()], 'posts': len(new),
        'total_impressions': sum(r['impressions'] for r in new),
        'median_rate': round(statistics.median(rates), 2),
        'median_reach': statistics.median(r['impressions'] for r in new),
        'top_half_avg_rate': round(sum(rates[:half]) / half, 2) if half else None,
        'weeks_in_history': len(weeks), 'rows': len(rows),
    }, indent=1))


if __name__ == '__main__':
    main()
