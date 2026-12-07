'use strict';

(function () {
const M = LightMath;
const G = LightGeometry3D;
const A = LightAdvanced;
const E = FlowExperiments;
const ko = document.documentElement.lang === 'ko';
const say = (en, kr) => ko ? kr : en;
const byId = id => document.getElementById(id);
const blue = '#3e7496';
const red = '#ae4c54';
const ink = '#24303a';
const bound = 2.7;
const fmt = (x, digits = 3) => x.toFixed(digits);
const num = x => Number(x.toFixed(2));
const values = {};

function polyline(points, project, color, width = 2, dash = '') {
  const d = points.map((point, i) => {
    const [x, y] = project(point);
    return `${i ? 'L' : 'M'}${num(x)},${num(y)}`;
  }).join(' ');
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
}

function dot(point, project, color, radius = 3) {
  const [x, y] = project(point);
  return `<circle cx="${num(x)}" cy="${num(y)}" r="${radius}" fill="${color}"/>`;
}

function label(point, project, text, color = ink, dx = 8, dy = -8) {
  const [x, y] = project(point);
  return `<text x="${num(x + dx)}" y="${num(y + dy)}" fill="${color}">${text}</text>`;
}

function timePlot(limit) {
  const height = limit * 2;
  const project = G.camera({ bound: limit, height, width: 700, pixels: 385, yaw: Number(byId('camera-yaw').value) });
  const corners = [[-limit, -limit], [limit, -limit], [limit, limit], [-limit, limit]];
  const planeAt = z => [...corners, corners[0]].map(([x, y]) => [x, y, z]);
  const axes = polyline(planeAt(0), project, '#9eafb8', 1)
    + polyline(planeAt(height), project, '#c0cdd3', 1, '4 4')
    + corners.map(([x, y]) => polyline([[x, y, 0], [x, y, height]], project, '#d1dce1', 1)).join('')
    + label([limit, -limit, 0], project, 'x') + label([-limit, limit, 0], project, 'y')
    + label([-limit, -limit, height], project, 't');
  return { project, axes, height, planeAt };
}

function drawMap() {
  const start = LightLab.selectedStart();
  if (!start) return;
  const s = M.T0;
  const t = M.T1;
  const u = values.split;
  const budget = values.budget;
  const { direct, first, second, firstBudget } =
    E.compareMaps(start, s, u, t, budget, M.velocity, A.integrate);
  const { axes, project, height, planeAt } = timePlot(bound);
  const z = time => height * (time - s) / (t - s);
  const timed = (path, from, to) => path.map((p, i) => [...p, z(from + i * (to - from) / (path.length - 1))]);
  const direct3 = timed(direct, s, t);
  const first3 = timed(first, s, u);
  const second3 = timed(second, u, t);
  byId('map-plot').innerHTML = axes + polyline(planeAt(z(u)), project, '#9eb1be', 1, '3 4')
    + polyline(direct3, project, blue, 4)
    + polyline([...first3, ...second3.slice(1)], project, red, 2, '4 4')
    + label(direct3[0], project, 's') + dot(first3.at(-1), project, red, 4)
    + label(first3.at(-1), project, 'u') + dot(direct3.at(-1), project, blue, 4)
    + dot(second3.at(-1), project, red, 2.5) + label(second3.at(-1), project, 't');
  const gap = Math.hypot(...direct.at(-1).map((q, i) => q - second.at(-1)[i]));
  byId('map-result').textContent = `#${byId('particle').value} · ${say('endpoint gap', '끝점 차이')} = ${gap.toExponential(2)} · NFE ${budget} = ${firstBudget} + ${budget - firstBudget}`;
}

function emphasizeSection(control, keys) {
  const section = control.closest('section');
  section.querySelectorAll('[data-term]').forEach(node => {
    node.classList.toggle('active', keys.includes(node.dataset.term));
  });
}

for (const [id, draw, terms] of [
  ['split', drawMap, ['join']],
  ['budget', drawMap, ['integral', 'evaluations']]
]) {
  const control = byId(id);
  const update = () => {
    values[id] = Number(control.value);
    const output = byId(id + '-value');
    if (output) output.value = control.value;
  };
  update();
  for (const event of ['input', 'focus']) {
    control.addEventListener(event, () => {
      update();
      draw();
      emphasizeSection(control, terms);
    });
  }
}

const refreshMap = () => requestAnimationFrame(drawMap);
for (const id of ['particle', 'space-particle', 'sde', 'ode']) {
  byId(id).addEventListener('input', refreshMap);
  byId(id).addEventListener('click', refreshMap);
}
new MutationObserver(() => {
  if (!byId('resample').disabled) drawMap();
}).observe(byId('resample'), { attributes: true, attributeFilter: ['disabled'] });
byId('space-time').addEventListener('input', e => emphasizeSection(e.currentTarget, ['slice-law']));
byId('nfe-budget').addEventListener('change', e => emphasizeSection(e.currentTarget, ['budget-cost']));
byId('map-shift').addEventListener('input', e => emphasizeSection(e.currentTarget, ['permutation', 'endpoint-error']));
byId('camera-yaw').addEventListener('input', drawMap);
byId('camera-reset').addEventListener('click', drawMap);
new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) drawMap();
}).observe(byId('flow-map'));
const ready = new MutationObserver(() => {
  if (!LightLab.ready) return;
  drawMap();
  ready.disconnect();
});
ready.observe(byId('top'), { attributes: true, attributeFilter: ['aria-busy'] });

const demos = [
  ['exposure', ['time', 'particle', 'play', 'resample'], p => ({ particle: 1, time: .05 + .9 * p })],
  ['space-section', ['space-time', 'space-particle', 'camera-yaw', 'camera-tilt', 'space-count', 'camera-reset'],
    p => ({ 'space-time': .12 + .80 * p, 'camera-yaw': Math.round(25 + 48 * p) })],
  ['geometry-section', ['probe-x', 'probe-y', 'geo-time'],
    p => ({ 'geo-time': .22 + .57 * p, 'probe-x': -.8 + 1.6 * p, 'probe-y': .55 * Math.sin(Math.PI * p) })],
  ['approximation', ['bias', 'window', 'steps', 'reset', 'error-time'],
    p => ({ bias: p < .5 ? .45 : 0, steps: p < .5 ? 512 : 32, 'error-time': .12 + .78 * p })],
  ['cost-section', ['nfe-budget', 'solver-time'],
    p => ({ 'nfe-budget': p < .33 ? 8 : p < .66 ? 32 : 128, 'solver-time': .4 + .55 * p })],
  ['map-section', ['map-shift'], p => ({ 'map-shift': p < .25 ? 0 : Math.round(125 * p) })],
  ['flow-map', ['split', 'budget'], p => ({ split: .15 + .69 * p, budget: p < .45 ? 8 : 128 })]
];

function setControl(id, value) {
  const control = byId(id);
  const previous = control.value;
  control.value = value;
  if (control.value === previous) return;
  const event = ['nfe-budget', 'steps'].includes(id) ? 'change' : 'input';
  control.dispatchEvent(new Event(event, { bubbles: true }));
}

let playingDemo;
function stopDemo() {
  if (!playingDemo) return;
  cancelAnimationFrame(playingDemo.frame);
  playingDemo.button.textContent = say('Play demonstration', '실험 재생');
  playingDemo.button.setAttribute('aria-pressed', 'false');
  playingDemo = null;
}

for (const [id, controls, sampleAt] of demos) {
  const section = byId(id);
  const settings = document.createElement('details');
  settings.className = 'demo-settings';
  settings.innerHTML = `<summary>${say('Individual controls', '세부 조절')}</summary><div class="controls"></div>`;
  const group = settings.lastElementChild;
  const nodes = controls.map(name => {
    const control = byId(name);
    return control.closest('label') || control;
  });
  const first = nodes[0].closest('.controls') || nodes[0];
  const bar = document.createElement('div');
  bar.className = 'demo-bar';
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = say('Play demonstration', '실험 재생');
  button.setAttribute('aria-pressed', 'false');
  bar.append(button);
  first.before(bar);
  section.append(settings);
  for (const node of nodes) group.append(node);
  for (const empty of section.querySelectorAll('.controls:empty')) empty.remove();

  settings.addEventListener('toggle', () => {
    if (settings.open && playingDemo?.button === button) stopDemo();
  });
  button.addEventListener('click', () => {
    if (!LightLab.ready) return;
    const wasPlaying = playingDemo?.button === button;
    stopDemo();
    if (wasPlaying) return;
    if (byId('play').getAttribute('aria-pressed') === 'true') byId('play').click();
    button.textContent = say('Pause demonstration', '실험 멈춤');
    button.setAttribute('aria-pressed', 'true');
    playingDemo = { button };
    let start;
    let last = -Infinity;
    function tick(now) {
      start ??= now;
      const progress = Math.min(1, (now - start) / 7400);
      if (now - last >= 240 || progress === 1) {
        for (const [control, value] of Object.entries(sampleAt(progress))) setControl(control, value);
        if (id === 'space-section') emphasizeSection(button, ['slice-law']);
        if (id === 'flow-map') emphasizeSection(button, ['join', 'integral', 'evaluations']);
        last = now;
      }
      if (progress < 1) playingDemo.frame = requestAnimationFrame(tick);
      else stopDemo();
    }
    playingDemo.frame = requestAnimationFrame(tick);
  });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && playingDemo?.button === button) stopDemo();
  }).observe(section);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopDemo();
});

const links = [...byId('contents').querySelectorAll('a')];
function updateIndex() {
  let active = links[0];
  for (const link of links) {
    if (document.querySelector(link.hash).getBoundingClientRect().top < 135) active = link;
    link.removeAttribute('aria-current');
  }
  active.setAttribute('aria-current', 'location');
}
window.addEventListener('scroll', updateIndex, { passive: true });
updateIndex();
})();
