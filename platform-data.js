// ============================================================
//  BAHA — platform catalogue and ranking (no Firebase in here)
// ============================================================

// id = domain with dots replaced by dashes. The same ids are listed in
// firestore.rules (isKnownPlatform): when you add one here, add it there too.
// Platforms approved in the admin panel live in Firestore and need no code change.
export const PLATFORMS = [
  { id: 'belet-tm',                name: 'Belet',        url: 'https://belet.tm',                    category: 'media' },
  { id: 'ulgamda-com-tm',          name: 'Ulgamda',      url: 'https://ulgamda.com.tm',              category: 'social' },
  { id: 'fasonlar-com-tm',         name: 'Fasonlar',     url: 'https://fasonlar.com.tm',             category: 'shopping' },
  { id: 'aydym-com',               name: 'Aydym.com',    url: 'https://aydym.com',                   category: 'media' },
  { id: 'turkmenportal-com',       name: 'Turkmenportal',url: 'https://turkmenportal.com',           category: 'news' },
  { id: 'tmcars-info',             name: 'TmCars',       url: 'https://tmcars.info',                 category: 'classifieds' },
  { id: 'horjuntv-com-tm',         name: 'HorjunTV',     url: 'https://horjuntv.com.tm',             category: 'media' },
  { id: 'orient-tm',               name: 'Orient.tm',    url: 'https://orient.tm',                   category: 'news' },
  { id: 'turkmenistanairlines-tm', name: 'TM Airlines',  url: 'https://www.turkmenistanairlines.tm', category: 'travel' },
  { id: 'sanly-tm',                name: 'Sanly.tm',     url: 'https://sanly.tm',                    category: 'services' },
];

export const PLATFORM_CATEGORIES = {
  news:        { ru: 'Новости',           tm: 'Habarlar' },
  media:       { ru: 'Видео и музыка',    tm: 'Wideo we aýdym' },
  social:      { ru: 'Соцсети',           tm: 'Sosial torlar' },
  shopping:    { ru: 'Магазины',          tm: 'Dükanlar' },
  classifieds: { ru: 'Объявления и авто', tm: 'Bildirişler we awto' },
  services:    { ru: 'Онлайн-услуги',     tm: 'Onlaýn hyzmatlar' },
  travel:      { ru: 'Билеты и поездки',  tm: 'Petekler we syýahat' },
  other:       { ru: 'Другое',            tm: 'Başga' },
};

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

// Accepts "belet.tm" or a full address; returns a clean https/http URL or null.
export function normalizeUrl(input) {
  const raw = String(input ?? '').trim();
  if (!raw) return null;
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    if (url.username || url.password || !/\.[a-z0-9-]{2,}$/i.test(url.hostname)) return null;
    return url.href;
  } catch {
    return null;
  }
}

export function averageOf(stats) {
  return stats?.count > 0 ? stats.sum / stats.count : 0;
}

// Ranks by a weighted average, so a single 5★ vote cannot beat a platform with
// hundreds of good votes. Each platform starts with PRIOR_VOTES at the site mean.
// Unrated platforms always come last, in catalogue order.
const PRIOR_VOTES = 5;

export function rankPlatforms(platforms, statsById) {
  const statsOf = p => statsById[p.id] || { sum: 0, count: 0 };
  const totals = platforms.reduce(
    (acc, p) => ({ sum: acc.sum + statsOf(p).sum, count: acc.count + statsOf(p).count }),
    { sum: 0, count: 0 }
  );
  const mean = averageOf(totals);

  return platforms
    .map((p, index) => {
      const { sum, count } = statsOf(p);
      const score = count > 0 ? (sum + PRIOR_VOTES * mean) / (count + PRIOR_VOTES) : -1;
      return { ...p, sum, count, average: averageOf({ sum, count }), score, index };
    })
    .sort((a, b) => b.score - a.score || b.count - a.count || a.index - b.index);
}
