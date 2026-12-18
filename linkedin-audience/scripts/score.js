// Lead scoring for the LinkedIn sweep. Pure functions: runs in the browser
// (paste, then window.__score(rec)) or in node (require('./score.js')).
//
// fit (0-100) = seat x size x companyType x geography, each 0..1. Multiplying
// means one big miss sinks the score. warmth (0-100) is scored separately:
// fit says who they are, warmth says how engaged they are with you.
// flags mark scores that need a human: likely sellers, and thin data.
//
// rec: { title, company, staff, industries[], tagline, orgCountry, loc,
//        signals: { reacted, commented, viewed, followed, connected, invited,
//                   inviteNote, theyWroteLast, metInPerson } }

const W = {
  // The score is distance from a contract. The company matters more than the
  // seat: an IC at the right company can introduce you to the decision maker,
  // while a solo founder can't turn into a contract at all.
  seat: { top: 1.0, reportsToTop: 0.85, director: 0.7, manager: 0.65, ic: 0.4, none: 0 },
  // Distance from the decision maker grows with company size: a VP at a
  // 100-person company reports to the CEO, a VP at Ericsson does not.
  seatAtSize: [
    { over: 5000, reportsToTop: 0.5, director: 0.35 },
    { over: 500, reportsToTop: 0.65, director: 0.45 },
  ],
  // Calibrated on real clients (Nov 2026 audit): [Company] (588) and
  // [Company] (406) bought or are buying, so size above 200 falls off gently;
  // seatAtSize already handles distance from the CEO at big companies.
  size: [ // [min, max, weight], first match wins
    [50, 200, 1.0], [30, 500, 0.8], [10, 29, 0.5], [501, 1000, 0.5], [1001, 5000, 0.3], [3, 9, 0.2], [5001, Infinity, 0.15], [0, 2, 0.05],
  ],
  sizeUnknown: 0.5,
  // Recalibrated Dec 2026 on paid engagements and open leads. B2B tech is still
  // most revenue ([Company], [Company], [Company], [Company]). Physical
  // industry paid and is expanding ([Company]) with three more open
  // leads; non-tech services is six open workshop leads, no close yet (raise it to
  // match physical once one closes); edu/gov/nonprofit paid ([Company]) and suits
  // training. Investors are referral hubs ([Company], [Company], [Company]).
  // Shaw's floor: no type below 0.5. Re-run this audit before changing by feel.
  type: { b2bTech: 1.0, physical: 0.8, investor: 0.7, nonTechServices: 0.6, b2cTech: 0.6, techServices: 0.6, eduGovNonprofit: 0.5, unknown: 0.5 },
  geo: { full: 1.0, discounted: 0.5, zero: 0 },
};

const GEO_FULL = /united states|\busa?\b|canada|united kingdom|england|scotland|wales|ireland|germany|france|netherlands|belgium|luxembourg|switzerland|austria|denmark|sweden|norway|finland|iceland|spain|portugal|italy|australia|new zealand/i;
const US_HINT = /metroplex|bay area|greater .+ area|, (al|ak|az|ar|ca|co|ct|de|fl|ga|hi|id|il|in|ia|ks|ky|la|me|md|ma|mi|mn|ms|mo|mt|ne|nv|nh|nj|nm|ny|nc|nd|oh|ok|or|pa|ri|sc|sd|tn|tx|ut|vt|va|wa|wv|wi|wy)\b|texas|california|florida|georgia|new york|illinois|washington|massachusetts|colorado|arizona/i;
const GEO_ZERO = /india|bengaluru|bangalore|mumbai|hyderabad|delhi|pune|chennai|nigeria|kenya|ghana|egypt|south africa|ethiopia|morocco|uganda|tanzania|rwanda|algeria|tunisia|cameroon|senegal|zimbabwe|zambia|africa/i;
const ORG_FULL = new Set(['US', 'CA', 'GB', 'IE', 'DE', 'FR', 'NL', 'BE', 'LU', 'CH', 'AT', 'DK', 'SE', 'NO', 'FI', 'IS', 'ES', 'PT', 'IT', 'AU', 'NZ']);
const ORG_ZERO = new Set(['IN', 'NG', 'KE', 'GH', 'EG', 'ZA', 'ET', 'MA', 'UG', 'TZ', 'RW', 'DZ', 'TN', 'CM', 'SN', 'ZW', 'ZM']);

function seat(title, staff) {
  const t = (title || '').toLowerCase();
  if (!t.trim()) return { w: W.seat.none, label: 'no current role', flag: 'no current role' };
  let level;
  if (/\b(founder|co-?founder|ceo|chief executive|owner|president|managing partner|general partner|managing general partner)\b/.test(t) && !/vice president/.test(t)) level = 'top';
  else if (/\b(chief|cto|cfo|coo|cmo|cro|cpo|ciso|evp|svp|vp|vice president|head of|head,|general manager)\b/.test(t) || /^head\b/.test(t) || /^\s*partner\s*$/.test(t)) level = 'reportsToTop';
  else if (/\b(director|board member|board)\b/.test(t)) level = 'director';
  else if (/\b(manager|lead|leader|principal|advisor|chapter president)\b/.test(t)) level = 'manager';
  else level = 'ic';
  let w = W.seat[level];
  for (const s of W.seatAtSize) if (staff != null && staff > s.over && s[level] != null) { w = s[level]; break; }
  const label = { top: 'founder/CEO', reportsToTop: 'exec', director: 'director', manager: 'manager', ic: 'IC' }[level];
  return { w, label };
}

function size(staff) {
  if (staff == null) return { w: W.sizeUnknown, label: '? people', flag: 'headcount unknown' };
  const row = W.size.find(([lo, hi]) => staff >= lo && staff <= hi) || [0, 0, 0.1];
  return { w: row[2], label: staff.toLocaleString('en-US') + (staff === 1 ? ' person' : ' people') };
}

function companyType(industries, tagline, company) {
  const ind = (industries || []).join(' ').toLowerCase();
  const tag = ((tagline || '') + ' ' + (company || '')).toLowerCase();
  const consumer = /\b(memories|families|family|pet|personal|consumers?|shoppers|fans|dating|wellness|students?)\b/.test(tag);
  if (!ind) return { w: W.type.unknown, label: 'type unknown', flag: 'company unknown' };
  if (/venture capital|private equity|investment management/.test(ind) || /\b(venture|growth equity|private equity|capital partners)\b/.test(tag))
    return { w: W.type.investor, label: 'investor', flag: 'referral hub' };
  if (/staffing|recruit|advertising|marketing|design services|business consulting|it services|consulting/.test(ind) ||
      /\b(development partner|solutions provider|agency|consultancy|digital transformation|staff augmentation|outsourc\w*|dev shop)\b/.test(tag))
    return { w: W.type.techServices, label: 'services/agency', flag: 'possible seller' };
  if (/biotech|pharma/.test(ind)) return { w: W.type.physical, label: 'biotech/physical' };
  if (/software|internet|computer|information technology|telecom|research services|information services|\btechnology\b/.test(ind) ||
      // LinkedIn's industry label is often wrong ([Company] "Public Safety",
      // [Company] "Financial Services"); a software-sounding tagline overrides it.
      /\b(software|saas|platform|analytics|automation|api|cloud|cybersecurity)\b/.test(tag) ||
      (/financial services|insurance/.test(ind) && /\b(ai|platform|software|payments|fintech|insurtech|api)\b/.test(tag)))
    return consumer ? { w: W.type.b2cTech, label: 'B2C tech' } : { w: W.type.b2bTech, label: 'B2B tech' };
  if (/higher education|e-learning|education|government|non-?profit|think tank|civic/.test(ind)) return { w: W.type.eduGovNonprofit, label: 'edu/gov/nonprofit' };
  if (/construction|manufactur|retail|recreational|biotech|food|automotive|furniture|oil|energy|logistics|transportation|wholesale/.test(ind)) return { w: W.type.physical, label: 'physical industry' };
  return { w: W.type.nonTechServices, label: 'non-tech services' };
}

function geo(loc, orgCountry) {
  const l = (loc || '').trim();
  if (l && GEO_ZERO.test(l)) return { w: W.geo.zero, label: l };
  if (l && (GEO_FULL.test(l) || US_HINT.test(l))) return { w: W.geo.full, label: shortLoc(l) };
  if (l && !/^\s*$/.test(l)) return { w: W.geo.discounted, label: shortLoc(l) };
  const c = (orgCountry || '').toUpperCase();
  if (!c) return { w: W.geo.discounted, label: 'location unknown', flag: 'location unknown' };
  if (ORG_ZERO.has(c)) return { w: W.geo.zero, label: c };
  return { w: ORG_FULL.has(c) ? W.geo.full : W.geo.discounted, label: c };
}
const shortLoc = l => (/united states/i.test(l) || US_HINT.test(l)) ? 'US' : l.split(',').pop().trim();

function warmth(s = {}) {
  // Shaw's ranking: followed is the strongest signal; met in person counts the
  // same as followed; viewed and commented are next and equal; reactions are
  // weakest per instance but add up for repeat engagers.
  let w = 0;
  if (s.followed) w += 30;
  if (s.metInPerson) w += 30;
  if (s.viewed) w += 20;
  if (s.commented) w += 20 + Math.min(10, 5 * ((s.commented || 1) - 1));
  w += Math.min(20, 4 * (s.reacted || 0));
  if (s.invited) w += s.inviteNote ? 20 : 15;
  if (s.theyWroteLast) w += 15;
  if (s.connected) w += 5;
  return Math.min(100, w);
}

function score(rec) {
  const parts = { seat: seat(rec.title, rec.staff), size: size(rec.staff), type: companyType(rec.industries, rec.tagline, rec.company), geo: geo(rec.loc, rec.orgCountry) };
  const flags = Object.values(parts).map(p => p.flag).filter(Boolean);
  if (/stealth/i.test(rec.company || '')) flags.push('stealth company');
  // A seller sells services to Shaw's buyers. A solo freelancer or independent
  // consultant (no company, or one of two people) is talent, not a seller, so a
  // consulting title only flags someone at a firm with staff behind them.
  const solo = rec.staff == null || rec.staff <= 2;
  if ((/\b(agency|recruit\w*|fractional)\b/i.test(rec.title || '') || (!solo && /\b(consultant|consulting)\b/i.test(rec.title || ''))) && !flags.includes('possible seller')) flags.push('possible seller');
  const fit = Math.round(100 * parts.seat.w * parts.size.w * parts.type.w * parts.geo.w);
  const breakdown = [['Seat', parts.seat], ['Company size', parts.size], ['Company type', parts.type], ['Geography', parts.geo]].map(([k, p]) => ({ factor: k, label: p.label, weight: p.w }));
  const path = rec.pathToBuyer ? 1.5 : 1;
  if (rec.pathToBuyer) flags.push('path to buyer: ' + rec.pathToBuyer);
  return { fit, path, warmth: warmth(rec.signals), flags: [...new Set(flags)], why: [parts.seat.label, parts.size.label, parts.type.label, parts.geo.label].join(' · '), breakdown };
}

if (typeof module !== 'undefined') module.exports = { score, W };
if (typeof window !== 'undefined') window.__score = score;
