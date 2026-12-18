// Shared building blocks for every scene. Runs synchronously at load so all
// CSS animations exist before render.py pauses and seeks them.

const ICON = {
  plus: '<path d="M12 4.5v15m7.5-7.5h-15"/>',
  projects: '<path d="M7.5 4h9M6 7h12"/><path d="M4 10h16l-1.5 8.3A2 2 0 0 1 16.53 20H7.47a2 2 0 0 1-1.97-1.7Z"/>',
  artifacts: '<path d="M9.2 3.6a.9.9 0 0 1 1.6 0l3.3 6a.9.9 0 0 1-.8 1.3H6.7a.9.9 0 0 1-.8-1.3Z"/><circle cx="7.4" cy="16.4" r="4"/><rect x="12.6" y="11.6" width="7.6" height="9" rx="1.6"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  customize: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 13h18"/>',
  chevron: '<path d="m19.5 8.25-7.5 7.5-7.5-7.5"/>',
  up: '<path d="M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18"/>',
  check: '<path d="m4.5 12.75 6 6 9-13.5"/>',
  folder: '<path d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z"/>',
  bolt: '<path d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z"/>',
  doc: '<path d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"/>',
  chat: '<path d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z"/>',
  panel: '<rect x="3.75" y="4.5" width="16.5" height="15" rx="2.25"/><path d="M9 4.5v15"/>',
  filter: '<path d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75"/>',
  tray: '<path d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"/>',
  search: '<path d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"/>',
  laptop: '<path d="M9 17.25v1.007a3 3 0 0 1-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0 1 15 18.257V17.25m6-12V15a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 15V5.25m18 0A2.25 2.25 0 0 0 18.75 3H5.25A2.25 2.25 0 0 0 3 5.25m18 0V12a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 12V5.25"/>',
  mic: '<path d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z"/>',
  stop: '<circle cx="12" cy="12" r="8.25"/><rect x="9.5" y="9.5" width="5" height="5" rx="1" fill="currentColor"/>',
  wave: '<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>',
  eyeoff: '<path d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88"/>',
  listcheck: '<path d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"/>',
  arrowleft: '<path d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"/>',
  checkcircle: '<path d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/>',
  hand: '<path d="M10.05 4.575a1.575 1.575 0 1 0-3.15 0v3m3.15-3v-1.5a1.575 1.575 0 0 1 3.15 0v1.5m-3.15 0 .075 5.925m3.075.75V4.575m0 0a1.575 1.575 0 0 1 3.15 0V15M6.9 7.575a1.575 1.575 0 1 0-3.15 0v8.175a6.75 6.75 0 0 0 6.75 6.75h2.018a5.25 5.25 0 0 0 3.712-1.538l1.732-1.732a5.25 5.25 0 0 0 1.538-3.712l.003-2.024a.668.668 0 0 1 .198-.471 1.575 1.575 0 1 0-2.228-2.228 3.818 3.818 0 0 0-1.12 2.687M6.9 7.575V12m6.27 4.318A4.49 4.49 0 0 1 16.35 15m.002 0h-.002"/>',
  ban: '<path d="M18.364 18.364A9 9 0 0 0 5.636 5.636m12.728 12.728A9 9 0 0 1 5.636 5.636m12.728 12.728L5.636 5.636"/>',
  kebab: '<path d="M12 6.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 12.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 18.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z"/>',
  arrowupright: '<path d="m4.5 19.5 15-15m0 0H8.25m11.25 0v11.25"/>',
  sliders: '<path d="M6 13.5V3.75m0 9.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 3.75V16.5m12-3V3.75m0 9.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 3.75V16.5m-6-9V3.75m0 3.75a1.5 1.5 0 0 1 0 3m0-3a1.5 1.5 0 0 0 0 3m0 9.75V10.5"/>',
  code: '<path d="M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5"/>',
  dots: '<circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/>',
  devices: '<rect x="3" y="5" width="13" height="10" rx="1.5"/><path d="M6 18.5h7"/><rect x="15" y="9" width="6" height="10" rx="1.2"/>',
  ghost: '<path d="M5 11a7 7 0 0 1 14 0v8.5l-2.3-1.6-2.3 1.6-2.4-1.6-2.4 1.6-2.3-1.6L5 19.5Z"/><circle cx="9.5" cy="11" r=".9" fill="currentColor"/><circle cx="14.5" cy="11" r=".9" fill="currentColor"/>',
  listbul: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.5" cy="6.5" r=".9" fill="currentColor"/><circle cx="4.5" cy="12" r=".9" fill="currentColor"/><circle cx="4.5" cy="17.5" r=".9" fill="currentColor"/>',
  share: '<path d="M12 15V3.5m0 0L7.5 8M12 3.5 16.5 8"/><path d="M5 12.5v6A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-6"/>',
  enter: '<path d="M19.5 5v6.5a2 2 0 0 1-2 2H5"/><path d="m9 9.5-4 4 4 4"/>',
  funnel: '<path d="M4 5h16l-6 7.5V18l-4 2v-7.5Z"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  plug: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/><path d="M17 4v6M14 7h6"/>',
  plugin: '<g transform="rotate(45 12 12)"><path d="M9 1.5V6M15 1.5V6"/><path d="M6 6h12v4.5a6 6 0 0 1-12 0Z"/><path d="M12 16.5v6"/></g>',
  sidepanel: '<rect x="3.75" y="4.5" width="16.5" height="15" rx="2.75"/><path d="M15.5 8.5v7"/>',
  copy: '<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2"/><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/>',
  speaker: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4Z"/><path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10"/>',
  thumbup: '<path d="M7.5 10.5V20H4.5v-9.5Z"/><path d="M7.5 10.5 11 3.8a1.8 1.8 0 0 1 3.3 1.3l-.9 4.4h5a2 2 0 0 1 2 2.4l-1.3 6.2a2.3 2.3 0 0 1-2.2 1.9H7.5"/>',
  retry: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4v4h-4"/>',
  book: '<path d="M6 3.5h10.5A1.5 1.5 0 0 1 18 5v15.5H7.5A1.5 1.5 0 0 1 6 19Z"/><path d="M6 17.5h12"/>',
};

function icon(name, cls = '') {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${ICON[name]}</svg>`;
}

// Sidebar: order and labels mirror the real claude.ai sidebar (captured 2026-11-13,
// re-checked 2026-12-11): New, Search, Projects, Artifacts, Scheduled, Plugins, More; Pinned; Recents.
// (2026-12-02: Customize was renamed Plugins and got a plug icon.)
// (Personal beta rows such as "Claude Duet" / "Personal Finance" are left out on purpose.)
// Per-video account details come from window.UI_USER / UI_PLAN / UI_PINNED / UI_SCHEDULED
// (set them in the deck file before calling sidebar()); defaults are the generic Alex account.
// Titles are fake. `chats` is the Recents list; `after` crossfades to a second list at
// `afterAt` seconds (used when a new session appears) so nothing reflows.
// A title listed in SCHEDULED gets the clock icon the real app shows for scheduled tasks.
const DEFAULT_CHATS = ['Weekly client check-in', 'Proposal for Lakeshore Dental', 'Q4 workshop agenda', "Summarize Tuesday's AI sync", 'Newsletter draft', 'Follow-up email to Dana', 'Workshop sign-up page copy'];
const UIV = (k, d) => (typeof window !== 'undefined' && window[k] != null ? window[k] : d);
function sidebar({ active = 'new', chats = DEFAULT_CHATS, current = null, after = null, afterAt = 0,
  user = UIV('UI_USER', 'Alex'), plan = UIV('UI_PLAN', 'Max'), pinned = UIV('UI_PINNED', 'Client readouts') } = {}) {
  const SCHEDULED = UIV('UI_SCHEDULED', ['Weekly client check-in']);
  const nav = (id, ic, label) => `<div class="nav ${active === id ? 'on' : ''}">${icon(ic)}${label}</div>`;
  const list = (items, cur) => items.slice(0, 7).map(n => `<div class="side-item ${n === cur ? 'on' : ''}"><span class="nm">${n}</span>${SCHEDULED.includes(n) ? icon('clock', 'sched') : ''}</div>`).join('');
  const lists = after
    ? `<div class="chatlists"><div class="out" style="--d:${afterAt}s">${list(chats, current)}</div><div class="alt fade" style="--d:${afterAt}s">${list(after.chats, after.current)}</div></div>`
    : list(chats, current);
  return `
  <aside class="sidebar">
    <div class="brand"><span class="bl">${icon('panel')}Claude</span><div class="modes"><span class="on">${icon('chat')}</span><span>${icon('code')}</span></div></div>
    ${nav('new', 'plus', 'New')}
    ${nav('search', 'search', 'Search')}
    ${nav('projects', 'projects', 'Projects')}
    ${nav('artifacts', 'artifacts', 'Artifacts')}
    ${nav('scheduled', 'clock', 'Scheduled')}
    ${nav('plugins', 'plugin', 'Plugins')}
    <div class="nav more">${icon('dots')}More</div>
    <div class="side-label">Pinned ${icon('chevron')}</div>
    <div class="side-item pin">${icon('projects')}<span class="nm">${pinned}</span></div>
    <div class="side-label">Recents ${icon('chevron')}</div>
    ${lists}
    <div class="account"><div class="av">${user[0]}</div>${user} <span class="plan">· ${plan}</span>${icon('chevron')}<span class="acct-ic">${icon('devices')}</span></div>
  </aside>`;
}

// Home (new session) -----------------------------------------------------------
// Captured 2026-11-13, re-checked 2026-12-11: composer holds only the field,
// "+" at left and mic / chevron / voice at right; when text is typed the voice button
// becomes the orange send button. Under it: "Project" picker left, model + "Auto" right.
// The greeting is "<Morning|Afternoon|Evening>, <name>" (no "Good" since 2026-12).
// (Accounts with artifacts also get a "Recent artifacts" row of cards under the composer;
// the kit leaves it out, as for a new account.)
// sendAt: time the send button replaces the voice icon (null = never).
// attach: attachTile() markup shown above the text field (wrap it in .attrow with its own fade).
const MODEL = 'Opus 5.5 <em>Medium</em>';   // model picker label, 2026-12-11 default effort
function homeView({ greeting = `Morning, ${UIV('UI_USER', 'Alex')}`, sendAt = null, typedId = 'typed', attach = '' } = {}) {
  const sa = sendAt == null ? '' : ` style="--sa:${sendAt}s"`;
  return `<div class="corner">${icon('ghost')}</div>
    <div class="home3">
      <div class="greet"><img src="../shared/claude-color.svg" alt="">${greeting}</div>
      <div class="composer3"${sa}>
        ${attach}<div class="field"><span class="ph">How can I help you today?</span><span id="${typedId}"></span></div>
        <div class="row3">
          <span class="plus">${icon('plus')}</span>
          <span class="ricons">${icon('mic')}${icon('chevron', 'chev')}<span class="vslot"><span class="voice">${icon('wave')}</span><span class="send3">${icon('up')}</span></span></span>
        </div>
      </div>
      <div class="under3"><span class="proj">Project${icon('chevron')}</span><span class="mdl">${MODEL}</span><span class="auto">Auto</span></div>
    </div>`;
}

// Session chrome (captured 2026-11-13, 2026-12-02, 2026-12-11) ------------------
// Top bar: title then a ⋯ menu (2026-12-11: the chevron and laptop/green-dot icon are gone);
// at right: Share, the "Used in this session" (Activity panel) toggle, then the side-panel toggle.
function sessionTopbar(title, { panelOpen = true } = {}) {
  return `<div class="stopbar3"><span class="st">${title}</span><span class="tdots">${icon('dots')}</span>
    <span class="rbtns"><span class="share">${icon('share')}Share</span><span class="ptoggle3 ${panelOpen ? 'on' : ''}">${icon('listbul')}</span><span class="ptoggle3 pane">${icon('sidepanel')}</span></span></div>`;
}
// Bottom composer: a "Reply" field with a return key, then + / mic / voice, the
// disclaimer, and model + Auto underneath. attach: attachment row above the field.
function sessionComposer(inner = '', { attach = '' } = {}) {
  return `<div class="scomp3"><div class="scomp-box3">${attach}<div class="sfield">${inner || '<span class="ph">Reply</span>'}</div><span class="ret">${icon('enter')}</span></div>
    <div class="sunder3"><span class="sl">${icon('plus')}${icon('mic')}${icon('wave')}${icon('chevron', 'chev')}</span><span class="disc">Claude is AI and can make mistakes.</span><span class="sr">${MODEL}<span class="auto">Auto</span></span></div></div>`;
}
// Docked right panel: "Used in this session" with Connectors and Skills.
// 2026-12-11: both rows list names as small grey text (connectors were logos before).
// connectors: [[name, appearAt], ...]; skills: [[name, appearAt], ...]; hlSkillAt: highlight the Skills row.
// (A connector given as 'x.png' is mapped to its name for older scene code.)
const CONNECTOR_NAMES = { 'dropbox.png': 'Dropbox', 'microsoft-365.png': 'Microsoft 365', 'gmail.png': 'Gmail', 'google-drive.png': 'Google Drive', 'google-calendar.png': 'Google Calendar', 'notion.png': 'Notion', 'slack.png': 'Slack', 'hubspot.png': 'HubSpot' };
function usedPanel({ connectors = [], skills = [], hlSkillAt = null } = {}) {
  const names = (list) => list.map(([n, d], i) => `<span class="fade" style="--d:${d}s">${i ? ', ' : ''}${CONNECTOR_NAMES[n] || n}</span>`).join('');
  // Connectors show as logos (desktop app, 2026-12-12); skills show as names. Accepts 'Dropbox' or 'dropbox.png'.
  const logoFile = (n) => /\.(png|svg)$/.test(n) ? n : (Object.keys(CONNECTOR_NAMES).find(k => CONNECTOR_NAMES[k] === n) || n.toLowerCase().replace(/ /g, '-') + '.png');
  const logos = (list) => list.map(([n, d]) => `<img class="fade" style="--d:${d}s" src="../shared/${logoFile(n)}" alt="${CONNECTOR_NAMES[n] || n}">`).join('');
  const hl = hlSkillAt != null;
  const sk = names(skills);
  return `<aside class="upanel"><div class="uph">Used in this session</div>
    ${connectors.length ? `<div class="urow fade" style="--d:${connectors[0][1]}s">${icon('plug')}<span class="ul">Connectors</span><span class="ur logos">${logos(connectors)}</span></div>` : ''}
    ${skills.length ? `<div class="urow fade${hl ? ' hl' : ''}" style="--d:${skills[0][1]}s;${hlSkillAt == null ? '' : `--h:${hlSkillAt}s`}">${icon('book')}<span class="ul">Skills</span><span class="ur names">${sk}</span></div>` : ''}</aside>`;
}
// Step label for the 4-step skill loop: a dark caption card in the caption slot,
// shown once at the start of each step, then replaced by the normal white captions.
const stepCap = (n, label, d, e, style = '') => `<div class="caption stepcap capio" style="--d:${d}s;--e:${e}s;${style}"><b>Step ${n}:</b> ${label}</div>`;

// Progress to-do list, modeled on the real Cowork panel (captured 2026-09-30, reference/20-progress-*):
// - The whole list is written first, rows added in quick succession.
// - Each item then goes pending (grey number) -> active (blue ring, "-ing" label) -> done
//   (filled blue check, struck-through label), with an "k of N" counter in the header.
// - When every item is done the Progress section collapses to its header; the next
//   request opens a fresh list.
// rounds: [{ at, collapseAt, items: [[label, activeLabel, start, done], ...] }]
// placeholder: show the empty-state line until the first list is written (new sessions).
function todo({ rounds = [], placeholder = false, gap = 0.2 } = {}) {
  const anim = (list) => list.filter(Boolean).join(', ');
  // Section open/close timeline, shared by the body, the chevron and the counter.
  const opens = [], closes = [];
  rounds.forEach(r => { opens.push(r.at); if (r.collapseAt != null) closes.push(r.collapseAt); });
  const startOpen = placeholder;
  const seq = [...opens.map(t => ['open', t]), ...closes.map(t => ['close', t])].sort((a, b) => a[1] - b[1]);
  const secAnim = (openK, closeK) => anim(seq.map(([k, t]) => `${k === 'open' ? openK : closeK} .35s var(--std) ${t}s forwards`));

  const rows = rounds.map((r, ri) => {
    const next = rounds[ri + 1];
    const goneAt = next ? next.at : null;
    return r.items.map(([label, active, start, done], i) => {
      const openAt = r.at + i * gap;
      const box = `<span class="box"><span class="num">${i + 1}</span>`
        + `<span class="ring" style="animation:${anim([`fadeIn .2s var(--out) ${start}s forwards`, `fadeOut .01s linear ${done + 0.25}s forwards`])}"></span>`
        + `<span class="tick" style="animation:fadeIn .25s var(--out) ${done}s forwards">${icon('check')}</span></span>`;
      const labels = `<span class="pl">`
        + `<span style="animation:fadeOut .15s linear ${start}s forwards">${label}</span>`
        + `<span style="opacity:0;animation:fadeIn .2s linear ${start}s forwards, fadeOut .15s linear ${done}s forwards">${active}</span>`
        + `<span class="struck" style="opacity:0;animation:fadeIn .2s linear ${done}s forwards">${label}</span></span>`;
      return `<div class="tgrow" style="animation:${anim([`rowOpen .35s var(--out) ${openAt}s forwards`, goneAt != null && `rowClose .01s linear ${goneAt - 0.02}s forwards`])}"><div class="tin"><div class="pstep">${box}${labels}</div></div></div>`;
    }).join('');
  }).join('');

  const ph = placeholder && rounds.length
    ? `<div class="tgrow open" style="animation:rowClose .25s var(--std) ${rounds[0].at}s forwards"><div class="tin"><div class="pempty">See task progress for longer tasks.</div></div></div>` : '';

  // "k of N" counter: one stacked span per value, each visible until the next check lands.
  const counts = rounds.map(r => {
    const n = r.items.length;
    const times = [r.at, ...r.items.map(it => it[3])];
    const end = r.collapseAt ?? null;
    return times.map((t, k) => {
      const until = k < n ? times[k + 1] : end;
      return `<span style="opacity:0;animation:${anim([`fadeIn .15s linear ${t}s forwards`, until != null && `fadeOut .15s linear ${until}s forwards`])}">${k} of ${n}</span>`;
    }).join('');
  }).join('');

  return {
    headExtra: `<span class="pcount">${counts}</span>`,
    chevStyle: `transform:rotate(${startOpen ? 0 : -90}deg);animation:${secAnim('chevOpen', 'chevClose')}`,
    body: `<div class="tgrow ${startOpen ? 'open' : ''}" style="animation:${secAnim('rowOpen', 'rowClose')}"><div class="tin">${ph}${rows}</div></div>`,
  };
}

// Every prompt's finish time; applyCaptionHolds pauses PROMPT_HOLD s there so it can be read.
const TYPE_ENDS = [];
// Types `text` into `el` one character at a time, starting at `start` seconds.
// Returns the time the last character lands.
function typeInto(el, text, start, cps = 26) {
  let t = start;
  const frag = [];
  for (const c of text) {
    frag.push(`<span class="ch" style="animation-delay:${t.toFixed(3)}s">${c === ' ' ? ' ' : c.replace('<', '&lt;')}</span>`);
    t += (c === ' ' ? 0.6 : 1) / cps + (',.'.includes(c) ? 0.12 : 0);
  }
  el.innerHTML = frag.join('');
  TYPE_ENDS.push(t);
  return t;
}

// Activity line for a tool call (2026-12-11): a grey summary, then the tool's name, then ›,
// e.g. "Updated Notion page  insert_content ›". tool is optional (no name for local work).
// d: fade-in time (null = present from the start). Use the real tool name from the
// connector's detail page (Plugins > connector > Tools), never an invented one.
const usedLine = (text, tool = '', d = null, cls = '') => `<div class="used ${cls}${d != null ? ' in' : ''}" style="--d:${d || 0}s">${text}${tool ? `<span class="tname">${tool}</span>` : ''} ${icon('chevron')}</div>`;

const CURSOR_SVG = `<svg class="cursor" viewBox="0 0 24 24"><path d="M5 3l14 7.5-6.2 1.6L10 18.5z" fill="#f0efec" stroke="#1a1a19" stroke-width="1.3" stroke-linejoin="round"/></svg>`;

// ---------- deck thumbnails ----------
// (Per-video slide content such as plainSlides/abaSlides lives in the deck file, e.g. example-deck.js.)
// All sizes are in "slide units" relative to a 1600x900 slide, then scaled by `w`.
function slideFrame(w, cls, inner) {
  const k = w / 1600;
  return `<div class="${cls}" style="width:${w}px;height:${w * 9 / 16}px"><div style="width:1600px;height:900px;transform:scale(${k});transform-origin:0 0;position:absolute;left:0;top:0">${inner}</div></div>`;
}

// ---------- layout-dependent positions ----------
// Measured after webfonts load, so cursor targets and toggle pills follow the real
// text metrics. render.py awaits document.fonts.ready after these callbacks are
// registered, so they run before any frame is captured.
const CURSOR_TIP = [7, 4]; // arrow tip offset inside the 34px cursor svg

// aim({c: '.lbl-cowork', s: '#send'}) sets --cx/--cy and --sx/--sy on the cursor.
function aim(targets) {
  document.fonts.ready.then(() => {
    const cur = document.querySelector('.cursor');
    for (const [k, sel] of Object.entries(targets)) {
      const r = document.querySelector(sel).getBoundingClientRect();
      cur.style.setProperty(`--${k}x`, `${r.x + r.width / 2 - CURSOR_TIP[0]}px`);
      cur.style.setProperty(`--${k}y`, `${r.y + r.height / 2 - CURSOR_TIP[1]}px`);
    }
  });
}

// Sizes each .toggle .pill[data-for] to sit exactly under its label.
function placePills() {
  document.fonts.ready.then(() => {
    document.querySelectorAll('.toggle').forEach(t => {
      const tr = t.getBoundingClientRect();
      t.querySelectorAll('.pill[data-for]').forEach(p => {
        const r = t.querySelector(p.dataset.for).getBoundingClientRect();
        p.style.left = `${r.x - tr.x}px`;
        p.style.width = `${r.width}px`;
      });
    });
  });
}

// ---------- caption holds ----------
// Every time a caption enters (its capIn animation), the rest of the scene freezes for
// CAPTION_HOLD seconds so the audience can read it before the next action. Implemented as a
// time warp applied to every other animation's keyframes: W(t) = t + HOLD x (captions before t).
// A segment that is mid-motion when a caption enters gets explicit hold keyframes (value
// sampled at the caption time on a hidden clone), so it pauses instead of slowing down.
// Scene durations grow by HOLD per caption; render with --duration (old + HOLD x captions).
const CAPTION_HOLD = 1.0;
const PROMPT_HOLD = 0.7;
const OUTPUT_HOLD = 0.7;   // beat after an output (file card) finishes appearing
function applyCaptionHolds(H = CAPTION_HOLD) {
  const anims = document.getAnimations();
  const isCapIn = a => a.animationName === 'capIn';
  const timing = a => { const t = a.effect.getTiming(); return { D: (t.delay || 0) / 1000, L: (t.duration || 0) / 1000 }; };
  // holds: [time, length]; captions hold H, finished prompts PROMPT_HOLD, revealed outputs OUTPUT_HOLD
  const hm = new Map();
  anims.filter(isCapIn).forEach(a => hm.set(+timing(a).D.toFixed(3), H));
  TYPE_ENDS.forEach(t => { const k = +t.toFixed(3); hm.set(k, Math.max(hm.get(k) || 0, PROMPT_HOLD)); });
  anims.filter(a => a.animationName === 'fadeUp' && a.effect.target?.matches?.('.filecard.in'))
    .forEach(a => { const { D, L } = timing(a); const k = +(D + L).toFixed(3); hm.set(k, Math.max(hm.get(k) || 0, OUTPUT_HOLD)); });
  const hl = [...hm.entries()].sort((x, y) => x[0] - y[0]);
  const holds = hl.map(h => h[0]);
  const len = (c) => hm.get(c);
  if (!holds.length) return 0;
  const eps = 1e-4;
  const W = (t, push) => t + hl.filter(([c]) => push ? c <= t + eps : c < t - eps).reduce((a, [, d]) => a + d, 0);
  const plan = [];
  for (const a of anims) {
    const { D, L } = timing(a);
    if (isCapIn(a)) { plan.push([a, null, W(D, false), L]); continue; }
    const kfs = a.effect.getKeyframes();
    const props = Object.keys(kfs[0] || {}).filter(k => !['offset', 'computedOffset', 'easing', 'composite'].includes(k));
    const T = kfs.map(k => D + k.computedOffset * L);
    const out = [];
    const sample = (c) => {   // value of this animation alone at time c, via a hidden clone
      const tgt = a.effect.target, pe = a.effect.pseudoElement || null;
      const cl = tgt.cloneNode(false);
      cl.style.animation = 'none'; cl.style.visibility = 'hidden'; cl.style.position = 'absolute';
      tgt.parentNode.appendChild(cl);
      const sim = cl.animate(kfs.map(({ computedOffset, ...k }) => k), { delay: D * 1000, duration: L * 1000, fill: 'both', pseudoElement: pe || undefined });
      sim.pause(); sim.currentTime = c * 1000;
      const cs = getComputedStyle(cl, pe), v = {};
      props.forEach(p => v[p] = cs[p]);
      sim.cancel(); cl.remove();
      return v;
    };
    // The cursor never freezes mid-move: a hold inside one of its moves stretches that move
    // (slower, still continuous) instead of stopping it in mid-air.
    const glide = a.effect.target?.matches?.('.cursor');
    kfs.forEach((k, i) => {
      const first = i === 0, last = i === kfs.length - 1;
      const atHold = holds.some(c => Math.abs(c - T[i]) <= eps);
      if (glide) { out.push([W(T[i], first), k, k.easing]); return; }
      if (atHold && !first && !last) {           // keyframe exactly on a caption: hold it
        const c = holds.find(c => Math.abs(c - T[i]) <= eps);
        out.push([W(T[i], false), k, 'linear']);
        out.push([W(T[i], false) + len(c), k, k.easing]);
      } else {
        out.push([W(T[i], first), k, k.easing]);
      }
      if (!last) {                               // captions strictly inside this segment
        holds.filter(c => c > T[i] + eps && c < T[i + 1] - eps).forEach(c => {
          const v = sample(c);
          out.push([W(c, false), v, 'linear']);
          out.push([W(c, false) + len(c), v, k.easing]);
        });
      }
    });
    plan.push([a, out, null, null]);
  }
  for (const [a, out, D2, L2] of plan) {
    if (!out) { a.effect.updateTiming({ delay: D2 * 1000 }); continue; }
    const d0 = out[0][0], dur = Math.max(out[out.length - 1][0] - d0, 0.001);
    const frames = out.map(([t, k, e]) => {
      const f = {};
      Object.keys(k).forEach(p => { if (!['offset', 'computedOffset', 'easing', 'composite'].includes(p)) f[p] = k[p]; });
      f.offset = Math.min(1, Math.max(0, (t - d0) / dur)); f.easing = e || 'linear';
      return f;
    });
    a.effect.setKeyframes(frames);
    a.effect.updateTiming({ delay: d0 * 1000, duration: dur * 1000 });
  }
  window.__holdTotal = hl.reduce((a, [, d]) => a + d, 0);
  return holds.length;
}
// Message actions under Claude's replies (captured 2026-12-02, re-checked 2026-12-11):
// the latest reply gets copy, read aloud, thumbs up, thumbs down, retry; earlier replies keep
// only copy and the thumbs. (Your own message's timestamp / retry / edit / copy row shows on
// hover only, so the kit doesn't draw it.)
function msgActs(latest = true, cls = '', style = '') {
  return `<div class="msgacts ${cls}" style="${style}">${icon('copy')}${latest ? icon('speaker') : ''}${icon('thumbup')}${icon('thumbup', 'down')}${latest ? icon('retry') : ''}</div>`;
}
// Added to the last turn in the scene, 0.6s after its last element lands.
function addMsgActions() {
  const acts = [...document.querySelectorAll('.scol3 .acts')].pop();
  if (!acts || acts.querySelector('.msgacts')) return;
  // A skill card that collapses to "Saved as" keeps its full height, so pin the row under the collapsed bar.
  const saved = acts.querySelector('.skwrap .sksaved');
  if (saved) {
    const t = parseFloat(getComputedStyle(saved).animationDelay) || 0;
    saved.parentNode.insertAdjacentHTML('beforeend', msgActs(true, 'fade', `position:absolute;top:64px;--d:${(t + 0.6).toFixed(2)}s`));
    return;
  }
  const ds = [acts, ...acts.querySelectorAll('[style*="--d"]')].map(e => parseFloat(e.style.getPropertyValue('--d')) || 0);
  const d = Math.max(...ds);
  acts.insertAdjacentHTML('beforeend', msgActs(true, d ? 'fade' : '', `--d:${(d ? d + 0.6 : 0).toFixed(2)}s`));
}
// Runs after the scene script's own fonts.ready callbacks (aim, placePills), before render seeks.
document.fonts.ready.then(() => Promise.resolve().then(() => Promise.resolve().then(() => { addMsgActions(); window.__holds = applyCaptionHolds(); })));

// ---------- file attachments ----------
// A file attached in the composer (and above the sent message): a square card with the
// file name and a type badge, like claude.ai's attachment thumbnails. Not compared against a
// live capture (no upload was made); see the EC demo's STORYBOARD.
function attachTile(name, ext = 'XLSX') {
  return `<div class="atile"><div class="an">${name}</div><span class="ab">${ext}</span></div>`;
}

// ---------- Plugins page (sidebar > Plugins), captured 2026-12-02 and 2026-12-11 ----------
// Real sizes at a 1536 viewport x1.25. Layers (.lay) cut over in ~0.12s like route changes.
// Logos are file names in ../shared/ (or './x.png' for a scene-local file).
const PLUG_V = () => icon('checkcircle');   // the "verified" badge after a plugin name
const plugLogo = (f, cls = 'logo') => `<span class="${cls}"><img src="${f.startsWith('./') ? f : '../shared/' + f}" alt=""></span>`;
// Search field, All / Connectors / Skills, filter icon, white "Add ▾".
// filter: 'All' | 'Connectors' | 'Skills'; idp: id prefix for the segment buttons (`${idp}-Connectors`);
// search: inner html for the search field (default placeholder); focus: time the field gets its blue focus ring.
function pluginsBar(filter = 'All', { idp = '', search = '', focusAt = null, searchId = '' } = {}) {
  return `<div class="pbar">
    <div class="psearch" ${searchId ? `id="${searchId}"` : ''} ${focusAt != null ? `style="--f:${focusAt}s"` : ''}>${icon('search')}<span class="pq"><span class="pph" ${focusAt != null ? 'style="animation:fadeOut .05s linear var(--sq, 999s) forwards"' : ''}>Search</span>${search}</span></div>
    <div class="pseg">${['All', 'Connectors', 'Skills'].map(s => `<span class="${s === filter ? 'on' : ''}" ${idp ? `id="${idp}-${s}"` : ''}>${s}</span>`).join('')}</div>
    <span class="pfil">${icon('filter')}</span><span class="padd">Add${icon('chevron')}</span></div>`;
}
// One "Your plugins" row. p: [name, logo, by]; id: element id; hlAt: hover highlight time.
const pluginRow = ([n, f, by], { id = '', hlAt = null } = {}) => `<div class="prow ${hlAt != null ? 'hl' : ''}" ${hlAt != null ? `style="--h:${hlAt}s"` : ''} ${id ? `id="${id}"` : ''}>
  ${plugLogo(f)}<div><div class="pn"><span class="nt">${n}</span>${PLUG_V()}</div><div class="ps">Connector<i>·</i>By ${by}</div></div><span class="kb">${icon('dots')}</span></div>`;
// "Most used" two-column grid. cells: [[name, logo, desc, by]]
const pluginGrid = (cells, idp = '') => `<div class="grid2">${cells.map(([n, f, d, by]) => `<div class="gcell" ${idp ? `id="${idp}-${n.replace(/\W/g, '')}"` : ''}>${plugLogo(f)}<div><div class="pn"><span class="nt">${n}</span>${PLUG_V()}</div><div class="gd">${d}</div><div class="ps">Connector<i>·</i>By ${by}</div></div></div>`).join('')}</div>`;
// Whole Plugins page. mine: rows for "Your plugins" (first 4 shown, the rest as "A, B and N more");
// most: grid cells; opts: { filter, idp, hl: {name: time}, search, focusAt, dropdown }
function pluginsPage(mine, most, { filter = 'All', idp = '', hl = {}, search = '', focusAt = null, searchId = '', dropdown = '' } = {}) {
  const shown = mine.slice(0, 4), rest = mine.slice(4);
  const more = rest.length ? `<div class="pmore">${rest.length <= 3 ? rest.map(r => r[0]).join(', ') : `${rest.slice(0, 3).map(r => r[0]).join(', ')} and ${rest.length - 3} more`}</div>` : '';
  return `<div class="pg"><h1>Plugins</h1><span class="pk">${icon('dots')}</span>${pluginsBar(filter, { idp, search, focusAt, searchId })}
    <div class="sech">Your plugins<span class="sa">Show all${icon('arrowleft')}</span></div>
    <div style="margin-top:8px">${shown.map(m => pluginRow(m, { id: idp ? `${idp}-${m[0].replace(/\W/g, '')}` : '', hlAt: hl[m[0]] })).join('')}</div>${more}
    <div class="sech" style="margin-top:${more ? 56 : 46}px">Most used<span class="sa">Show all${icon('arrowleft')}</span></div>
    ${pluginGrid(most, idp)}${dropdown}</div>`;
}
// Search dropdown under the field (2026-12-11): rows of logo + name + "Connector · By X", then
// "See all results". items: [[name, logo, sub]]; at: when it appears; idp: row id prefix.
const pluginSearchDrop = (items, at, idp = 'sr') => `<div class="pdrop fade" style="--d:${at}s">${items.map(([n, f, sub], i) => `<div class="drow" id="${idp}-${i}">${plugLogo(f, 'dl')}<div><div class="dn">${n}</div><div class="ps">${sub}</div></div></div>`).join('')}
  <div class="dsep"></div><div class="drow dall">${icon('search')}<div class="dn">See all results</div></div></div>`;
// Connector detail page (Plugins > a connector), captured 2026-12-11.
// c: { name, logo, by, tagline, about, url, tools: [...names], toolCount, tryIt: [...], categories: [...], listed, dataTo }
// state: 'new' (not added: white "Add", box says "Not connected" + Connect) or
//        'connected' (✓ Added, share, ⋯, "Try in chat"; Overview / Permissions tabs; box says ✓ Connected).
// ids: { back, connect } element ids for aim().
function connectorDetail(c, state = 'new', ids = {}) {
  const on = state === 'connected';
  const right = on
    ? `<span class="added">${icon('check')}Added</span><span class="dic2">${icon('share')}</span><span class="dic2">${icon('dots')}</span><span class="trychat">${icon('chat')}Try in chat</span>`
    : `<span class="dic2">${icon('share')}</span><span class="dadd">Add</span>`;
  const status = on
    ? `<span class="cst on">${icon('check')}Connected</span><span class="dic2">${icon('dots')}</span>`
    : `<span class="cst">Not connected</span><span class="cconn" ${ids.connect ? `id="${ids.connect}"` : ''}>Connect</span>`;
  const shownTools = c.tools.join(', ');
  return `<div class="pg"><span class="bk" ${ids.back ? `id="${ids.back}"` : ''}>${icon('arrowleft')}Plugins</span>
    <div class="dh">${plugLogo(c.logo, 'logo dlogo')}<div><div class="dn">${c.name}</div><div class="db">By ${c.by}<i>·</i>${c.tagline}</div></div><div class="dr">${right}</div></div>
    ${on ? `<div class="tabs"><span class="on">Overview</span><span>Permissions</span></div>` : '<div class="dline"></div>'}
    <div class="ov"><div>
      <div class="ovp">${c.about}</div>
      <div class="ovh">Connectors</div>
      <div class="cbox"><div class="ch">${plugLogo(c.logo, 'clogo')}<span>${c.name}</span><span class="cr">${status}${icon('chevron')}</span></div>
        <div class="kv"><span>Connector URL</span><b>${c.url}</b><span>Tools</span><b><span class="tl">${shownTools}</span><span class="sall">Show all ${c.toolCount}</span></b><span>Sign-in</span><b>Required</b></div></div>
      ${c.tryIt ? `<div class="ovh">Try it</div><div class="try">${c.tryIt.map(t => `<span>“${t}”</span>`).join('')}</div>` : ''}
    </div><div class="meta">
      <div class="mh">Developer</div><div class="mv">${c.dev || c.by} <span class="ver">${icon('checkcircle')}Verified</span></div>
      <div class="mh">Safety and access</div><div class="mv">Can send data to ${c.dataTo}</div><div class="mv">Scanned by Anthropic</div>
      <div class="mh">Authorization</div><div class="mv">Sign-in required</div>
      <div class="mh">${c.categories.length > 1 ? 'Categories' : 'Category'}</div><div class="mv cats">${c.categories.map(k => `<span class="cat">${k}</span>`).join('')}</div>
      <div class="mh">Listed</div><div class="mv">${c.listed}</div>
    </div></div></div>`;
}
