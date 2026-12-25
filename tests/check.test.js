// Run: node --test
// Limits are hard-coded from Form R402-2023 (FBC Energy Conservation, 8th Edition), not read from the page.
const test = require('node:test');
const assert = require('node:assert/strict');
const { openPage } = require('./page.js');

// Every value at the Zone 2A minimum, wood framing, heat pump
const E0 = {
  climateZone: '2A', floorArea: 320, wallHeight: 8, wallArea: 768, framing: 'wood', ceilingRValue: 38, wallRValue: 13,
  floorRValue: 13, windowArea: 48, windowUFactor: 0.40, windowSHGC: 0.25, doorArea: 21, impactWindows: false,
  airLeakage: 5, hvacSEER2: 14.3, heatingType: 'heatpump', hvacHSPF2: 7.5
};
const run = (change = {}) => openPage().check({ ...E0, ...change });
const BONUS = { ceilingRValue: 60, floorRValue: 30, windowUFactor: 0.25, windowSHGC: 0.2, airLeakage: 1, hvacSEER2: 22, hvacHSPF2: 11 };

const limits = [
  ['Zone 2A ceiling R-38', 'CeilingR', 'ceilingRValue', 38, 37.9, {}],
  ['Zone 1A ceiling R-30', 'CeilingR', 'ceilingRValue', 30, 29.9, { climateZone: '1A' }],
  ['wall R-13', 'WallR', 'wallRValue', 13, 12.9, {}], ['floor R-13', 'FloorR', 'floorRValue', 13, 12.9, {}],
  ['window U-0.40', 'WindowU', 'windowUFactor', 0.40, 0.41, {}],
  ['impact window U-0.65', 'WindowU', 'windowUFactor', 0.65, 0.66, { impactWindows: true }],
  ['SHGC 0.25', 'WindowSHGC', 'windowSHGC', 0.25, 0.26, {}], ['7 ACH50', 'ACH50', 'airLeakage', 7, 7.1, {}],
  ['SEER2 14.3', 'SEER2', 'hvacSEER2', 14.3, 14.2, {}], ['heat pump HSPF2 7.5', 'HSPF2', 'hvacHSPF2', 7.5, 7.4, {}]
];
for (const [name, row, field, ok, bad, other] of limits) test(`control: ${name}, passes at the limit and fails past it`, () => {
  assert.equal(run({ ...other, [field]: ok }).status(row), 'PASS');
  const p = run({ ...other, [field]: bad });
  assert.equal(p.status(row), 'FAIL');
  assert.match(p.overall, /FAILS/);
});
test('control: under 3 ACH50 shows the ventilation note', () => {
  assert.equal(run({ airLeakage: 2.9 }).els.ventilationWarning.style.display, 'block');
  assert.equal(run({ airLeakage: 3 }).els.ventilationWarning.style.display, 'none');
});

test('framing: R-values at the wood-frame minimum are NOT VERIFIED in steel', () => {
  const p = run({ framing: 'steel' });
  assert.deepEqual(['CeilingR', 'WallR', 'FloorR'].map(r => p.status(r)), ['NOT VERIFIED', 'NOT VERIFIED', 'NOT VERIFIED']);
  assert.match(p.overall, /NOT VERIFIED/);
  assert.equal(run({ framing: 'steel', wallRValue: 12 }).status('WallR'), 'FAIL');
});
test('framing: a steel wall with continuous insulation only passes at R-10', () => {
  const wall = r => run({ framing: 'steel-ci', wallRValue: r }).status('WallR');
  assert.deepEqual([wall(10), wall(9.9), wall(9.3), wall(9.2)], ['PASS', 'NOT VERIFIED', 'NOT VERIFIED', 'FAIL']);
  assert.match(run({ framing: 'steel-ci' }).overall, /NOT VERIFIED/); // steel roof and floor still are
});
test('framing: must be chosen', () => {
  const p = run({ framing: '' });
  assert.equal(p.shown, false);
  assert.match(p.error, /framing/);
});

test('heating: must be chosen, and a heat pump needs its HSPF2', () => {
  assert.equal(run({ heatingType: '' }).shown, false);
  assert.match(run({ heatingType: '' }).error, /heating type/);
  assert.equal(run({ hvacHSPF2: 0 }).shown, false);
});
test('heating: electric resistance fails in Zone 2A and is not barred in Zone 1A', () => {
  const p = run({ heatingType: 'resistance', hvacHSPF2: 0 });
  assert.equal(p.status('HSPF2'), 'FAIL');
  assert.match(p.overall, /FAILS/);
  assert.equal(run({ climateZone: '1A', heatingType: 'resistance', hvacHSPF2: 0 }).status('HSPF2'), 'PASS');
});
test('heating: furnace or other is NOT VERIFIED, even with an HSPF2 left in the box', () => {
  for (const heatingType of ['furnace', 'other']) {
    const p = run({ heatingType, hvacHSPF2: 9 });
    assert.equal(p.status('HSPF2'), 'NOT VERIFIED');
    assert.match(p.overall, /NOT VERIFIED/);
  }
});

test('air leakage: 0 ACH50 is refused', () => {
  const p = run({ airLeakage: 0 });
  assert.equal(p.shown, false);
  assert.match(p.error, /ACH50.*must be positive/);
});

test('geometry: windows + doors larger than the walls are refused', () => {
  assert.equal(run({ windowArea: 5000 }).shown, false);
  assert.match(run({ windowArea: 748 }).error, /larger than the gross/);
  assert.equal(run({ windowArea: 747 }).shown, true);
});
test('geometry: wall area is required and wall height must be 6 to 20 ft', () => {
  assert.equal(run({ wallArea: '' }).shown, false);
  assert.equal(run({ wallHeight: 0.1 }).shown, false);
});
test('geometry: glazing share is shown, with a warning when the walls are too small for the floor', () => {
  // 48/320 = 15.0%, 48/768 = 6.25%; least wall for 320 ft2 at 8 ft = 4 x 17.889 x 8 = 572.4
  assert.match(run().els.geometryNote.textContent, /15\.0% of floor area and 6\.3% of gross wall area/);
  assert.doesNotMatch(run().els.geometryNote.textContent, /Check the wall area/);
  assert.match(run({ wallArea: 500 }).els.geometryNote.textContent, /at least 573 sq ft/);
});

test('gauge: never green on a FAIL or NOT VERIFIED, whatever the score', () => {
  const bad = run({ ...BONUS, wallRValue: 5 });
  assert.ok(bad.score > 120, `score ${bad.score}`);
  assert.equal(bad.gauge, 'red');
  assert.match(bad.els.scoreNote.textContent, /FAILS/);
  for (const change of [{ framing: 'steel' }, { framing: 'steel-ci' }, { heatingType: 'furnace' }]) assert.equal(run({ ...BONUS, ...change }).gauge, 'yellow');
  assert.equal(run().gauge, 'green');
});
test('overall: names the edition, the eight items and what is not checked', () => {
  const p = run();
  assert.match(p.overall, /eight items checked below meet the 8th Edition \(2023\).*Not checked here: ducts, water heating, lighting/);
  assert.match(run({ wallRValue: 5 }).overall, /Not checked here/);
  assert.match(p.text, /9th Edition \(2026\) takes effect December 31, 2026/);
  assert.doesNotMatch(p.text, /suggests generally meeting basic code requirements|Significantly exceeds/);
});
