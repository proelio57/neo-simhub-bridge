// Runs every generated profile with fake SimHub properties. Usage: node --test profiles/profiles.test.mjs
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const names = (dir, ext) => readdirSync(new URL(dir, import.meta.url)).filter((f) => f.endsWith(ext)).map((f) => f.slice(0, -ext.length)).sort();

const OFF = '#FF000000', RED = '#FFFF0000';
const START = 1_800_000_000_000; // multiple of every blink period, so all blinking LEDs are on
const THEMES = names('themes/', '.js');
const ORIENTATION = '00-orientation-test';
const SLOTS = [
  { dir: 'neo-x/S1/', leds: 12, flagLeds: [0, 7], limiterLeds: [1, 6] },
  { dir: 'neo-x/S2/', leds: 9, flagLeds: [0, 1, 7, 8], strip: true },
  { dir: 'gt-neo/S1/', leds: 18, flagLeds: [2, 7], limiterLeds: [0, 9] },
  { dir: 'gt-neo/S2/', leds: 15, flagLeds: [0, 1, 2, 12, 13, 14], strip: true },
  { dir: 'evo-base/S2/', leds: 50, flagLeds: [...Array(50).keys()], ring: true },
];

const DRIVING = { 'DataCorePlugin.GameRunning': true, CarSettings_CurrentGearRedLineRPM: 8000, CarSettings_MaxGears: 6, Gear: '3', Rpms: 3000 };
const SCENARIOS = {
  'no game': {},
  driving: DRIVING,
  'rev lights': { ...DRIVING, Rpms: 7200 },
  shift: { ...DRIVING, Rpms: 8100 },
  'pit limiter': { ...DRIVING, PitLimiterOn: 1 },
  'no RPM data': { 'DataCorePlugin.GameRunning': true },
};
for (const f of ['Red', 'Black', 'Checkered', 'Yellow', 'Blue', 'Green']) SCENARIOS[`${f} flag`] = { ...DRIVING, [`Flag_${f}`]: 1 };

for (const slot of SLOTS) {
  const expected = slot.ring ? [ORIENTATION, ...THEMES] : THEMES;
  test(`${slot.dir} has exactly one profile per theme`, () => assert.deepEqual(names(slot.dir, '.ledsprofile'), expected));

  for (const name of expected) {
    const [container] = JSON.parse(read(`${slot.dir}${name}.ledsprofile`)).LedContainers;
    const script = new Function('$prop', 'Date', container.ContentFormula.Expression);
    const run = (props, ms = 0) => script((p) => props[p] ?? null, { now: () => START + ms });

    test(`${slot.dir}${name}`, async (t) => {
      await t.test('returns one valid colour per LED', () => {
        assert.equal(container.LedCount, slot.leds);
        for (const [scenario, props] of Object.entries(SCENARIOS)) {
          for (let ms = 0; ms < 3000; ms += 70) {
            const leds = run(props, ms);
            assert.equal(leds.length, slot.leds, scenario);
            leds.forEach((c, i) => assert.match(c, /^#FF[0-9A-F]{6}$/, `${scenario}, LED ${i}`));
          }
        }
      });
      if (name === ORIENTATION) return;

      await t.test('blinks the flag LEDs', () => {
        const props = SCENARIOS['Red flag'];
        slot.flagLeds.forEach((i) => assert.equal(run(props)[i], RED));
        if (!slot.ring) slot.flagLeds.forEach((i) => assert.equal(run(props, 100)[i], OFF)); // the ring falls back to the theme
      });

      if (slot.limiterLeds) {
        await t.test('blinks the pit limiter buttons', () => {
          slot.limiterLeds.forEach((i) => {
            assert.notEqual(run(SCENARIOS['pit limiter'])[i], OFF);
            assert.equal(run(SCENARIOS['pit limiter'], 300)[i], OFF);
          });
        });
        return;
      }

      await t.test('flashes at the shift RPM, solid in the top gear', () => {
        const topGear = { ...SCENARIOS.shift, Gear: '6' };
        const lit = run(SCENARIOS.shift);
        assert.equal(new Set(lit).size, 1);
        assert.notEqual(lit[0], OFF);
        assert.ok(run(SCENARIOS.shift, 180).every((c) => c === OFF));
        assert.deepEqual(run(topGear, 180), lit);
      });

      if (slot.strip) {
        await t.test('fills from both ends to the centre', () => {
          const litAt = (rpm) => run({ ...DRIVING, Rpms: rpm }).map((c) => c !== OFF);
          const centre = (slot.leds - 1) / 2;
          assert.ok(litAt(5900).every((on) => !on));
          assert.deepEqual(litAt(6000).flatMap((on, i) => (on ? [i] : [])), [0, slot.leds - 1]);
          assert.equal(litAt(7200)[centre], false);
          assert.ok(litAt(7990).every((on) => on));
        });
      }

      if (slot.ring) {
        await t.test('shows a car alongside on its own side only', () => {
          const quiet = run(DRIVING);
          const changed = (side) => run({ ...DRIVING, [`SpotterCar${side}`]: 1 }).flatMap((c, i) => (c !== quiet[i] ? [i] : []));
          const top = 21;
          const isRight = (i) => (i - top + slot.leds) % slot.leds < slot.leds / 2;
          assert.ok(changed('Right').length > 0 && changed('Right').every(isRight));
          assert.ok(changed('Left').length > 0 && !changed('Left').some(isRight));
        });
      }
    });
  }
}
