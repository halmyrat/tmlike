// ============================================================
//  BAHA — platform ratings, Top 10 and the suggestion form
//  Everything here works without registration (see anon.js).
// ============================================================
import { db } from './firebase-config.js';
import { ensureVisitor } from './anon.js';
import {
  collection, doc, getDocs, runTransaction, serverTimestamp, writeBatch
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import {
  PLATFORMS, PLATFORM_CATEGORIES, averageOf, escapeHtml, normalizeUrl, rankPlatforms
} from './platform-data.js';

const TOP_SIZE = 10;
const VOTES_KEY = 'baha_platform_votes';
const LAST_SUGGESTION_KEY = 'baha_last_suggestion';
const SUGGESTION_COOLDOWN_MS = 60_000;
const REORDER_DELAY_MS = 2_000;

let ui = null;            // { t, getLang, showToast } supplied by app.js
let platforms = PLATFORMS;
let statsById = {};
let myVotes = readMyVotes();
let showAll = false;
const saving = new Map();   // platform id -> stars being saved
const failed = new Set();   // platform ids whose last vote did not save
let reorderTimer = null;

function readMyVotes() {
  try { return JSON.parse(localStorage.getItem(VOTES_KEY)) || {}; }
  catch { return {}; }
}

function storeMyVotes() {
  try { localStorage.setItem(VOTES_KEY, JSON.stringify(myVotes)); }
  catch (e) { console.error('Vote saved, but this browser cannot remember it:', e); }
}

function votesLabel(count) {
  if (ui.getLang() === 'tm') return `${count} ses`;
  const forms = { one: 'оценка', few: 'оценки', many: 'оценок', other: 'оценок' };
  return `${count} ${forms[new Intl.PluralRules('ru').select(count)]}`;
}

// ---------- Rendering ----------
function scoreHtml({ count, average }) {
  return count
    ? `<strong>${average.toFixed(1)}</strong><span>${votesLabel(count)}</span>`
    : `<span>${ui.t('Нет оценок', 'Baha ýok')}</span>`;
}

function rateHint(id) {
  const { t } = ui;
  if (saving.has(id)) return t('Сохраняем…', 'Ýazylýar…');
  if (failed.has(id)) return t('Не сохранилось, нажмите ещё раз', 'Ýazylmady, gaýtadan basyň');
  return myVotes[id]
    ? `${t('Ваша оценка', 'Siziň bahaňyz')}: ${myVotes[id]}`
    : t('Оцените', 'Baha beriň');
}

const shownStars = id => saving.get(id) || myVotes[id] || 0;

function renderRow(p, position) {
  const { t, getLang } = ui;
  const mine = shownStars(p.id);
  const label = PLATFORM_CATEGORIES[p.category] || PLATFORM_CATEGORIES.other;
  const url = normalizeUrl(p.url);
  const name = escapeHtml(p.name);
  if (!url) return '';

  const stars = [1, 2, 3, 4, 5].map(n => `
    <button type="button" class="rate-star${n <= mine ? ' on' : ''}" data-stars="${n}"
            aria-label="${name}: ${n} ${t('из 5', '/ 5')}" aria-pressed="${n === mine}">★</button>`).join('');

  return `
    <li class="platform-row" data-platform="${escapeHtml(p.id)}">
      <span class="platform-rank${p.count && position <= 3 ? ' top' : ''}">${p.count ? position : '–'}</span>
      <a class="platform-link" href="${escapeHtml(url)}" target="_blank" rel="noopener">
        <span class="site-icon"><img src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(new URL(url).hostname)}&sz=64" alt="" loading="lazy"></span>
        <span class="platform-text">
          <span class="platform-name">${name}</span>
          <span class="platform-cat">${label[getLang()]}</span>
        </span>
      </a>
      ${p.about && !onlyId() ? `<p class="platform-about">${escapeHtml(p.about[getLang()])}
        <a href="platform-${p.id}.html" aria-label="${t('Подробнее', 'Giňişleýin')}: ${name}">${t('Подробнее', 'Giňişleýin (rus dilinde)')}</a></p>` : ''}
      <div class="platform-score">${scoreHtml(p)}</div>
      <div class="platform-rate">
        <div class="rate-stars${saving.has(p.id) ? ' saving' : ''}" role="group" aria-label="${t('Ваша оценка', 'Siziň bahaňyz')}: ${name}">${stars}</div>
        <span class="rate-hint${failed.has(p.id) ? ' error' : ''}">${rateHint(p.id)}</span>
      </div>
    </li>`;
}

// A platform's own page (platform-<id>.html) shows only that platform.
const onlyId = () => document.getElementById('platformsList')?.dataset.only;

export function renderPlatforms() {
  const list = document.getElementById('platformsList');
  if (!list) return;
  const ranked = rankPlatforms(platforms, statsById);
  const visible = showAll ? ranked : ranked.slice(0, TOP_SIZE);
  if (onlyId()) {
    const i = ranked.findIndex(p => p.id === onlyId());
    list.innerHTML = i < 0 ? '' : renderRow(ranked[i], i + 1);
    return;
  }
  list.innerHTML = visible.map((p, i) => renderRow(p, i + 1)).join('');

  const more = document.getElementById('platformsMore');
  more.hidden = ranked.length <= TOP_SIZE;
  more.textContent = showAll
    ? ui.t('Только топ-10', 'Diňe ilkinji 10')
    : ui.t(`Все платформы (${ranked.length})`, `Ähli platformalar (${ranked.length})`);
}

const rowOf = id => document.querySelector(`[data-platform="${CSS.escape(id)}"]`);

// Updates one row in place. Rebuilding the list here could swallow a click
// the visitor is making at that moment.
function updateRow(id) {
  const row = rowOf(id);
  if (!row) return;
  const mine = shownStars(id);
  row.querySelectorAll('.rate-star').forEach(star => {
    const n = Number(star.dataset.stars);
    star.classList.toggle('on', n <= mine);
    star.setAttribute('aria-pressed', String(n === mine));
  });
  row.querySelector('.rate-stars').classList.toggle('saving', saving.has(id));
  const hint = row.querySelector('.rate-hint');
  hint.textContent = rateHint(id);
  hint.classList.toggle('error', failed.has(id));
  const stats = statsById[id];
  row.querySelector('.platform-score').innerHTML =
    scoreHtml({ count: stats?.count || 0, average: averageOf(stats) });
}

// The new order waits until all votes are saved and the visitor pauses, so
// rows never move away from under the pointer.
function scheduleReorder() {
  clearTimeout(reorderTimer);
  reorderTimer = setTimeout(() => {
    reorderTimer = null;
    if (saving.size) return;   // the last save schedules it again
    const focused = document.activeElement?.closest?.('.rate-star');
    const id = focused?.closest('[data-platform]').dataset.platform;
    renderPlatforms();
    if (id) rowOf(id)?.querySelector(`[data-stars="${focused.dataset.stars}"]`)?.focus({ preventScroll: true });
  }, REORDER_DELAY_MS);
}

function postponeReorder() {
  if (reorderTimer) scheduleReorder();
}

// ---------- Data ----------
async function loadPlatforms() {
  renderPlatforms();
  const [stats, extra] = await Promise.allSettled([
    getDocs(collection(db, 'platformStats')),
    getDocs(collection(db, 'platforms')),
  ]);
  if (stats.status === 'fulfilled') {
    // Totals from votes made while this was loading are newer, so they win
    statsById = { ...Object.fromEntries(stats.value.docs.map(d => [d.id, d.data()])), ...statsById };
  } else {
    console.error('Platform ratings failed to load:', stats.reason);
    ui.showToast(ui.t('Не удалось загрузить оценки', 'Bahalar ýüklenmedi'), 'error');
  }
  if (extra.status === 'fulfilled') {
    const builtIn = new Set(PLATFORMS.map(p => p.id));
    platforms = [
      ...PLATFORMS,
      ...extra.value.docs.map(d => ({ ...d.data(), id: d.id })).filter(p => !builtIn.has(p.id)),
    ];
  } else {
    console.error('Added platforms failed to load:', extra.reason);
  }
  renderPlatforms();
}

async function saveVote(platformId, stars) {
  const visitor = await ensureVisitor();
  const voteRef  = doc(db, 'platformVotes', `${platformId}_${visitor.uid}`);
  const statsRef = doc(db, 'platformStats', platformId);

  return runTransaction(db, async tx => {
    const [vote, stats] = [await tx.get(voteRef), await tx.get(statsRef)];
    const old = stats.exists() ? stats.data() : { sum: 0, count: 0 };
    const next = {
      sum:   old.sum + stars - (vote.exists() ? vote.data().stars : 0),
      count: old.count + (vote.exists() ? 0 : 1),
    };
    tx.set(voteRef, { platformId, uid: visitor.uid, stars, updatedAt: serverTimestamp() });
    tx.set(statsRef, next);
    return next;
  });
}

function handleRate(platformId, stars) {
  const alreadySaving = saving.has(platformId);
  saving.set(platformId, stars);
  failed.delete(platformId);
  updateRow(platformId);
  if (!alreadySaving) saveLatest(platformId);
}

// Different platforms save side by side. If the visitor changes their mind
// while a platform is saving, the newest choice is saved next.
async function saveLatest(platformId) {
  let saved = null;
  try {
    while (saving.get(platformId) !== saved) {
      const stars = saving.get(platformId);
      const totals = await saveVote(platformId, stars);
      saved = stars;
      statsById = { ...statsById, [platformId]: totals };
      myVotes = { ...myVotes, [platformId]: stars };
      storeMyVotes();
    }
    ui.showToast(ui.t('Спасибо, оценка сохранена', 'Sag boluň, bahaňyz ýazyldy'), 'success');
  } catch (e) {
    console.error('Vote failed:', e);
    failed.add(platformId);
    ui.showToast(ui.t('Оценка не сохранилась. Попробуйте ещё раз.', 'Baha ýazylmady. Gaýtadan synanyşyň.'), 'error');
  } finally {
    saving.delete(platformId);
    updateRow(platformId);
    scheduleReorder();
  }
}

// ---------- Suggestion form ----------
function syncSuggestionType(form) {
  const isPlatform = form.elements.type.value === 'platform';
  form.querySelectorAll('[data-platform-only]').forEach(el => { el.hidden = !isPlatform; });
  form.elements.name.required = isPlatform;
  form.elements.url.required = isPlatform;
  form.elements.message.required = !isPlatform;
}

function readSuggestion(form) {
  const f = form.elements;
  const value = key => f[key].value.trim();
  const type = value('type');
  const isPlatform = type === 'platform';
  const { t } = ui;

  if (isPlatform && !value('name')) {
    return { field: 'name', error: t('Укажите название платформы', 'Platformanyň adyny ýazyň') };
  }
  const url = isPlatform ? normalizeUrl(value('url')) : '';
  if (url === null || url.length > 300) {
    return { field: 'url', error: t('Укажите адрес сайта, например belet.tm', 'Saýdyň salgysyny ýazyň, mysal üçin belet.tm') };
  }
  if (!isPlatform && !value('message')) {
    return { field: 'message', error: t('Напишите сообщение', 'Habaryňyzy ýazyň') };
  }
  return {
    data: {
      type, url,
      name:     isPlatform ? value('name') : '',
      category: isPlatform ? value('category') : '',
      message:  value('message'),
      contact:  value('contact'),
      lang:     ui.getLang(),
    },
  };
}

async function handleSuggestion(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const { t } = ui;
  const status = document.getElementById('suggestStatus');
  const setStatus = (msg, kind) => {
    status.textContent = msg;
    status.className = `suggest-status ${kind}`;
  };

  const { data, error, field } = readSuggestion(form);
  if (error) {
    setStatus(error, 'error');
    form.elements[field].focus();
    return;
  }
  const sentMsg = t('Спасибо! Предложение отправлено.', 'Sag boluň! Teklibiňiz iberildi.');
  // Hidden field that people never see: only bots fill it in.
  if (form.elements.website2.value) { form.reset(); setStatus(sentMsg, 'success'); return; }

  if (Date.now() - Number(localStorage.getItem(LAST_SUGGESTION_KEY) || 0) < SUGGESTION_COOLDOWN_MS) {
    setStatus(t('Можно отправлять одно предложение в минуту.', 'Minutda diňe bir teklip iberip bolýar.'), 'error');
    return;
  }

  const button = document.getElementById('suggestBtn');
  button.disabled = true;
  setStatus(t('Отправляем...', 'Iberilýär...'), '');
  try {
    const visitor = await ensureVisitor();
    const ref = doc(collection(db, 'suggestions'));
    const batch = writeBatch(db);
    batch.set(ref, { ...data, status: 'new', uid: visitor.uid, createdAt: serverTimestamp() });
    batch.set(doc(db, 'suggestionLimits', visitor.uid), { lastAt: serverTimestamp(), lastId: ref.id });
    await batch.commit();
    localStorage.setItem(LAST_SUGGESTION_KEY, String(Date.now()));
    form.reset();
    syncSuggestionType(form);
    setStatus(sentMsg, 'success');
  } catch (e) {
    console.error('Suggestion failed:', e);
    setStatus(t('Не отправилось. Текст сохранён в форме, попробуйте ещё раз.', 'Iberilmedi. Ýazgyňyz formada galdy, gaýtadan synanyşyň.'), 'error');
  } finally {
    button.disabled = false;
  }
}

// ---------- Init ----------
export function initPlatforms(helpers) {
  ui = helpers;
  const list = document.getElementById('platformsList');
  if (!list) return;

  list.addEventListener('click', e => {
    const star = e.target.closest('.rate-star');
    if (star) handleRate(star.closest('[data-platform]').dataset.platform, Number(star.dataset.stars));
  });
  ['pointerdown', 'pointermove', 'keydown'].forEach(type => list.addEventListener(type, postponeReorder));
  document.getElementById('platformsMore')?.addEventListener('click', () => {
    showAll = !showAll;
    renderPlatforms();
  });

  const form = document.getElementById('suggestForm');
  if (form) {
    form.elements.type.forEach(r => r.addEventListener('change', () => syncSuggestionType(form)));
    form.addEventListener('submit', handleSuggestion);
    syncSuggestionType(form);
  }

  loadPlatforms();
}
