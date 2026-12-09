'use strict';

(function (root) {
  function coordinates([x, y], s, t) {
    return [x / 1.5, y / 1.5, 2 * (s - .35), 2 * (t - .6)];
  }

  function features(z, centers) {
    const basis = [1, ...z];
    for (const [center, bandwidth] of centers) {
      const distance = z.reduce((sum, x, i) => sum + (x - center[i]) ** 2, 0);
      basis.push(Math.exp(-distance / (2 * bandwidth ** 2)));
    }
    return basis;
  }

  function predict(model, point, s, t) {
    const basis = features(coordinates(point, s, t), model.centers);
    return point.map((x, j) => x + (t - s) * basis.reduce((sum, value, i) =>
      sum + value * model.coefficients[i][j], 0));
  }

  const api = { coordinates, features, predict };
  if (typeof module === 'undefined') root.MeanFlowDemo = api;
  else module.exports = api;
})(globalThis);
