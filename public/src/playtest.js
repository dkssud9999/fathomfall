import { languageFor, setLanguage, t } from './locale.js';

let stored;
try {
  stored = JSON.parse(localStorage.getItem('fathomfall.v1') ?? '{}')?.language;
} catch { /* Browser preferences still apply without saved settings. */ }

const language = languageFor(new URLSearchParams(location.search).get('lang'), stored, navigator.language);
setLanguage(language);
document.documentElement.lang = language;
document.title = t('game') + ' · ' + t('footage');
document.querySelectorAll('[data-text]').forEach(el => { el.textContent = t(el.dataset.text); });
document.querySelectorAll('[data-aria]').forEach(el => el.setAttribute('aria-label', t(el.dataset.aria)));
document.querySelector('.evidence-nav a[lang="' + language + '"]').setAttribute('aria-current', 'page');
if (language === 'ko') document.querySelector('.evidence-home').href = './?lang=ko';
