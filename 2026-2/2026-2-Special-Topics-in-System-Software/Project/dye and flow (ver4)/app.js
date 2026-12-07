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

function drawMapErrors(start, s, u, t, budget) {
  const options = { T0: s, T1: t, nfe: 4096, method: 'heun', velocity: M.velocity };
  const reference = A.integrate([start], options).paths[0].at(-1);
  const distance = (a, b) => Math.hypot(...a.map((x, j) => x - b[j]));
  const budgets = [8, 32, 128, 512];
  const rows = budgets.map(nfe => {
    const { direct, second } = E.compareMaps(start, s, u, t, nfe, M.velocity, A.integrate);
    const one = direct.at(-1);
    const two = second.at(-1);
    return [distance(one, reference), distance(two, reference), distance(one, two)];
  });
  const log = distance => Math.log10(Math.max(1e-12, distance));
  const powers = rows.flat().map(log);
  const maxPower = Math.ceil(Math.max(...powers));
  const minPower = Math.min(maxPower - 2, Math.floor(Math.min(...powers)));
  const project = ([i, power]) => [96 + i * 155, 174 - 132 * (power - minPower) / (maxPower - minPower)];
  const ticks = [];
  for (let n = minPower; n <= maxPower; n += Math.ceil((maxPower - minPower) / 4)) ticks.push(n);
  let svg = ticks.map(n => polyline([[0, n], [3, n]], project, '#e1e6eb', 1)
    + label([0, n], project, '10^' + n, ink, -39, 4)).join('');
  for (const [i, nfe] of budgets.entries()) {
    svg += label([i, minPower], project, String(nfe), nfe === budget ? blue : ink, -9, 22);
  }
  for (const [j, color, dash] of [[0, blue, ''], [1, red, '4 4'], [2, '#8a640a', '1 4']]) {
    const points = rows.map((row, i) => [i, log(row[j])]);
    svg += polyline(points, project, color, 2.3, dash);
    svg += points.map((p, i) => dot(p, project, color, budgets[i] === budget ? 5 : 3)).join('');
  }
  byId('map-errors').innerHTML = svg + label([3, minPower], project, 'NFE', ink, 22, 22);
  const [one, two] = rows[budgets.indexOf(budget)];
  return `${say('reference error', '기준점과의 거리')} · ${say('blue', '파랑')} ${one.toExponential(2)} / ${say('red', '빨강')} ${two.toExponential(2)}`;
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
  byId('map-result').textContent = `#${byId('particle').value} · ${say('composition residual', '합성 잔차')} = ${gap.toExponential(2)} · NFE ${budget} = ${firstBudget} + ${budget - firstBudget} · ${drawMapErrors(start, s, u, t, budget)}`;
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
    p => ({ bias: p < .5 ? .45 : 0, 'error-time': .12 + .78 * p })],
  ['cost-section', ['nfe-budget', 'solver-time'],
    p => ({ 'solver-time': .4 + .55 * p })],
  ['map-section', ['map-shift'], p => ({ 'map-shift': p < .25 ? 0 : Math.round(125 * p) })],
  ['flow-map', ['split', 'budget'], p => ({ split: .15 + .69 * p })]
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

const primaryControls = {
  approximation: 'steps',
  'cost-section': 'nfe-budget',
  'flow-map': 'budget'
};

for (const [id, controls, sampleAt] of demos) {
  const section = byId(id);
  const settings = document.createElement('details');
  settings.className = 'demo-settings';
  settings.innerHTML = `<summary>${say('Controls and derivation', '세부 조절과 수식 해설')}</summary><div class="control-callout"><h3>${say('Individual controls', '세부 조절')}</h3><div class="controls"></div></div>`;
  const group = settings.querySelector('.controls');
  const derivation = section.querySelector(':scope > .derivation');
  if (derivation) settings.append(derivation);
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
  const primary = byId(primaryControls[id]);
  for (const node of nodes) {
    if (primary && node.contains(primary)) bar.append(node);
    else group.append(node);
  }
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

const synthesis = byId('synthesis-graph');
const synthesisPlay = byId('synthesis-play');
const synthesisSteps = byId('synthesis-steps');
const examples = [...byId('synthesis-source').children];
const synthesisTitles = [
  say('Equal dye concentration', '같은 물감 농도'), say('Average of opposite rotations', '반대 회전 속도의 평균'),
  say('Two tracer endpoints', '추적점의 두 도착 위치'), say('Motion split at the midpoint', '중간 시각에서 나눈 이동')
];
const synthesisNotes = [
  say('The contour expands as the dye spreads. Both rotation choices have the same contour at each time.', '물감이 퍼지면서 등농도선이 바깥으로 넓어진다. 각 시각에서 회전 여부에 따른 등농도선은 같다.'),
  say('Compare the two red velocity arrows. Their tangential parts cancel and their average is the blue radial arrow.', '두 빨간 속도 화살표의 접선 성분을 비교한다. 서로 상쇄되어 평균은 파란 반지름 방향 화살표가 된다.'),
  say('Follow both colored dots from the black starting point. Rotation sends the red dot to a different location.', '검은 출발점에서 두 색의 점을 따라간다. 회전이 더해진 빨간 점은 다른 위치에 도착한다.'),
  say('Height is time. The blue first half ends at u, where the red second half takes over on the same path.', '높이는 시간이다. 파란 첫 구간이 u에서 끝나고, 빨간 둘째 구간이 같은 경로를 이어간다.')
];
synthesis.insertAdjacentElement('beforebegin', byId('synthesis-graph-description'));
synthesis.setAttribute('aria-describedby', 'synthesis-graph-description');
const q = t => 1 + t;
const startPoint = [1, 0];
const angularSpeed = Math.PI / 2;
const transport = (t, angle) => E.dyeMap(startPoint, 0, t, angle, q);
const project2D = ([x, y]) => [292 + 82 * x, 181 - 82 * y];
const stageDuration = 4600;
let currentStage = -1;
let synthesisTime = 0;
let synthesisFrame = 0;

function vector(from, to, color) {
  const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const head = a => [to[0] - .105 * Math.cos(angle + a), to[1] - .105 * Math.sin(angle + a)];
  return polyline([from, to], project2D, color, 2.5)
    + polyline([head(-.5), to, head(.5)], project2D, color, 2.5);
}

function dyePath(t, angle) {
  return Array.from({ length: 41 }, (_, i) => {
    const time = t * i / 40;
    return [...transport(time, angle), time];
  });
}

function drawSynthesis(stage, progress) {
  byId('synthesis-progress').value = stage + progress;
  if (currentStage !== stage) {
    currentStage = stage;
    byId('synthesis-graph-description').textContent = synthesisNotes[stage];
    byId('synthesis-stage').textContent = `${stage + 1} / 4 · ${synthesisTitles[stage]}`;
    [...synthesisSteps.children].forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === stage));
    });
    const [heading, body] = examples[stage].children;
    byId('synthesis-explanation').innerHTML = `<h3>${heading.textContent}</h3>${body.innerHTML}`;
  }

  const axes = polyline([[-2, 0], [2, 0]], project2D, '#d8e0e6', 1)
    + polyline([[0, -1.75], [0, 1.75]], project2D, '#d8e0e6', 1)
    + label([2, 0], project2D, 'x') + label([0, 1.75], project2D, 'y');
  const ring = (radius, color, dash = '') => polyline(
    Array.from({ length: 91 }, (_, i) => {
      const angle = i * 2 * Math.PI / 90;
      return [radius * Math.cos(angle), radius * Math.sin(angle)];
    }), project2D, color, 1.4, dash);

  let graphic = axes;
  let readout;
  if (stage === 0) {
    graphic += ring(1, '#a9bac7', '3 5') + ring(Math.sqrt(q(progress)), blue)
      + ring(Math.sqrt(q(progress)) * .64, '#73b9df');
    graphic += label([Math.sqrt(q(progress)), 0], project2D, say('Shared concentration contour', '공통 등농도선'), blue);
    readout = `t = ${fmt(progress, 2)} · q(t) = ${fmt(q(progress), 2)} · ${say('concentration difference', '농도 차이')} = 0`;
  } else if (stage === 1) {
    const x = [1, 0];
    const dx = .37 * .5 / q(progress);
    const dy = .37 * angularSpeed;
    graphic += ring(1, '#a9bac7', '3 5')
      + vector(x, [1 + dx, dy], red) + vector(x, [1 + dx, -dy], red)
      + vector(x, [1 + dx, 0], blue) + dot(x, project2D, ink, 3.5);
    graphic += label([1 + dx, dy], project2D, 'v + w', red)
      + label([1 + dx, -dy], project2D, 'v − w', red)
      + label([1 + dx, 0], project2D, 'v', blue);
    readout = say('Equal posterior weights · ½ and ½', '두 방향의 사후 가중치 · ½과 ½');
  } else if (stage === 2) {
    const a = transport(progress, 0);
    const b = transport(progress, angularSpeed);
    graphic += ring(Math.sqrt(q(progress)), '#a9bac7', '3 5')
      + polyline(dyePath(progress, 0), project2D, blue, 2)
      + polyline(dyePath(progress, angularSpeed), project2D, red, 2)
      + dot(startPoint, project2D, ink, 3.5) + dot(a, project2D, blue, 4.5) + dot(b, project2D, red, 4.5)
      + label(a, project2D, 'v', blue) + label(b, project2D, 'v + w', red);
    const coordinates = (point) => '(' + point.map(x => fmt(x)).join(', ') + ')';
    readout = `t = ${fmt(progress, 2)} · v ${coordinates(a)} · v + w ${coordinates(b)}`;
  } else {
    const project3D = G.camera({ bound: 1.65, height: 3, width: 640, pixels: 360, yaw: 28 });
    const projectTime = ([x, y, t]) => project3D([x, y, 3 * t]);
    const middle = [...transport(.5, angularSpeed), .5];
    const end = [...transport(progress, angularSpeed), progress];
    graphic = polyline([[-1.65, 0, 0], [1.65, 0, 0]], projectTime, '#a9bac7', 1)
      + polyline([[0, -1.65, 0], [0, 1.65, 0]], projectTime, '#a9bac7', 1)
      + polyline([[0, 0, 0], [0, 0, 1]], projectTime, '#a9bac7', 1)
      + label([1.65, 0, 0], projectTime, 'x') + label([0, 1.65, 0], projectTime, 'y')
      + label([0, 0, 1], projectTime, 't')
      + polyline(dyePath(1, angularSpeed), projectTime, '#cbd6df', 1.4, '3 4')
      + polyline(dyePath(Math.min(.5, progress), angularSpeed), projectTime, blue, 3);
    if (progress >= .5) {
      graphic += polyline([middle, ...dyePath(progress, angularSpeed).filter(p => p[2] > .5)], projectTime, red, 3)
        + dot(middle, projectTime, ink, 4) + label(middle, projectTime, 'u = ½');
    }
    graphic += dot(end, projectTime, red, 4.5) + label([...startPoint, 0], projectTime, 's = 0');
    if (progress >= .995) graphic += label(end, projectTime, 't = 1', red);
    readout = say('Interval split at u = ½ · angles add: π/4 + π/4 = π/2',
      'u = ½에서 구간 분할 · 각도 합: π/4 + π/4 = π/2');
  }
  synthesis.innerHTML = graphic;
  byId('synthesis-readout').textContent = readout;
}

function pauseSynthesis() {
  if (synthesisFrame) cancelAnimationFrame(synthesisFrame);
  synthesisFrame = 0;
  synthesisPlay.textContent = say('Play synthesis', '전체 흐름 재생');
  synthesisPlay.setAttribute('aria-pressed', 'false');
}

for (const [i, title] of synthesisTitles.entries()) {
  const step = document.createElement('button');
  step.type = 'button';
  step.textContent = `${i + 1}. ${title}`;
  step.addEventListener('click', () => {
    pauseSynthesis();
    drawSynthesis(i, 1);
  });
  synthesisSteps.append(step);
}

synthesisPlay.addEventListener('click', () => {
  if (synthesisFrame) return pauseSynthesis();
  synthesisTime = 0;
  drawSynthesis(0, 0);
  synthesisPlay.textContent = say('Pause synthesis', '재생 멈춤');
  synthesisPlay.setAttribute('aria-pressed', 'true');
  const start = performance.now();
  function frame(now) {
    synthesisTime = Math.min(4 * stageDuration, now - start);
    const stage = Math.min(3, Math.floor(synthesisTime / stageDuration));
    drawSynthesis(stage, Math.min(1, (synthesisTime / stageDuration - stage) / .78));
    if (synthesisTime < 4 * stageDuration) synthesisFrame = requestAnimationFrame(frame);
    else pauseSynthesis();
  }
  synthesisFrame = requestAnimationFrame(frame);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseSynthesis();
});
pauseSynthesis();
drawSynthesis(0, 0);

const pageHeader = document.querySelector('.project-header');
const headerSize = new ResizeObserver(() => {
  document.documentElement.style.setProperty('--project-header-height', `${pageHeader.offsetHeight}px`);
});
headerSize.observe(pageHeader);

const links = [...byId('contents').querySelectorAll('a')];
function updateIndex() {
  let active = links[0];
  for (const link of links) {
    if (document.querySelector(link.hash).getBoundingClientRect().top < pageHeader.offsetHeight + 75) active = link;
    link.removeAttribute('aria-current');
  }
  active.setAttribute('aria-current', 'location');
}
window.addEventListener('scroll', updateIndex, { passive: true });
updateIndex();
})();
