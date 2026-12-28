// ============================================================
//  BAHA — platform catalogue and ranking (no Firebase in here)
// ============================================================

// id = domain with dots replaced by dashes. The same ids are listed in
// firestore.rules (isKnownPlatform): when you add one here, add it there too.
// Platforms approved in the admin panel live in Firestore and need no code change.
export const PLATFORMS = [
  {
    id: 'belet-tm', name: 'Belet', url: 'https://belet.tm', category: 'media',
    about: {
      ru: 'Онлайн-кинотеатр с фильмами, сериалами и мультфильмами. Есть отдельные сервисы Belet Video и Belet Music.',
      tm: 'Filmler, seriallar we multfilmler bar bolan onlaýn kinoteatr. Aýratyn Belet Video we Belet Music hyzmatlary hem bar.',
    },
  },
  {
    id: 'ulgamda-com-tm', name: 'Ulgamda', url: 'https://ulgamda.com.tm', category: 'media',
    about: {
      ru: 'Музыкальный сайт: новые и популярные песни туркменских исполнителей. Можно слушать онлайн и скачивать.',
      tm: 'Aýdym-saz saýty: türkmen aýdymçylarynyň täze we meşhur aýdymlary. Onlaýn diňläp we ýükläp alyp bolýar.',
    },
  },
  {
    id: 'fasonlar-com-tm', name: 'Fasonlar', url: 'https://fasonlar.com.tm', category: 'shopping',
    about: {
      ru: 'Каталог фасонов женской одежды с фотографиями. Можно искать по ткани и поводу, у части моделей указана цена.',
      tm: 'Zenan eşikleriniň suratly fasonlar katalogy. Mata we çärä görä gözläp bolýar, käbir fasonlaryň bahasy görkezilen.',
    },
  },
  {
    id: 'aydym-com', name: 'Aydym.com', url: 'https://aydym.com', category: 'media',
    about: {
      ru: 'Музыкальный портал с туркменскими песнями и видео. Есть плейлисты, подборки и мобильное приложение.',
      tm: 'Türkmen aýdymlarynyň we wideolarynyň portaly. Pleýlistler, ýygyndylar we mobil programma bar.',
    },
  },
  {
    id: 'turkmenportal-com', name: 'Turkmenportal', url: 'https://turkmenportal.com', category: 'news',
    about: {
      ru: 'Новости Туркменистана и Ашхабада, статьи, афиша, объявления и справочник.',
      tm: 'Türkmenistanyň we Aşgabadyň habarlary, makalalar, afişa, bildirişler we maglumat kitapçasy.',
    },
  },
  {
    id: 'tmcars-info', name: 'TmCars', url: 'https://tmcars.info', category: 'classifieds',
    about: {
      ru: 'Объявления о продаже новых и подержанных автомобилей, запчастей и спецтехники. Есть раздел новостей.',
      tm: 'Täze we ulanylan awtoulaglaryň, ätiýaçlyk şaýlaryň we ýörite tehnikanyň satuw bildirişleri. Habarlar bölümi hem bar.',
    },
  },
  {
    id: 'horjuntv-com-tm', name: 'HorjunTV', url: 'https://horjuntv.com.tm', category: 'media',
    about: {
      ru: 'Видеосервис с фильмами, мультфильмами, клипами и телепередачами. За пределами Туркменистана может не открываться.',
      tm: 'Filmler, multfilmler, klipler we telegepleşikler bar bolan wideo hyzmaty. Türkmenistanyň daşynda açylmazlygy mümkin.',
    },
  },
  {
    id: 'orient-tm', name: 'Orient.tm', url: 'https://orient.tm', category: 'news',
    about: {
      ru: 'Информационное агентство: ежедневные новости Туркменистана и Центральной Азии на туркменском, русском и английском.',
      tm: 'Habarlar agentligi: Türkmenistanyň we Merkezi Aziýanyň gündelik habarlary türkmen, rus we iňlis dillerinde.',
    },
  },
  {
    id: 'turkmenistanairlines-tm', name: 'TM Airlines', url: 'https://www.turkmenistanairlines.tm', category: 'travel',
    about: {
      ru: 'Сайт авиакомпании «Туркменистан»: авиабилеты онлайн, внутренние и международные рейсы, новости для пассажиров.',
      tm: '«Türkmenistan» awiakompaniýasynyň saýty: onlaýn awiabiletler, içerki we daşarky gatnawlar, ýolagçylar üçin habarlar.',
    },
  },
  {
    id: 'sanly-tm', name: 'Sanly.tm', url: 'https://sanly.tm', category: 'services',
    about: {
      ru: 'Портал с новостями регионов, погодой и почтой. Здесь же ссылки на e.gov.tm, видео- и музыкальные сервисы.',
      tm: 'Sebit habarlary, howa maglumaty we poçta bar bolan portal. e.gov.tm, wideo we aýdym-saz hyzmatlaryna salgylar hem şu ýerde.',
    },
  },
  {
    id: 'ynamdar-com', name: 'Ynamdar', url: 'https://ynamdar.com/tm/', category: 'shopping',
    about: {
      ru: 'Интернет-магазин продуктов и товаров для дома. Доставка по Ашхабаду, Бюзмеину и Анау.',
      tm: 'Azyk we öý harytlarynyň onlaýn dükany. Aşgabat, Büzmeýin we Änew boýunça eltip berýär.',
    },
  },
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
