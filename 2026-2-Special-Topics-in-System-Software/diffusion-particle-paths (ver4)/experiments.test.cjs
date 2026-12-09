const assert = require('node:assert/strict');
const { test } = require('node:test');
const { dyeDensity, dyeMap, compareMaps } = require('./experiments');
const { integrate } = require('../light traces (ver3)/advanced');

const distance = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));

test('dye pushforward is unchanged by rotation and maps compose', () => {
  const x = [.6, -.2];
  const s = .1;
  const u = .34;
  const t = .8;
  const omega = 4;
  const radial = dyeMap(x, s, t, 0);
  const rotated = dyeMap(x, s, t, omega);
  assert.ok(distance(radial, rotated) > .5);
  assert.ok(Math.abs(dyeDensity(radial, t) - dyeDensity(rotated, t)) < 1e-14);
  const jacobian = (Math.hypot(...radial) / Math.hypot(...x)) ** 2;
  assert.ok(Math.abs(dyeDensity(x, s) - dyeDensity(rotated, t) * jacobian) < 1e-14);
  assert.ok(distance(dyeMap(dyeMap(x, s, u, omega), u, t, omega), rotated) < 1e-14);
});

test('direct and split integrations spend equal budgets and hand off the midpoint', () => {
  for (const u of [.08, .46, .92]) {
    let evaluations = 0;
    const velocity = ([x, y]) => [-y, x];
    const count = (...args) => { evaluations++; return velocity(...args); };
    const { direct, first, second, firstBudget } =
      compareMaps([1, 0], .05, u, .95, 32, count, integrate);
    assert.equal(evaluations, 64);
    assert.equal(2 * (direct.length - 1), 32);
    assert.equal(2 * (first.length - 1), firstBudget);
    assert.equal(2 * (second.length - 1), 32 - firstBudget);
    assert.deepEqual(second[0], first.at(-1));
  }
});

test('the synthesis reaches the two displayed endpoints and composes at the midpoint', () => {
  const q = t => 1 + t;
  const start = [1, 0];
  const omega = Math.PI / 2;
  const radial = dyeMap(start, 0, 1, 0, q);
  const direct = dyeMap(start, 0, 1, omega, q);
  const midpoint = dyeMap(start, 0, .5, omega, q);
  assert.ok(distance(radial, [Math.SQRT2, 0]) < 1e-14);
  assert.ok(distance(direct, [0, Math.SQRT2]) < 1e-14);
  assert.ok(distance(dyeMap(midpoint, .5, 1, omega, q), direct) < 1e-14);
});

test('rotated radial scenarios preserve density and the endpoint gap matches the chord', () => {
  const q = t => 1 + t;
  for (const [radius, angle, u] of [[.72, .65, .23], [1, Math.PI / 2, .5], [1.3, 2.1, .8]]) {
    const x = [radius, 0];
    const radial = dyeMap(x, 0, 1, 0, q);
    const rotated = dyeMap(x, 0, 1, angle, q);
    const composed = dyeMap(dyeMap(x, 0, u, angle, q), u, 1, angle, q);
    const chord = 2 * Math.SQRT2 * radius * Math.abs(Math.sin(angle / 2));
    assert.ok(Math.abs(dyeDensity(radial, 1, q) - dyeDensity(rotated, 1, q)) < 1e-14);
    assert.ok(Math.abs(distance(radial, rotated) - chord) < 1e-14);
    assert.ok(distance(composed, rotated) < 1e-14);
  }
});

test('rectangle mass change agrees with outward flux for the Gaussian probability flow', () => {
  const { rectangleBudget } = require('./experiments');
  const { density, velocity } = require('../light traces (ver3)/model');
  for (const [left, bottom, t] of [[-.65, -.5, .3], [.05, -.8, .7], [-.75, .15, .91]]) {
    const region = { left, right: left + 1, bottom, top: bottom + .85 };
    const result = rectangleBudget(region, t, density, velocity);
    assert.ok(result.mass > 0 && result.mass < 1);
    assert.ok(Math.abs(result.change + result.flux.reduce((a, b) => a + b, 0)) < 2e-5);
  }
});

test('both ver4 pages resolve their local stylesheets and scripts', () => {
  const { existsSync, readFileSync } = require('node:fs');
  const { join } = require('node:path');
  for (const language of ['English ver', 'Korean ver']) {
    const folder = join(__dirname, language);
    const html = readFileSync(join(folder, 'index.html'), 'utf8');
    const paths = [...html.matchAll(/\b(?:href|src)="(\.\.[^"]+\.(?:css|js))"/g)];
    assert.ok(paths.length > 0, language);
    for (const [, url] of paths) {
      assert.ok(existsSync(join(folder, decodeURIComponent(url))), language + ' · ' + url);
    }
  }
});
