// New followers for a window: the followers list, cut at a date anchor taken
// from follow notifications.
//
// Run via javascript_tool on
//   https://www.linkedin.com/mynetwork/network-manager/people-follow/followers/
//
// LinkedIn dates followers nowhere on the list, but the list itself is in
// follow order, newest first (a re-follow moves someone back to the top). What
// carries a date is the PEOPLE_FOLLOW notification: "[Person] and 9
// others followed you", batched about twice a day with a publishedAt. Its
// counts undercount the list badly (46 notified vs ~130 listed in one week),
// so they can't be summed — but the person each one names is a reliable
// marker of where that moment sits in the list. So:
//   1. page notifications back past the window's start;
//   2. take the newest follow notification published BEFORE the cutoff;
//   3. load the list until the person it names appears; everyone above them
//      followed inside the window (give or take one batch, ~half a day).
//
// Don't date followers by their connection date. It was the old method and it
// broke: someone connected in 2023 who re-followed sits at the top of the list,
// and the walk stopped after two people.
//
// Degree is not looked up here — enrich-candidates.js resolves it for
// everyone, followers included.
//
// The notifications endpoint takes a versioned decorationId that rotates. If
// every candidate version fails, open /notifications/, find the live
// voyagerIdentityDashNotificationCards request in
// performance.getEntriesByType('resource'), and set window.__NOTIF_DECO to its
// decorationId (print only that value — echoing the full URL is blocked).
//
// Set window.__WINDOW_DAYS first (default 7). Results land on window.__followers
// and in localStorage.__aba_followers. The IIFE is awaited: an un-awaited async
// IIFE serializes as {}.

await (async () => {
  const DAYS = window.__WINDOW_DAYS || 7;
  const cutoff = Date.now() - DAYS * 864e5;
  const csrf = (document.cookie.match(/JSESSIONID="?([^";]+)"?/) || [])[1];
  if (!csrf) return JSON.stringify({ error: 'No JSESSIONID cookie' });
  const H = { 'csrf-token': csrf, 'x-restli-protocol-version': '2.0.0',
              'accept': 'application/vnd.linkedin.normalized+json+2.1' };
  const norm = s => (s || '').normalize('NFKD').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();

  // 1. Follow notifications, newest first, until one predates the cutoff.
  const decos = window.__NOTIF_DECO ? [window.__NOTIF_DECO] :
    [82, 81, 80, 79, 78, 77, 76, 75].map(v =>
      'com.linkedin.voyager.dash.deco.identity.notifications.CardsCollectionWithInjectionsNoPills-' + v);
  let deco = null;
  const page = async (start) => {
    for (const d of (deco ? [deco] : decos)) {
      const r = await fetch('/voyager/api/voyagerIdentityDashNotificationCards?decorationId=' + d +
        '&count=50&q=filterVanityName&start=' + start, { headers: H, credentials: 'include' });
      if (r.ok) { deco = d; return r.json(); }
    }
    return null;
  };
  const anchors = [];
  let before = null;                       // newest follow notification older than the cutoff
  for (let start = 0; start < 1000 && !before; start += 50) {
    const j = await page(start);
    if (!j) return JSON.stringify({ error: 'notifications endpoint failed — set window.__NOTIF_DECO (see header)' });
    const cards = (j.included || []).filter(e => /notifications\.Card$/.test(e.$type || ''));
    if (!cards.length) break;
    for (const c of cards) {
      if (!/PEOPLE_FOLLOW/.test(c.objectUrn || '')) continue;
      const text = (c.headline && c.headline.text) || '';
      const m = text.match(/^(.+?)(?: and .+?)? followed you/);
      if (!m) continue;
      anchors.push({ t: c.publishedAt, name: m[1], text: text.replace(/View all.*$/, '').trim() });
    }
    const older = anchors.filter(a => a.t < cutoff).sort((a, b) => b.t - a.t);
    if (older.length) before = older[0];
  }
  if (!before) return JSON.stringify({ error: 'no follow notification older than the window', anchors: anchors.length });

  // 2. Followers list rows (name + headline + /in/<id>). Presence badges
  //    ("Status is online") render ahead of the name; drop them.
  const readList = () => {
    const seen = {}, order = [];
    document.querySelectorAll('main a[href*="/in/"]').forEach(a => {
      const id = (a.getAttribute('href').match(/\/in\/([^\/?]+)/) || [])[1];
      if (!id || seen[id]) return;
      let row = a; for (let i = 0; i < 6 && row.parentElement; i++) row = row.parentElement;
      const lines = (row.innerText || '').split('\n').map(s => s.trim()).filter(s => s && !/^Status is /.test(s));
      if (!lines.length || /^(Follow|Following|Message)$/.test(lines[0])) return;
      const headline = lines.find(s => s !== lines[0] && s.length > 3 &&
        !/^•|^Follow|^Following$|^Message$|followers?$|^Followed by/.test(s)) || '';
      seen[id] = { name: lines[0], id, headline: headline.slice(0, 120) };
      order.push(id);
    });
    return order.map(k => seen[k]);
  };
  const target = norm(before.name);
  const findAnchor = rows => rows.findIndex(r => {
    const n = norm(r.name);
    return n.length > 3 && (n.startsWith(target) || target.startsWith(n));
  });

  // 3. Load the list until the out-of-window anchor shows up.
  let rows = readList(), idx = findAnchor(rows);
  for (let i = 0; i < 40 && idx < 0; i++) {
    window.scrollTo(0, document.body.scrollHeight);
    const more = [...document.querySelectorAll('button')].find(b => /show more|load more/i.test(b.innerText || ''));
    if (more) more.click();                       // a real .click() works on this page
    await new Promise(r => setTimeout(r, 1800));
    rows = readList(); idx = findAnchor(rows);
  }
  if (idx < 0) return JSON.stringify({ error: 'anchor not found in list', anchor: before.text, loaded: rows.length });

  const out = rows.slice(0, idx).map(p => ({ ...p, source: 'followed' }));
  window.__followers = out;
  try { localStorage.setItem('__aba_followers', JSON.stringify(out)); } catch (e) {}
  return JSON.stringify({
    inWindow: out.length,
    cutAt: before.text + ' (' + new Date(before.t).toISOString().slice(0, 16) + 'Z)',
    notified: anchors.filter(a => a.t >= cutoff).length + ' follow notifications in window'
  });
})();
