// Build the sweep board's data and photos from the week's person records.
// Runs in node in the cloud workspace (not in the browser):
//
//   node build-board.js records.json <out-dir>
//
// <out-dir> gets index.html (copied from ../assets/board), people.json,
// invites.json and photos/<id>.jpg. Publish <out-dir>/index.html with the
// Artifact tool, root <out-dir>, files people.json + invites.json + photos/*,
// to the board's fixed URL (see SKILL.md) so Shaw keeps one bookmark.
//
// records.json: { week: "Nov 7 – 14, 2026", invites: { received: [...], sent: [...] },
//                 people: [record, ...] }
// `invites` is this week's pending-request snapshot in both directions (slugs
// and ACoAA urns, from pending-invites.js). It is written to invites.json so
// next week's run can tell who sent each new connection's request. A record:
//   id        vanity slug (profile link is /in/<id>/)
//   name, role, company ("Name, three-word description · N people"), loc
//   tab       connect | dm | nurture
//   section   connect | reply | personal | opener | opener-last | nurture
//   attention true when Shaw owes an action (see SKILL.md)
//   status    last action / last contact, e.g. "Wrote last Nov 9", "Request sent Nov 14"
//   track     customer | peer | talent
//   direction them | shaw — who sent the connection request (DM tab)
//   opener    the canned opener for an empty thread (assemble-records.js);
//             drop it for anyone who gets a personal note instead
//   signal    engagement, "·"- or ","-separated, e.g. "Connected Nov 8 · viewed, followed, reacted ×3"
//   why       one line on why they're on the board
//   last      optional { date, text, thread } — their latest DM, for replies owed
//   photoUrl  media.licdn.com URL from the profile's profilePicture (200px artifact)
//   score     inputs for score.js: { title, staff, industries[], tagline, orgCountry, loc,
//             signals: { reacted, commented, viewed, followed, connected, invited,
//                        inviteNote, theyWroteLast, metInPerson }, pathToBuyer }
//
// Photos are downloaded here because a published page can't load images from
// LinkedIn's CDN; they ship as the artifact's own files.

const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { score } = require('./score.js');

const [, , input, out] = process.argv;
if (!input || !out) { console.error('usage: node build-board.js records.json <out-dir>'); process.exit(1); }
const src = JSON.parse(fs.readFileSync(input, 'utf8'));
fs.mkdirSync(path.join(out, 'photos'), { recursive: true });
fs.copyFileSync(path.join(__dirname, '..', 'assets', 'board', 'index.html'), path.join(out, 'index.html'));

const people = src.people.map(r => {
  let photo = '';
  if (r.photoUrl) {
    const f = path.join(out, 'photos', r.id + '.jpg');
    try { if (!fs.existsSync(f)) execFileSync('curl', ['-sS', '-o', f, r.photoUrl]); if (fs.statSync(f).size > 500) photo = 'photos/' + r.id + '.jpg'; } catch (e) {}
  }
  const s = score(r.score || {});
  // A seller is someone tracked as a Customer who showed up to pitch rather than
  // because they need help. A peer or talent at a services firm is not one.
  if (r.track !== 'customer') s.flags = s.flags.filter(f => f !== 'possible seller');
  const { photoUrl, score: _inputs, ...card } = r;
  return { ...card, photo, url: `https://www.linkedin.com/in/${r.id}/`, fit: s.fit, warmth: s.warmth, flags: s.flags, fitWhy: s.why, fitParts: s.breakdown };
});

fs.writeFileSync(path.join(out, 'invites.json'), JSON.stringify({ asOf: new Date().toISOString().slice(0, 10), ...(src.invites || { received: [], sent: [] }) }));
if (!src.invites) console.error('warning: no invites snapshot in records.json; next week cannot tell who sent each request');
fs.writeFileSync(path.join(out, 'people.json'), JSON.stringify({ week: src.week, updated: new Date().toISOString().slice(0, 10), people }, null, 1));
const need = people.filter(p => p.attention);
console.log(JSON.stringify({
  people: people.length, photos: people.filter(p => p.photo).length,
  attention: { connect: need.filter(p => p.tab === 'connect').length, dm: need.filter(p => p.tab === 'dm').length, nurture: need.filter(p => p.tab === 'nurture').length },
  // The DM count split the way the push reports it; use these, not a hand count.
  dmBreakdown: { replies: need.filter(p => p.tab === 'dm' && p.section === 'reply').length,
                 personal: need.filter(p => p.tab === 'dm' && p.section === 'personal').length,
                 openers: need.filter(p => p.tab === 'dm' && /^opener/.test(p.section)).length },
  topFit: [...people].sort((a, b) => b.fit - a.fit).slice(0, 3).map(p => `${p.name} ${p.fit}`),
}));
