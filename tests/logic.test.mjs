// Logic tests: lift the PURE section out of the shipped page and
// exercise the real species table, pricing and rarity tilt.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const html = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8');
const pure = html.split('// PURE START')[1].split('\n').slice(1).join('\n').split('// PURE END')[0];
const { SPECIES, priceOf, pickSpecies, rollKg } =
  new Function(pure + '; return { SPECIES, priceOf, pickSpecies, rollKg };')();

let passed = 0;
const check = (name, fn) => { fn(); passed++; console.log('ok -', name); };

check('11 species, every tier present', () => {
  assert.equal(SPECIES.length, 11);
  for (const tier of ['common', 'rare', 'epic', 'legend', 'junk'])
    assert.ok(SPECIES.some(s => s.tier === tier), tier);
});
check('species fields sane', () => {
  for (const s of SPECIES) {
    assert.ok(s.minKg < s.maxKg && s.perKg > 0 && s.weight > 0 && s.strength > 0, s.id);
  }
});
check('pricing scales with weight', () => {
  const marlin = SPECIES.find(s => s.id === 'marlin');
  assert.equal(priceOf(marlin, 10), 1300);
  assert.ok(priceOf(marlin, 20) > priceOf(marlin, 5));
  assert.ok(priceOf(SPECIES[0], 0.1) >= 1);
});
check('rollKg stays in range', () => {
  let seed = 42; const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (const s of SPECIES) for (let i = 0; i < 200; i++) {
    const kg = rollKg(rand, s);
    assert.ok(kg >= s.minKg - 0.05 && kg <= s.maxKg + 0.05, s.id + ' ' + kg);
  }
});
check('far casts catch rarer fish than short casts', () => {
  const tally = dist => {
    let seed = 7; const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    let rare = 0;
    for (let i = 0; i < 4000; i++)
      if (!['common', 'junk'].includes(pickSpecies(rand, dist, 0).tier)) rare++;
    return rare;
  };
  assert.ok(tally(1) > tally(0) * 1.8, 'far ' + tally(1) + ' vs near ' + tally(0));
});
check('better lure also tilts rare', () => {
  const tally = lure => {
    let seed = 99; const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    let rare = 0;
    for (let i = 0; i < 4000; i++)
      if (!['common', 'junk'].includes(pickSpecies(rand, 0.5, lure).tier)) rare++;
    return rare;
  };
  assert.ok(tally(3) > tally(0));
});
check('page is self-contained (no network, no library)', () => {
  assert.ok(!/https?:\/\//.test(html.replace('www.w3.org', '')), 'external URL in page');
  assert.ok(!/<script[^>]+src=/.test(html), 'external script');
  assert.ok(!/<link[^>]+href=/.test(html), 'external stylesheet');
});
check('brief deliverables are in the page', () => {
  for (const needle of ['CATCH LOG', 'PIER SHOP', 'bucketValue', 'completeCatch', 'bobber', 'tension'])
    assert.ok(html.includes(needle), needle);
});
console.log('\n' + passed + '/8 tests passed');
