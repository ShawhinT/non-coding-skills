// Assemble the board's records in the browser, so nothing is hand-transcribed.
//
// Run via javascript_tool on any linkedin.com page, after the signal pulls,
// enrichment and dm-inbox.js have filled their __aba_* keys. Three steps:
//
//   1. await window.__boardProfiles(urns)   — location, photo and vanity slug
//      for everyone headed to the board (identity/dash/profiles with the
//      WebTopCardCore decoration). One lookup at a time ~1.1 s apart, time-boxed
//      to ~38 s per call; re-run until `remaining` is 0. Stops on a 429.
//   2. window.__assembleRecords(board, opts) — board = [{ urn, tab }] chosen by
//      Claude (connect | dm | nurture). opts = { weekStart: 'YYYY-MM-DD',
//      lastWeek: { ...last board's invites.json, connectIds: [ids on last
//      week's Connect tab] } }. Fills every mechanical field of build-board.js's
//      record shape: name, role, company, loc, photoUrl, DM state (section /
//      attention / status / last), signals, score inputs, direction and, for
//      an empty thread, the canned opener. Direction: shaw if the person was in
//      last week's sent list or on its Connect tab, otherwise them — Shaw sends
//      requests only from the sweep (SKILL.md step 0).
//      Leaves track and why empty: those are Claude's judgment, made after the
//      in-motion check (SKILL.md step 4).
//   3. window.__showRecords(from, to)       — writes a slice of the records into
//      the page as plain JSON so get_page_text can read it out whole
//      (javascript_tool truncates long return values). The page is replaced;
//      reload it afterwards.
//
// Profiles land in localStorage.__aba_prof, records in __aba_records.

window.__abaGet = k => JSON.parse(localStorage.getItem(k) || 'null');

window.__boardProfiles = async (urns, budget = 38000) => {
  const prof = window.__abaGet('__aba_prof') || {};
  const csrf = (document.cookie.match(/JSESSIONID="?([^";]+)"?/) || [])[1];
  const H = { 'csrf-token': csrf, 'x-restli-protocol-version': '2.0.0', 'accept': 'application/vnd.linkedin.normalized+json+2.1' };
  const t0 = Date.now(); let done = 0, limited = false;
  for (const u of urns) {
    if (prof[u]) continue;
    if (Date.now() - t0 > budget) break;
    const r = await fetch(`/voyager/api/identity/dash/profiles?q=memberIdentity&memberIdentity=${encodeURIComponent(u)}` +
      `&decorationId=com.linkedin.voyager.dash.deco.identity.profile.WebTopCardCore-19`, { headers: H, credentials: 'include' });
    if (r.status === 429) { limited = true; break; }
    if (!r.ok) { prof[u] = { err: r.status }; continue; }
    const inc = (await r.json()).included || [];
    // The response also carries Shaw's own Profile entity; take the one for u.
    const profiles = inc.filter(e => /\.Profile$/.test(e.$type || '') && e.publicIdentifier);
    const p = profiles.find(e => (e.entityUrn || '').includes(u)) || profiles.find(e => e.publicIdentifier !== window.__abaSelf);
    const geos = inc.filter(e => /\.Geo$/.test(e.$type || '')).map(e => e.defaultLocalizedName).filter(Boolean);
    const vi = p?.profilePicture?.displayImageReferenceResolutionResult?.vectorImage || p?.profilePicture?.displayImageReference?.vectorImage;
    const art = vi && ((vi.artifacts || []).find(a => a.width === 200) || vi.artifacts?.[0]);
    // Keep the country with the metro: "Greater Ahmedabad Area" alone reads as a US metro
    // to score.js, while the response also carries "India" as its own Geo.
    const g = [...new Set(geos)].sort((a, b) => b.length - a.length);
    const loc = g.length > 1 && !g[0].includes(g[g.length - 1]) ? g[0] + ', ' + g[g.length - 1] : (g[0] || '');
    prof[u] = { slug: p?.publicIdentifier || null, loc,
                photo: art ? vi.rootUrl + art.fileIdentifyingUrlPathSegment : '', name: [p?.firstName, p?.lastName].filter(Boolean).join(' '),
                headline: p?.headline || '' };
    done++;
    await new Promise(r => setTimeout(r, 1100));
  }
  localStorage.setItem('__aba_prof', JSON.stringify(prof));
  return { done, limited, remaining: urns.filter(u => !prof[u]).length };
};

window.__assembleRecords = (board, opts = {}) => {
  const weekStart = opts.weekStart || new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
  const lastWeek = opts.lastWeek || { received: [], sent: [] };
  const prof = window.__abaGet('__aba_prof') || {};
  const enr = Object.values(window.__abaGet('__aba_enriched') || {});
  const byUrn = Object.fromEntries(enr.map(r => [r.urn || r.inputId, r]));
  const cands = Object.fromEntries((window.__abaGet('__aba_candidates') || []).map(c => [c.id, c]));
  const dms = window.__abaGet('__aba_dms') || [];
  const dmBy = Object.fromEntries(dms.flatMap(d => [[d.urn, d], [d.slug, d]]).filter(([k]) => k));
  const rc = {}, cc = {};
  for (const p of Object.values(window.__abaGet('__aba_engagers') || {})) {
    for (const r of p.reactions || []) if (r.slug) rc[r.slug] = (rc[r.slug] || 0) + 1;
    const seen = new Set(); for (const c of p.comments || []) if (c.slug && !seen.has(c.slug)) { seen.add(c.slug); cc[c.slug] = (cc[c.slug] || 0) + 1; }
  }
  const viewers = new Set((window.__abaGet('__aba_viewers') || []).filter(v => v.within7d && v.slug).map(v => v.slug));
  const voters = new Set(Object.keys(window.__abaGet('__aba_voters') || {}));
  const followers = new Set((window.__abaGet('__aba_followers') || []).map(f => f.id));
  const invites = Object.fromEntries((window.__abaGet('__aba_invites') || []).map(i => [i.slug, i]));
  const sent = new Set([...(lastWeek.sent || []), ...(lastWeek.connectIds || [])]);
  const M = d => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const MY = d => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

  const out = board.map(({ urn, tab }) => {
    const e = byUrn[urn] || {}, p = prof[urn] || {}, o = e.org || {};
    // enrich-candidates.js keeps the input id (vanity slug or ACoA urn) as `id`.
    const slug = p.slug || e.vanity || [e.id, e.key].find(k => k && !String(k).startsWith('ACoA')) || null;
    const inv = invites[slug];
    const sig = { reacted: rc[slug] || 0, commented: cc[slug] || 0, viewed: viewers.has(slug),
                  followed: followers.has(urn) || followers.has(slug), voted: voters.has(slug) || voters.has(urn), invited: !!inv, inviteNote: inv?.msg || '' };
    const conn = e.connectedAt || null;
    if (conn && conn >= weekStart) sig.connected = true;
    const d = dmBy[urn] || dmBy[slug];
    if (d && !d.shawLast) sig.theyWroteLast = true;
    const ind = (o.industries || [])[0] || '';
    const company = e.company ? e.company + (ind ? ', ' + ind.toLowerCase() : '') + (o.staff != null ? ' · ' + o.staff.toLocaleString('en-US') + ' people' : '') : '';
    const chips = [];
    if (sig.invited) chips.push(sig.inviteNote ? 'invited you (with note)' : 'invited you');
    if (sig.viewed) chips.push('viewed'); if (sig.followed) chips.push('followed'); if (sig.voted) chips.push('voted');
    if (sig.commented) chips.push('commented' + (sig.commented > 1 ? ' ×' + sig.commented : ''));
    if (sig.reacted) chips.push('reacted' + (sig.reacted > 1 ? ' ×' + sig.reacted : ''));
    const signal = (tab === 'dm' && conn ? 'Connected ' + M(conn) + (chips.length ? ' · ' : '') : '') + chips.join(', ');

    let section, attention, status, last;
    if (tab === 'connect') { section = 'connect'; attention = true; status = inv ? 'Invited you ' + M(new Date(inv.t).toISOString().slice(0, 10)) : 'Not requested'; }
    else if (tab === 'nurture') { section = 'nurture'; attention = true; status = 'Connected ' + (conn ? MY(conn) : 'earlier'); }
    else if (!d) { section = conn && conn >= weekStart ? 'opener' : 'opener-last'; attention = true; status = 'No DM yet'; }
    else if (d.shawLast) { section = 'opener'; attention = false; status = 'DM sent ' + M(d.last); }
    else {
      section = 'reply'; last = { date: M(d.last), text: d.text || '', thread: d.thread || '' };
      // A reaction from Shaw counts as a reply. Loop-closers ("Thanks!") are a
      // judgment call left to Claude: flip attention to false when it applies.
      attention = !d.viewerReacted; status = (d.viewerReacted ? 'You reacted ' : 'Wrote last ') + M(d.last);
    }
    const direction = tab !== 'dm' ? undefined : (sent.has(slug) || sent.has(urn)) ? 'shaw' : 'them';
    // The canned opener for an empty thread (references/send-dm.md). Claude
    // replaces it with "personal note" when the in-motion check finds Shaw met them.
    const engaged = sig.followed || sig.viewed || sig.reacted || sig.commented || sig.voted;
    // The exact text Shaw would send (references/send-dm.md), never a label for it.
    const first = (e.name || p.name || '').trim().split(/\s+/)[0];
    const opener = tab === 'dm' && !d ? (direction === 'them' ? `Thanks for reaching out ${first}! Curious, what made you want to connect?`
      : engaged ? `Thanks for connecting ${first}! Curious, how did you come across my stuff?` : `Thanks for connecting ${first}! What are you up to these days?`) : undefined;
    return { id: slug || urn, urn, name: (e.name || p.name || '').replace(/\s+/g, ' ').trim(), role: e.title || (p.headline || '').slice(0, 80),
             company, loc: p.loc || inv?.loc || '', tab, section, attention, status, direction, opener, track: '', signal, why: '', last,
             photoUrl: p.photo || '',
             score: { title: e.title || '', company: e.company || '', staff: o.staff ?? null, industries: o.industries || [],
                      tagline: o.tagline || '', orgCountry: o.country || '', loc: p.loc || inv?.loc || '', signals: sig },
             headline: (e.headline || p.headline || '').slice(0, 120) };
  });
  localStorage.setItem('__aba_records', JSON.stringify(out));
  return { records: out.length, noProfile: out.filter(r => !r.photoUrl).length, byTab: out.reduce((a, r) => (a[r.tab] = (a[r.tab] || 0) + 1, a), {}) };
};

window.__showRecords = (from = 0, to = 40) => {
  const recs = (window.__abaGet('__aba_records') || []).slice(from, to);
  while (document.body.firstChild) document.body.removeChild(document.body.firstChild);
  const main = document.createElement('main'), pre = document.createElement('pre');
  pre.textContent = JSON.stringify(recs);       // DOM API only: LinkedIn's trusted-types policy rejects innerHTML
  main.appendChild(pre); document.body.appendChild(main);
  return { shown: recs.length, chars: pre.textContent.length };
};
