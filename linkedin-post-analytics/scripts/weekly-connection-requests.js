// Connection requests for one Sun–Sat week (Pacific time), via LinkedIn's Voyager API.
// Run on any linkedin.com page with javascript_tool. Set WEEK_START (a Sunday) first.
// Returns {conn, pend, sentPending}:
//   conn        = new connections created that week (inbound accepts + your accepted outbound)
//   pend        = received invites sent that week that are still pending
//   sentPending = your outbound invites sent that week that are still pending (flags campaign weeks)
// Inbound proxy = conn + pend. See references/profile-baselines.md.
await (async () => {
  const WEEK_START = '2026-10-25';  // Sunday
  const csrf = (document.cookie.match(/JSESSIONID="?([^";]+)"?/) || [])[1];
  const H = { 'csrf-token': csrf, 'x-restli-protocol-version': '2.0.0', 'accept': 'application/vnd.linkedin.normalized+json+2.1' };
  const lo = Date.parse(WEEK_START + 'T00:00:00-07:00');  // use -08:00 once PST applies
  const hi = lo + 7 * 864e5;
  let conn = 0;
  for (let s = 0; s < 400; s += 40) {
    const r = await fetch('/voyager/api/relationships/dash/connections?decorationId=com.linkedin.voyager.dash.deco.web.mynetwork.ConnectionListWithProfile-16&count=40&q=search&sortType=RECENTLY_ADDED&start=' + s, { headers: H, credentials: 'include' });
    const cs = ((await r.json()).included || []).filter(e => /Connection$/.test(e.$type || ''));
    if (!cs.length) break;
    conn += cs.filter(c => c.createdAt >= lo && c.createdAt < hi).length;
    if (Math.min(...cs.map(c => c.createdAt)) < lo) break;
  }
  let pend = 0;
  for (let s = 0; s < 300; s += 100) {
    const r = await fetch('/voyager/api/relationships/invitationViews?q=receivedInvitation&count=100&start=' + s, { headers: H, credentials: 'include' });
    const inv = ((await r.json()).included || []).filter(e => e.sentTime);
    if (!inv.length) break;
    pend += inv.filter(i => i.sentTime >= lo && i.sentTime < hi).length;
  }
  const r3 = await fetch('/voyager/api/relationships/sentInvitationViewsV2?invitationType=CONNECTION&q=invitationType&count=100&start=0', { headers: H, credentials: 'include' });
  const sentPending = ((await r3.json()).included || []).filter(e => e.sentTime && e.sentTime >= lo && e.sentTime < hi).length;
  return JSON.stringify({ conn, pend, sentPending });
})()
