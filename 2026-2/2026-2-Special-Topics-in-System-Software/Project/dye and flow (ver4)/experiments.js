'use strict';

(function (root) {
  // Heat-equation density, represented by deterministic transport on R².
  const diffusivity = 0.3;
  const initialVariance = 0.14;
  const variance = t => initialVariance + 2 * diffusivity * t;

  function dyeDensity([x, y], t, q = variance) {
    const spread = q(t);
    return Math.exp(-(x * x + y * y) / (2 * spread)) / (2 * Math.PI * spread);
  }

  function dyeMap([x, y], s, t, omega, q = variance) {
    const scale = Math.sqrt(q(t) / q(s));
    const angle = omega * (t - s);
    const c = Math.cos(angle);
    const sin = Math.sin(angle);
    return [scale * (c * x - sin * y), scale * (sin * x + c * y)];
  }

  // Both approximations spend the same total budget on Heun evaluations.
  function compareMaps(start, s, u, t, nfe, velocity, integrate) {
    const run = (point, from, to, budget) =>
      integrate([point], { T0: from, T1: to, nfe: budget, method: 'heun', velocity }).paths[0];
    const firstBudget = 2 * Math.max(1, Math.min(nfe / 2 - 1, Math.round(nfe / 2 * (u - s) / (t - s))));
    const direct = run(start, s, t, nfe);
    const first = run(start, s, u, firstBudget);
    const second = run(first.at(-1), u, t, nfe - firstBudget);
    return { direct, first, second, firstBudget };
  }

  const api = { dyeDensity, dyeMap, compareMaps };
  if (typeof module === 'undefined') root.FlowExperiments = api;
  else module.exports = api;
})(globalThis);
