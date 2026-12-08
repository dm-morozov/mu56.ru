import assert from 'node:assert/strict';
import { matchesCharacterSearch, normalizeCharacterSearch } from '../frontend/src/lib/character-search.ts';

for (const query of ['человек паук', 'ЧЕЛОВЕК-ПАУК', 'паук человек', '  человек   паук ', 'человек‑паук', 'паук']) {
  assert.equal(matchesCharacterSearch('Человек-паук', query), true, query);
}
assert.equal(matchesCharacterSearch('Чёрный Человек-паук', 'черный паук'), true);
assert.equal(matchesCharacterSearch('Чёрный Человек-паук', 'че\u0308рный'), true);
assert.equal(matchesCharacterSearch('TikTok / стильный ведущий', 'tiktok ведущий'), true);
assert.equal(matchesCharacterSearch('Человек-паук', 'железный человек'), false);
assert.equal(matchesCharacterSearch('Гарри Поттер', '  '), true);
assert.equal(matchesCharacterSearch('Гарри Поттер', ''), true);
assert.equal(normalizeCharacterSearch(' ЧЁРНЫЙ—ПАУК / герой '), 'черный паук герой');
const names = ['Человек-паук', 'Чёрный Человек-паук', 'Гарри Поттер'];
assert.deepEqual(names.filter(name => matchesCharacterSearch(name, 'паук')), names.slice(0, 2));
assert.deepEqual(names.filter(name => matchesCharacterSearch(name, 'неизвестный герой')), []);
assert.deepEqual(names, ['Человек-паук', 'Чёрный Человек-паук', 'Гарри Поттер']);
const catalog = [
  ['bumblebee', 'Бамблби'], ['optimus-prime', 'Оптимус'], ['iron-man', 'Железный человек'],
  ['ninja-turtle', 'Черепашка-ниндзя'], ['leon', 'Leon / Brawl Stars'],
  ['spider-man', 'Человек-паук'], ['black-spider-man', 'Чёрный Человек-паук'],
];
const results = query => catalog.filter(([slug, name]) => matchesCharacterSearch(name, query, slug)).map(([slug]) => slug);
assert.deepEqual(results('Оптимус Прайм + второй герой на выбор'), ['optimus-prime']);
assert.deepEqual(results('Оптимус'), ['optimus-prime']);
for (const query of ['трансформер', 'трансформеры', 'робот']) {
  assert.deepEqual(results(query), ['bumblebee', 'optimus-prime']);
}
assert.deepEqual(results('робот Прайм'), ['optimus-prime']);
assert.deepEqual(results('Леонардо'), ['ninja-turtle']);
assert.deepEqual(results('леонардо ЧЕРЕПАШКА—НИНДЗЯ'), ['ninja-turtle']);
assert.deepEqual(results('человек паук'), ['spider-man', 'black-spider-man']);
console.log('Character search: case, ё/е, Unicode punctuation, whitespace, word order, partial names, no-match and immutable inputs passed.');
