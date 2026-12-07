import test from 'node:test';
import assert from 'node:assert/strict';
import { RELICS, FORGE, WEAPONS, ROUTES, SCHOOLS, LINKS } from '../public/src/catalog.js';
import { biomeText, catalogText, defeatText, languageFor, setLanguage, t } from '../public/src/locale.js';

test('locale precedence respects a shared link, then the saved setting, then the browser', () => {
  assert.equal(languageFor('ko', 'en', 'en-US'), 'ko');
  assert.equal(languageFor('en', 'ko', 'ko-KR'), 'en');
  assert.equal(languageFor('', 'en', 'ko-KR'), 'en');
  assert.equal(languageFor('fr', undefined, 'ko-KR'), 'ko');
  assert.equal(languageFor(undefined, 'fr', 'fr-FR'), 'en');
});

test('Korean covers all item catalogs and dynamic run labels', () => {
  const catalogs = { weapon: WEAPONS, relic: RELICS, school: SCHOOLS, route: ROUTES, forge: FORGE,
    fusion: Object.fromEntries(LINKS.map(link => [link.name, link])) };
  setLanguage('ko');
  try {
    for (const [group, catalog] of Object.entries(catalogs)) {
      for (const [id, entry] of Object.entries(catalog)) {
        const copy = catalogText(group, id, entry);
        assert.match(copy.name, /[가-힣]/, id);
        assert.match(copy.description ?? copy.bonus, /[가-힣]/, id);
      }
    }
    assert.equal(t('depth', { depth: 6 }), '구역 6 / 6');
    assert.equal(t('remaining', { time: '1.2' }), '1.2초');
    assert.equal(biomeText(2).rooms[1], '마지막 화로');
    assert.match(defeatText('boss', 1), /^프리즘 파수꾼의 공격/);
  } finally {
    setLanguage('en');
  }
});
