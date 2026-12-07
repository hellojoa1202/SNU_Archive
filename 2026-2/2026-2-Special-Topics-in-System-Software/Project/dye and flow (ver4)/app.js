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
const timeInk = 'var(--symbol-time)';
const probeInk = 'var(--symbol-probe)';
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
    + label([-limit, -limit, height], project, 't', timeInk);
  return { project, axes, height, planeAt };
}

const meanCase = byId('mean-case');
const meanEnd = byId('mean-end');
const meanModel = MeanFlowWeights;
const modelColor = '#74458b';
let meanFlowKey;
let meanRuns;
const eulerColor = '#8a640a';

function referenceRun(point, s, t) {
  return A.integrate([point], {
    T0: s, T1: t, nfe: meanModel.referenceNfe, method: 'heun', velocity: M.velocity
  }).paths[0];
}

function endpointInset(id, reference, predictions, window = predictions.map(item => item[0])) {
  const radius = Math.max(.01, ...window.map(point => distance(point, reference))) * 1.13;
  const origin = [240, 114];
  const delta = 84 / radius;
  const project = ([x, y]) => [origin[0] + delta * (x - reference[0]), origin[1] - delta * (y - reference[1])];
  let svg = '<rect x="46" y="14" width="388" height="198" rx="5" fill="#f8fbfd" stroke="#deeaef"/>';
  for (const r of [42, 84]) svg += `<circle cx="240" cy="114" r="${r}" fill="none" stroke="#c5d7e1" stroke-dasharray="3 4"/>`;
  svg += '<path d="M138 114 H342 M240 19 V209" stroke="#d7e4eb" fill="none"/>';
  for (const [point, color] of predictions) {
    svg += polyline([reference, point], project, color, 1.6, '3 3') + dot(point, project, color, 5.2);
  }
  svg += dot(reference, project, blue, 4.1);
  svg += `<text x="240" y="231" text-anchor="middle" fill="#526a7b">${say('Outer ring radius', '바깥 원의 반지름')} = ${fmt(radius, 3)}</text>`;
  byId(id).innerHTML = svg;
}

function meanRunsForCase(index) {
  if (meanRuns?.index === index) return meanRuns.rows;
  const { point, s, times } = meanModel.cases[index];
  const tangent = M.velocity(point, s);
  const rows = times.map(t => {
    const path = referenceRun(point, s, t);
    const reference = path.at(-1);
    const euler = point.map((x, i) => x + (t - s) * tangent[i]);
    const learned = MeanFlowDemo.predict(meanModel, point, s, t);
    return { t, path, reference, euler, learned, eulerError: distance(euler, reference), learnedError: distance(learned, reference) };
  });
  meanRuns = { index, rows };
  return rows;
}

function drawMeanErrorHistory(rows, row, s) {
  const yMax = Math.max(.02, Math.ceil(Math.max(...rows.flatMap(x => [x.eulerError, x.learnedError])) * 20) / 20);
  const chart = chartFrame({ xMin: 0, xMax: rows.at(-1).t - s, yMax, bottom: 155, xName: 'Δt', yTicks: [0, yMax / 2, yMax] });
  const duration = row.t - s;
  let svg = chart.markup + polyline([[duration, 0], [duration, yMax]], chart.project, timeInk, 1, '3 4');
  for (const [key, color] of [['eulerError', eulerColor], ['learnedError', modelColor]]) {
    svg += polyline(rows.map(entry => [entry.t - s, entry[key]]), chart.project, color, 2.2);
    svg += rows.map(entry => dot([entry.t - s, entry[key]], chart.project, color, entry === row ? 4.5 : 2.6)).join('');
  }
  byId('mean-flow-history').innerHTML = svg;
}

function selectMeanTimes() {
  const { times } = meanModel.cases[Number(meanCase.value)];
  meanEnd.replaceChildren(...times.map(t => new Option(t.toFixed(2), t)));
  meanEnd.selectedIndex = times.length - 1;
}

function drawMeanFlow() {
  const index = Number(meanCase.value);
  const { point: start, s } = meanModel.cases[index];
  const t = Number(meanEnd.value);
  const key = index + ':' + t;
  if (key === meanFlowKey) return;
  meanFlowKey = key;
  const rows = meanRunsForCase(index);
  const row = rows.find(candidate => candidate.t === t);
  const { path, reference, euler, learned, eulerError, learnedError } = row;
  const samples = path.filter((_, i) => i % 32 === 0);
  const points = [...samples, euler, learned];
  const limits = [0, 1].map(i => [
    Math.min(...points.map(p => p[i])), Math.max(...points.map(p => p[i]))
  ]);
  const center = limits.map(([lo, hi]) => (lo + hi) / 2);
  const scale = Math.min(440 / Math.max(.18, limits[0][1] - limits[0][0]), 190 / Math.max(.18, limits[1][1] - limits[1][0]));
  const project = ([x, y]) => [350 + scale * (x - center[0]), 141 - scale * (y - center[1])];
  const frame = '<rect x="36" y="12" width="628" height="254" rx="4" fill="#fafcfd" stroke="#e1e9ed"/>';
  const grid = [1, 2, 3, 4].map(i =>
    '<path d="M' + (36 + i * 628 / 5) + ',12 V266 M36,' + (12 + i * 254 / 5) + ' H664" stroke="#eaf0f3" fill="none"/>'
  ).join('');
  byId('mean-flow-curve').innerHTML = frame + grid
    + '<text x="654" y="286" text-anchor="end" fill="#5b6b76">x₁</text><text x="19" y="28" fill="#5b6b76">x₂</text>'
    + polyline(samples, project, blue, 4)
    + polyline([start, euler], project, '#8a640a', 2, '4 5')
    + polyline([start, learned], project, modelColor, 2)
    + dot(start, project, ink, 4) + label(start, project, 'xₛ', ink, -22, -8)
    + dot(euler, project, '#8a640a', 4) + dot(learned, project, modelColor, 5)
    + dot(reference, project, blue, 3.3)
    + label(reference, project, say('reference', '기준점'), blue, -42, -10)
    + label(euler, project, 'Euler', '#8a640a', 8, 14)
    + label(learned, project, say('learned', '모델 예측'), modelColor, 8, -9);
  endpointInset('mean-flow-inset', reference, [[euler, eulerColor], [learned, modelColor]]);
  drawMeanErrorHistory(rows, row, s);
  byId('mean-flow-result').textContent = `#${index + 1} · s = ${fmt(s, 2)} · t = ${fmt(t, 2)} · Δt = ${fmt(t - s, 2)} · ${say('endpoint error', '끝점 오차')} · Euler ${eulerError.toExponential(2)} · ${say('learned', '모델')} ${learnedError.toExponential(2)}`;
  const difference = Math.abs(eulerError - learnedError);
  const observation = difference < .0005
    ? say('The two predictions are about equally far from the blue Heun reference for this interval.', '이 구간에서는 두 예측이 파란 Heun 기준점에서 비슷하게 떨어져 있다.')
    : learnedError < eulerError
      ? say('For this interval, the purple prediction lands closer to the blue Heun reference.', '이 구간에서는 보라색 모델 예측이 파란 Heun 기준점에 더 가깝다.')
      : say('For this interval, the gold Euler prediction lands closer to the blue Heun reference.', '이 구간에서는 황토색 Euler 예측이 파란 Heun 기준점에 더 가깝다.');
  byId('mean-flow-observation').textContent = observation;
}

selectMeanTimes();
drawMeanFlow();
meanCase.addEventListener('change', () => {
  selectMeanTimes();
  drawMeanFlow();
});
meanEnd.addEventListener('input', drawMeanFlow);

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
  byId('map-errors').innerHTML = svg + label([3, minPower], project, 'NFE', 'var(--symbol-budget)', 22, 22);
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
  byId('map-plot').innerHTML = axes + polyline(planeAt(z(u)), project, timeInk, 1, '3 4')
    + polyline(direct3, project, blue, 4)
    + polyline([...first3, ...second3.slice(1)], project, red, 2, '4 4')
    + label(direct3[0], project, 's') + dot(first3.at(-1), project, red, 4)
    + label(first3.at(-1), project, 'u', timeInk) + dot(direct3.at(-1), project, blue, 4)
    + dot(second3.at(-1), project, red, 2.5) + label(second3.at(-1), project, 't');
  const gap = Math.hypot(...direct.at(-1).map((q, i) => q - second.at(-1)[i]));
  byId('map-result').textContent = `#${byId('particle').value} · ${say('composition residual', '합성 잔차')} = ${gap.toExponential(2)} · NFE ${budget} = ${firstBudget} + ${budget - firstBudget} · ${drawMapErrors(start, s, u, t, budget)}`;
}

for (const id of ['split', 'budget']) {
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
      drawMap();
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
byId('camera-yaw').addEventListener('input', drawMap);
byId('camera-reset').addEventListener('click', drawMap);
new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) drawMap();
}).observe(byId('heun-composition'));
const ready = new MutationObserver(() => {
  if (!LightLab.ready) return;
  drawMap();
  ready.disconnect();
});
ready.observe(byId('top'), { attributes: true, attributeFilter: ['aria-busy'] });

const demos = [
  ['exposure', ['time', 'particle', 'play', 'resample'], p => ({ particle: 1, time: .05 + .9 * p })],
  ['space-section', ['space-time', 'space-particle', 'camera-yaw', 'camera-tilt', 'space-count', 'camera-reset'],
    p => ({ 'space-time': .12 + .80 * p })],
  ['geometry-section', ['probe-x', 'probe-y', 'geo-time'],
    p => ({ 'geo-time': .22 + .57 * p, 'probe-x': -.8 + 1.6 * p, 'probe-y': .55 * Math.sin(Math.PI * p) })],
  ['approximation', ['bias', 'window', 'steps', 'reset', 'error-time'],
    p => ({ bias: p < .5 ? .45 : 0, 'error-time': .12 + .78 * p })],
  ['cost-section', ['nfe-budget', 'solver-time'],
    p => ({ 'solver-time': .4 + .55 * p })],
  ['map-section', ['map-shift'], p => ({ 'map-shift': p < .25 ? 0 : Math.round(125 * p) })],
  ['heun-composition', ['split', 'budget'], p => ({ split: .15 + .69 * p })]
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
  'heun-composition': 'budget'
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
const synthesisFrameSelect = byId('synthesis-frame');
const examples = [...byId('synthesis-source').children];
const synthesisTitles = [
  say('Equal dye concentration', '같은 물감 농도'), say('Average of opposite rotations', '반대 회전 속도의 평균'),
  say('Two tracer endpoints', '추적점의 두 도착 위치'), say('Flow map composition in 3D', '3D에서 보는 흐름 사상 합성')
];
const synthesisNotes = [
  say('Compare the blue plumes as they spread. Both rings enclose the same mass. The numbered tracer can move to a different part of the ring when rotation is present.', '파란 물감이 퍼지는 모습을 비교해 보자. 두 점선 원은 같은 양의 물감을 감싼다. 회전을 더하면 번호가 붙은 추적점은 원의 다른 위치로 이동한다.'),
  say('The arrows show velocity relative to the plume center. The right panel adds a component tangent to the concentration contours.', '화살표는 물감 중심에 대한 상대속도다. 오른쪽에서는 등농도선에 접하는 회전 속도가 더해진다.'),
  say('The same starting points are paired by color across the two panels. The concentration stays identical while the trajectories separate.', '같은 출발점에는 두 그림에서 같은 색을 붙였다. 농도는 계속 같지만 대응하는 입자들의 경로가 갈라진다.'),
  say('The rings bound a fixed mass at each time. The highlighted curves reach the same endpoint whether the rotating map is applied directly or split at u.', '시간별 원은 일정한 질량을 감싼다. 회전 사상을 한 번에 적용해도, u에서 나눠 합성해도 강조된 경로는 같은 끝점에 닿는다.')
];
synthesis.insertAdjacentElement('beforebegin', byId('synthesis-graph-description'));
synthesis.setAttribute('aria-describedby', 'synthesis-graph-description');
const q = t => 1 + t;
const startPoint = [1, 0];
let angularSpeed = Math.PI / 2;
const transport = (t, angle, point = startPoint) => E.dyeMap(point, 0, t, angle, q);
const plumeCenter = t => synthesisFrameSelect.value === 'tank' ? [.28 * t, .94 - 1.7 * t] : [0, 0];
function shownDyePoint([x, y], t) {
  const [mx, my] = plumeCenter(t);
  return [x + mx, y + my];
}
const stageDuration = 5400;
const panelCenters = [180, 540];
const palette = ['#946023', '#9c4460', '#256b9a', '#28705a', '#7361a1', '#76533c'];
const tracers = [startPoint, [.2, .65], [-.73, .55], [-.84, -.35], [-.18, -.89], [.59, -.50]];
const midpointControl = byId('synthesis-midpoint');
let currentStage = -1;
let currentProgress = 0;
let synthesisTime = 0;
let synthesisFrame = 0;

function circlePoints(radius, time = 0) {
  return Array.from({ length: 65 }, (_, i) => {
    const theta = i * Math.PI / 32;
    return [radius * Math.cos(theta), radius * Math.sin(theta), time];
  });
}

function projectedVector(from, to, project, color, width = 1.5) {
  const a = project(from);
  const b = project(to);
  if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 2) return '';
  const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const head = offset => [b[0] - 5 * Math.cos(angle + offset), b[1] - 5 * Math.sin(angle + offset)];
  return polyline([a, b], p => p, color, width)
    + polyline([head(-.5), b, head(.5)], p => p, color, width);
}

function dyePath(from, to, angle, point = startPoint) {
  return Array.from({ length: 33 }, (_, i) => {
    const time = from + (to - from) * i / 32;
    return [...transport(time, angle, point), time];
  });
}

function drawDyePanel(index, stage, t) {
  const center = panelCenters[index];
  const panelProject = ([x, y]) => [center + 66 * x, 180 - 66 * y];
  const project = point => panelProject(shownDyePoint(point, t));
  const projectHistory = ([x, y, time]) => panelProject(shownDyePoint([x, y], time));
  const [dyeX, dyeY] = project([0, 0]);
  const omega = index ? angularSpeed : 0;
  const name = index ? say('With rotation', '회전 있음') : say('Without rotation', '회전 없음');
  const gradientRadius = 4.5;
  const stops = Array.from({ length: 19 }, (_, i) => {
    const r = gradientRadius * i / 18;
    const density = E.dyeDensity([r, 0], t, q);
    return `<stop offset="${i / 18}" stop-color="#438db1" stop-opacity="${fmt(density * 2 * Math.PI * .67, 4)}"/>`;
  }).join('');
  const panel = `x="${center - 161}" y="31" width="322" height="299" rx="5"`;
  let svg = `<defs><radialGradient id="dye-density-${index}" gradientUnits="userSpaceOnUse" cx="${num(dyeX)}" cy="${num(dyeY)}" r="${gradientRadius * 66}">${stops}</radialGradient>
    <clipPath id="dye-panel-${index}"><rect ${panel}/></clipPath></defs>
    <rect ${panel} fill="#f7fafc" stroke="#d8e4eb"/>
    <g clip-path="url(#dye-panel-${index})"><rect ${panel} fill="url(#dye-density-${index})"/>`;
  for (const tick of [-2, -1, 0, 1, 2]) {
    svg += polyline([[tick, -2.25], [tick, 2.25]], panelProject, '#42657d35', .8)
      + polyline([[-2.45, tick], [2.45, tick]], panelProject, '#42657d35', .8);
  }
  if (synthesisFrameSelect.value === 'tank') {
    svg += polyline([plumeCenter(0), plumeCenter(t)], panelProject, '#38576b', 1.8, '3 4')
      + dot(plumeCenter(0), panelProject, '#38576b', 2.5)
      + label(plumeCenter(0), panelProject, say('Release', '투입 위치'), '#38576b', 8, -7);
  }
  for (const radius of [.6, 1, 1.4, 1.8]) {
    svg += polyline(circlePoints(radius * Math.sqrt(q(t))), project, radius === 1 ? '#3a6884' : '#7198af', radius === 1 ? 1.6 : .85, radius === 1 ? '4 4' : '');
  }
  svg += dot([0, 0], project, '#163d57', 3.3)
    + label([0, 0], project, say('Center', '물감 중심'), '#163d57', -61, 14);
  if (stage === 0) {
    const tagged = transport(t, omega);
    svg += dot(tagged, project, '#995216', 3.4) + label(tagged, project, '1', '#995216', 5, 11);
  }
  if (stage === 1) {
    for (const x of [-1.5, -1, -.5, 0, .5, 1, 1.5]) {
      for (const y of [-1.5, -1, -.5, 0, .5, 1, 1.5]) {
        const dx = .23 * (.5 * x / q(t) - omega * y);
        const dy = .23 * (.5 * y / q(t) + omega * x);
        svg += projectedVector([x, y], [x + dx, y + dy], project, '#436580a0', 1);
      }
    }
    const at = startPoint;
    const radial = [at[0] + .32 * .5 * at[0] / q(t), 0];
    const total = [radial[0], .32 * omega * at[0]];
    const opposite = [radial[0], -.32 * omega * at[0]];
    svg += dot(at, project, ink, 3)
      + projectedVector(at, radial, project, '#285f84', 2.5)
      + label(radial, project, 'v', '#285f84', 7, 16);
    if (index) {
      svg += projectedVector(radial, total, project, '#926018', 2)
        + projectedVector(at, total, project, '#a14961', 2.5)
        + polyline([at, opposite], project, '#a14961', 1.7, '3 3')
        + label(opposite, project, 'v − w', '#a14961', 6, 13)
        + label(total, project, 'v + w', '#a14961', 6, -5)
        + label([radial[0], total[1] / 2], project, 'w', '#926018', 7, 0);
    }
  }
  if (stage === 2) {
    tracers.forEach((point, i) => {
      const end = transport(t, omega, point);
      svg += polyline(dyePath(0, t, omega, point), projectHistory, palette[i], i === 0 ? 2.8 : 1.6)
        + dot([...point, 0], projectHistory, '#233847', 2.4)
        + dot(end, project, palette[i], i === 0 ? 5.2 : 3.7)
        + label(end, project, String(i + 1), palette[i], 6, -5);
    });
  }
  return svg + `</g><text x="${center}" y="20" text-anchor="middle" class="dye-panel-title">${name}</text>`;
}

function drawDyeVolume(progress, midpoint) {
  const project3D = G.camera({ bound: 2.4, height: 3.15, width: 720, pixels: 380, yaw: 29, tilt: 23 });
  const projectTime = ([x, y, t]) => project3D([...shownDyePoint([x, y], t), 3.15 * t]);
  const rings = [0, .25, .5, .75, 1];
  const radius = t => Math.sqrt(q(t));
  const mid = [...transport(midpoint, angularSpeed), midpoint];
  const end = [...transport(progress, angularSpeed), progress];
  let svg = '';
  for (let i = 0; i < 12; i++) {
    const angle = i * Math.PI / 6;
    svg += polyline(rings.map(t => [radius(t) * Math.cos(angle), radius(t) * Math.sin(angle), t]),
      projectTime, '#c6d7e3', .9);
  }
  for (const t of rings) {
    svg += polyline(circlePoints(radius(t), t), projectTime, '#a3b9ca', .95, '3 4');
  }
  const slice = circlePoints(radius(progress), progress);
  svg += polyline(slice, projectTime, '#e4eff5', 1).replace('fill="none"', 'fill="#e4eff5" fill-opacity=".72"')
    + polyline(slice, projectTime, '#7298af', 1.5);
  svg += polyline([[0, 0, 0], [0, 0, 1]], projectTime, '#859eaf', 1, '3 4');
  const timeAxis = ([x, y, t]) => project3D([x, y, 3.15 * t]);
  svg += polyline([[-1.55, -.55, 0], [-1.55, -.55, 1]], timeAxis, timeInk, 1)
    + label([-1.55, -.55, 1], timeAxis, 't', timeInk, 6, -10);
  tracers.slice(1).forEach((point, i) => {
    svg += polyline(dyePath(0, progress, angularSpeed, point), projectTime, palette[i + 1] + '78', 1.4);
  });
  svg += polyline(dyePath(0, progress, 0), projectTime, '#5e7e98', 1.8, '4 4')
    + polyline(dyePath(0, Math.min(midpoint, progress), angularSpeed), projectTime, blue, 3.5);
  if (progress >= midpoint) {
    svg += polyline(dyePath(midpoint, progress, angularSpeed), projectTime, red, 3.5)
      + dot(mid, projectTime, timeInk, 4.2) + label(mid, projectTime, 'u = ' + fmt(midpoint, 2), timeInk);
  }
  svg += dot([...startPoint, 0], projectTime, ink, 3.5)
    + label([...startPoint, 0], projectTime, 's = 0')
    + dot(end, projectTime, progress < midpoint ? blue : red, 5);
  if (progress >= .995) svg += label(end, projectTime, 't = 1', timeInk);
  return svg;
}

// Semi-Lagrangian advection and explicit diffusion in a prescribed 2D flow.
const tank = byId('dye-tank');
const tankContext = tank.getContext('2d');
const tankFrame = tankContext.createImageData(tank.width, tank.height);
const tankDt = 1 / 78;
const tankDx = 1 / 96;
const dyeDiffusion = .0008 * tankDt / tankDx ** 2;
const gridSize = tank.width * tank.height;
const previousX = new Float32Array(gridSize);
const previousY = new Float32Array(gridSize);
const tankStates = [];
const defaultVortices = [[1.45, .37, 12, .24], [1.64, .60, -14, .22], [1.72, .79, 9, .27]];
const tankDiagram = tank.closest('.tank-diagram');
let lastTankFrame = -1;
let tankVectors = '';
let tankTrace = [];

function tankVelocity(x, y, vortices) {
  let vx = .32 * (y - .18);
  let vy = .61;
  for (const [cx, cy, spin, radius] of vortices) {
    const dx = x - cx;
    const dy = y - cy;
    const angular = spin * Math.exp(-(dx * dx + dy * dy) / radius ** 2);
    vx -= angular * dy;
    vy += angular * dx;
  }
  return [vx, vy];
}

function setTankScenario(seed) {
  const random = M.rng(seed);
  const spread = () => 2 * random() - 1;
  const inlet = seed ? 1.55 + .45 * spread() : 1.53;
  const width = seed ? .04 + .017 * spread() : .042;
  const vortices = seed ? defaultVortices.map(([x, y, spin, radius]) =>
    [x + .32 * spread(), y + .08 * spread(), spin + 7 * spread(), radius + .04 * spread()]
  ) : defaultVortices;
  const initialDye = new Float32Array(gridSize);
  for (let row = 0; row < tank.height; row++) {
    const y = row * tankDx;
    for (let col = 0; col < tank.width; col++) {
      const x = col * tankDx;
      const i = row * tank.width + col;
      const [vx, vy] = tankVelocity(x, y, vortices);
      previousX[i] = col - vx * tankDt / tankDx;
      previousY[i] = row - vy * tankDt / tankDx;
      const center = inlet + .019 * Math.sin(71 * y);
      initialDye[i] = Math.exp(-(((x - center) / width) ** 2 + ((y - .155) / .081) ** 2))
        + .42 * Math.exp(-(((x - inlet + .04) / .081) ** 2 + ((y - .245) / .034) ** 2));
    }
  }
  let arrows = '';
  for (let y = 11; y < tank.height - 7; y += 14) {
    for (let x = 14; x < tank.width - 12; x += 20) {
      const [vx, vy] = tankVelocity(x * tankDx, y * tankDx, vortices);
      const speed = Math.hypot(vx, vy);
      if (speed < .035) continue;
      const scale = Math.min(9 / speed, 7);
      const endX = x + scale * vx;
      const endY = y + scale * vy;
      const theta = Math.atan2(vy, vx);
      arrows += `M${x},${y} L${num(endX)},${num(endY)}`;
      for (const offset of [-.56, .56]) {
        arrows += ` M${num(endX)},${num(endY)} L${num(endX - 2 * Math.cos(theta + offset))},${num(endY - 2 * Math.sin(theta + offset))}`;
      }
    }
  }
  tankVectors = `<path d="${arrows}" fill="none" stroke="#376470" stroke-opacity=".52" stroke-width=".62"/>`;
  tankTrace = [[inlet, .16]];
  for (let step = 0; step < 78; step++) {
    const p = tankTrace.at(-1);
    const initial = tankVelocity(...p, vortices);
    const mid = p.map((value, j) => value + .5 * tankDt * initial[j]);
    const v = tankVelocity(...mid, vortices);
    tankTrace.push(p.map((value, j) => value + tankDt * v[j]));
  }
  startPoint[0] = inlet / 1.53;
  angularSpeed = Math.PI / 2 * vortices[0][2] / 12;
  byId('radial-parameters').value = `r₀ = ${fmt(startPoint[0])} · ω = ${fmt(angularSpeed)} rad · q(t) = 1 + t · D = ½`;
  updateTankConclusion();
  tankStates.length = 0;
  tankStates.push(initialDye);
  lastTankFrame = -1;
  tankDiagram.style.setProperty('--tank-inlet', (100 * inlet / (tank.width * tankDx)).toFixed(2) + '%');
  byId('tank-preset').value = seed ? say('Seed ', '시드 ') + seed : say('Baseline flow', '기본 물길');
}
setTankScenario(0);

function dyeAt(grid, x, y) {
  if (x < 0 || y < 0 || x >= tank.width || y >= tank.height) return 0;
  return grid[y * tank.width + x];
}

function advanceDye(grid) {
  const moved = new Float32Array(gridSize);
  const next = new Float32Array(gridSize);
  for (let i = 0; i < gridSize; i++) {
    const x = Math.floor(previousX[i]);
    const y = Math.floor(previousY[i]);
    const a = previousX[i] - x;
    const b = previousY[i] - y;
    moved[i] = (1 - b) * ((1 - a) * dyeAt(grid, x, y) + a * dyeAt(grid, x + 1, y))
      + b * ((1 - a) * dyeAt(grid, x, y + 1) + a * dyeAt(grid, x + 1, y + 1));
  }
  for (let y = 0; y < tank.height; y++) {
    for (let x = 0; x < tank.width; x++) {
      const i = y * tank.width + x;
      const neighbors = dyeAt(moved, x - 1, y) + dyeAt(moved, x + 1, y)
        + dyeAt(moved, x, y - 1) + dyeAt(moved, x, y + 1);
      next[i] = moved[i] + dyeDiffusion * (neighbors - 4 * moved[i]);
    }
  }
  return next;
}

function updateTankConclusion() {
  const noRotation = transport(1, 0);
  const rotated = transport(1, angularSpeed);
  const gap = Math.hypot(...rotated.map((x, j) => x - noRotation[j]));
  const point = x => '(' + x.map(v => fmt(v)).join(', ') + ')';
  byId('tank-result-endpoints').textContent = say(
    `Relative to the dye center at t = 1, the tracer reaches ${point(noRotation)} without rotation and ${point(rotated)} with rotation. The plumes have identical concentrations and the tracer endpoints are ${fmt(gap)} units apart.`,
    `t = 1에 물감 중심을 기준으로 보면 회전이 없을 때는 ${point(noRotation)}, 회전이 있을 때는 ${point(rotated)}에 도착한다. 두 물감 덩어리의 농도 차이는 0이고, 추적점의 도착 위치는 ${fmt(gap)}만큼 떨어져 있다.`);
}

function drawDyeTank(progress) {
  const frame = Math.round(Math.max(0, Math.min(1, progress)) * 78);
  if (frame === lastTankFrame) return;
  lastTankFrame = frame;
  byId('dye-tank-time').value = `t = ${fmt(frame / 78, 2)}`;
  byId('tank-time-manual').value = fmt(frame / 78, 2);
  byId('tank-time-manual-value').value = fmt(frame / 78, 2);
  while (tankStates.length <= frame) tankStates.push(advanceDye(tankStates.at(-1)));
  const concentration = tankStates[frame];
  const pixels = tankFrame.data;
  for (let i = 0; i < gridSize; i++) {
    const optical = 1 - Math.exp(-4.2 * concentration[i]);
    const offset = 4 * i;
    pixels[offset] = 236 - 211 * optical;
    pixels[offset + 1] = 248 - 145 * optical;
    pixels[offset + 2] = 254 - 82 * optical;
    pixels[offset + 3] = 255;
  }
  tankContext.putImageData(tankFrame, 0, 0);
  const trace = tankTrace.slice(0, frame + 1);
  const project = ([x, y]) => [x / tankDx, y / tankDx];
  byId('tank-flow-overlay').innerHTML = tankVectors
    + polyline(trace, project, '#995216', .92)
    + dot(trace.at(-1), project, '#fff4e2', 2.6)
    + dot(trace.at(-1), project, '#995216', 2);
}

const tankReplay = byId('tank-replay');
let tankReplayFrame = 0;

function stopTankReplay() {
  if (tankReplayFrame) cancelAnimationFrame(tankReplayFrame);
  tankReplayFrame = 0;
  tankReplay.textContent = say('Replay dye release', '물감 투입 다시 보기');
  tankReplay.setAttribute('aria-pressed', 'false');
}

byId('tank-random').addEventListener('click', () => {
  pauseSynthesis();
  stopTankReplay();
  const [random] = crypto.getRandomValues(new Uint32Array(1));
  setTankScenario(1 + random % 999999);
  drawSynthesis(currentStage, currentProgress);
  drawDyeTank(0);
  tankReplay.click();
});

tankReplay.addEventListener('click', () => {
  if (tankReplayFrame) return stopTankReplay();
  pauseSynthesis();
  tankReplay.textContent = say('Pause dye release', '물감 장면 멈춤');
  tankReplay.setAttribute('aria-pressed', 'true');
  const start = performance.now();
  function frame(now) {
    const t = Math.max(0, Math.min(1, (now - start) / 5500));
    drawDyeTank(t);
    if (t < 1) tankReplayFrame = requestAnimationFrame(frame);
    else stopTankReplay();
  }
  tankReplayFrame = requestAnimationFrame(frame);
});

byId('tank-time-manual').addEventListener('input', event => {
  pauseSynthesis();
  stopTankReplay();
  drawDyeTank(Number(event.currentTarget.value));
});

function drawSynthesis(stage, progress, syncTank = true) {
  currentProgress = progress;
  byId('synthesis-local-time').value = fmt(progress, 2);
  byId('synthesis-local-time-value').value = fmt(progress, 2);
  if (syncTank) drawDyeTank((stage + progress) / 4);
  byId('synthesis-progress').value = stage + progress;
  if (currentStage !== stage) {
    currentStage = stage;
    byId('synthesis-midpoint-control').hidden = stage !== 3;
    byId('synthesis-graph-description').textContent = synthesisNotes[stage];
    byId('synthesis-stage').textContent = `${stage + 1} / 4 · ${synthesisTitles[stage]}`;
    [...synthesisSteps.children].forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === stage));
    });
    const [heading, body] = examples[stage].children;
    byId('synthesis-explanation').innerHTML = `<h3>${heading.textContent}</h3>${body.innerHTML}`;
  }

  const midpoint = Number(midpointControl.value);
  if (stage === 3) {
    synthesis.innerHTML = drawDyeVolume(progress, midpoint);
  } else {
    const scale = stage === 0 ? `<defs><linearGradient id="dye-scale"><stop offset="0" stop-color="#f7fafc"/><stop offset="1" stop-color="#80b1c9"/></linearGradient></defs>
      <text x="312" y="353" text-anchor="end" fill="${ink}">${say('Concentration', '농도')}</text>
      <rect x="328" y="344" width="115" height="9" rx="2" fill="url(#dye-scale)" stroke="#d8e4eb"/>
      <text x="328" y="372" text-anchor="middle" fill="${ink}">0</text>
      <text x="443" y="372" text-anchor="middle" fill="${ink}">1/(2π)</text>` : '';
    synthesis.innerHTML = drawDyePanel(0, stage, progress) + drawDyePanel(1, stage, progress) + scale;
  }
  const t = `t = ${fmt(progress, 2)}`;
  const coordinates = point => '(' + point.map(x => fmt(x)).join(', ') + ')';
  const direct = transport(1, angularSpeed);
  const composed = E.dyeMap(transport(midpoint, angularSpeed), midpoint, 1, angularSpeed, q);
  const residual = Math.hypot(...direct.map((value, i) => value - composed[i]));
  const readings = [
    `${t} · ${say('Plume center', '물감 중심')} ${coordinates(plumeCenter(progress))} · q(t) = ${fmt(q(progress), 2)} · ${say('density difference', '농도 차이')} = 0`,
    `${t} · ${say('radial coefficient', '반지름 방향 계수')} D/q(t) = ${fmt(.5 / q(progress))} · ω = ${fmt(angularSpeed)} rad`,
    `${t} · ${say('tracer 1', '추적 입자 1')} · ${say('without rotation', '회전 없음')} ${coordinates(shownDyePoint(transport(progress, 0), progress))} / ${say('with rotation', '회전 있음')} ${coordinates(shownDyePoint(transport(progress, angularSpeed), progress))}`,
    `u = ${fmt(midpoint, 2)} · ${say('rotation over the two intervals', '두 구간의 회전각')} · ${fmt(midpoint * angularSpeed * 180 / Math.PI, 1)}° + ${fmt((1 - midpoint) * angularSpeed * 180 / Math.PI, 1)}° = ${fmt(angularSpeed * 180 / Math.PI, 1)}° · ${say('endpoint gap', '끝점 차이')} ${residual.toExponential(1)}`
  ];
  byId('synthesis-readout').textContent = readings[stage];
}
synthesisFrameSelect.addEventListener('change', () => drawSynthesis(currentStage, currentProgress, false));
midpointControl.addEventListener('input', () => {
  pauseSynthesis();
  stopTankReplay();
  drawSynthesis(currentStage, currentProgress);
});
byId('synthesis-local-time').addEventListener('input', event => {
  pauseSynthesis();
  stopTankReplay();
  drawSynthesis(currentStage, Number(event.currentTarget.value));
});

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
    stopTankReplay();
    drawSynthesis(i, 1);
  });
  synthesisSteps.append(step);
}

synthesisPlay.addEventListener('click', () => {
  if (synthesisFrame) return pauseSynthesis();
  stopTankReplay();
  synthesisTime = 0;
  drawSynthesis(0, 0);
  synthesisPlay.textContent = say('Pause synthesis', '재생 멈춤');
  synthesisPlay.setAttribute('aria-pressed', 'true');
  const start = performance.now();
  function frame(now) {
    synthesisTime = Math.max(0, Math.min(4 * stageDuration, now - start));
    const stage = Math.min(3, Math.floor(synthesisTime / stageDuration));
    drawSynthesis(stage, Math.min(1, (synthesisTime / stageDuration - stage) / .78));
    if (synthesisTime < 4 * stageDuration) synthesisFrame = requestAnimationFrame(frame);
    else pauseSynthesis();
  }
  synthesisFrame = requestAnimationFrame(frame);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pauseSynthesis();
    stopTankReplay();
  }
});
pauseSynthesis();
stopTankReplay();
drawSynthesis(0, 0);

let extraReplay;
function installAdditionalReplay(anchor, fields, tick, name) {
  const primary = document.createElement('div');
  primary.className = 'demo-bar auxiliary-demo-bar';
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = name;
  button.setAttribute('aria-pressed', 'false');
  primary.append(button);
  const manual = document.createElement('details');
  manual.className = 'extra lab-manual';
  const summary = document.createElement('summary');
  summary.textContent = say('Manual controls', '세부 조작');
  const group = document.createElement('div');
  group.className = 'controls';
  manual.append(summary, group);
  anchor.before(primary);
  anchor.closest('.figure-visuals').append(manual);
  for (const field of fields) group.append(field.closest('label'));
  for (const empty of anchor.parentElement.querySelectorAll('.controls:empty, .mean-flow-controls:empty')) empty.remove();
  const stop = () => {
    if (extraReplay?.button !== button) return;
    cancelAnimationFrame(extraReplay.frame);
    extraReplay = null;
    button.textContent = name;
    button.setAttribute('aria-pressed', 'false');
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  group.addEventListener('input', event => {
    if (event.isTrusted) stop();
  });
  manual.addEventListener('toggle', () => { if (manual.open) stop(); });
  button.addEventListener('click', () => {
    if (extraReplay?.button === button) return stop();
    extraReplay?.stop();
    if (playingDemo) stopDemo();
    button.textContent = say('Pause', '멈춤');
    button.setAttribute('aria-pressed', 'true');
    extraReplay = { button, stop };
    const start = performance.now();
    let last = -Infinity;
    function frame(now) {
      const progress = Math.min(1, (now - start) / 5100);
      if (now - last >= 70 || progress === 1) {
        tick(progress);
        last = now;
      }
      if (progress < 1) extraReplay.frame = requestAnimationFrame(frame);
      else stop();
    }
    extraReplay.frame = requestAnimationFrame(frame);
  });
}

installAdditionalReplay(byId('mean-flow-curve'), [meanCase, meanEnd], progress => {
  meanEnd.selectedIndex = Math.min(meanEnd.length - 1, Math.floor(progress * meanEnd.length));
  meanEnd.dispatchEvent(new Event('input', { bubbles: true }));
}, say('Compare time intervals', '시간 구간 비교 재생'));

const fluxTime = byId('flux-time');
const fluxX = byId('flux-x');
const fluxY = byId('flux-y');
const fluxHistory = byId('flux-history');
let massSeriesKey;
let massSeries;
let fluxPaths;

function crossingTrail(path, end, start, contains) {
  const section = path.slice(start, end + 1);
  let change = 0;
  for (let i = 1; i < section.length; i++) {
    const before = contains(section[i - 1]);
    const after = contains(section[i]);
    if (before !== after) change = after ? 1 : -1;
  }
  return { section, change };
}

function metricMarkup(values) {
  return values.map(([name, value]) => `<div><span>${name}</span><strong>${value}</strong></div>`).join('');
}

function chartFrame({ xMin, xMax, yMin = 0, yMax, bottom, xName, yTicks }) {
  const project = ([x, y]) => [
    65 + 546 * (x - xMin) / (xMax - xMin),
    bottom - (bottom - 14) * (y - yMin) / (yMax - yMin)
  ];
  let markup = polyline([[xMin, yMax], [xMin, yMin]], project, '#b6c8d3', 1)
    + polyline([[xMin, yMin], [xMax, yMin]], project, timeInk, 1);
  for (const value of yTicks) {
    markup += polyline([[xMin, value], [xMax, value]], project, '#e3ebef', 1)
      + label([xMin, value], project, fmt(value, 2), '#536a7b', -39, 4);
  }
  markup += label([xMin, yMin], project, fmt(xMin, 2), timeInk, -13, 17)
    + label([xMax, yMin], project, fmt(xMax, 2), timeInk, -15, 17)
    + label([xMax, yMin], project, xName, timeInk, 26, 4);
  return { project, markup };
}

function drawFluxLab() {
  const [t, cx, cy] = [fluxTime, fluxX, fluxY].map(input => {
    const value = Number(input.value);
    byId(input.id + '-value').value = fmt(value, 2);
    return value;
  });
  const region = { left: cx - .52, right: cx + .52, bottom: cy - .43, top: cy + .43 };
  const { left, right, bottom, top } = region;
  const budget = E.rectangleBudget(region, t, M.density, M.velocity);
  const outward = budget.flux.reduce((sum, value) => sum + value, 0);
  const project = ([x, y]) => [330 + 85 * x, 195 - 85 * y];
  let svg = '<defs><clipPath id="flux-plane-clip"><rect x="135" y="5" width="390" height="380" rx="6"/></clipPath></defs>'
    + '<rect x="135" y="5" width="390" height="380" rx="6" fill="#f8fbfd" stroke="#deeaef"/><g clip-path="url(#flux-plane-clip)">';
  for (const segment of G.contours(M.density, t, 2.2, 37)) {
    svg += polyline(segment, project, '#c0d1db', 1.05);
  }
  const [rectX, rectY] = project([left, top]);
  svg += `<rect x="${num(rectX)}" y="${num(rectY)}" width="${num(85 * (right - left))}" height="${num(85 * (top - bottom))}" fill="#c7dfed" fill-opacity=".52" stroke="${probeInk}" stroke-dasharray="4 3"/>`;
  const contains = ([x, y]) => x >= left && x <= right && y >= bottom && y <= top;
  fluxPaths ??= M.solve(M.dataset(176, 273), { kind: 'ode', steps: 256 });
  const frameIndex = M.frame(fluxPaths, t).index;
  const beginning = Math.max(0, frameIndex - 15);
  let inside = 0;
  let inward = 0;
  let escaped = 0;
  let trails = '';
  let particles = '';
  for (const path of fluxPaths) {
    const p = path[frameIndex];
    const inRegion = contains(p);
    if (inRegion) inside++;
    const { section, change } = crossingTrail(path, frameIndex, beginning, contains);
    if (change) {
      const color = change > 0 ? blue : red;
      if (change > 0) inward++;
      else escaped++;
      trails += polyline(section, project, color + 'd5', 1.9) + dot(p, project, color, 3.1);
    } else {
      particles += dot(p, project, inRegion ? '#326b88c7' : '#9aafbd94', inRegion ? 2.45 : 1.6);
    }
  }
  svg += particles + trails + '</g>' + label([cx, cy], project, 'A', probeInk, -4, 4);
  byId('flux-particles').textContent = `${say('Inside at this time', '현재 영역 안')} ${inside} / ${fluxPaths.length} · ${say('Recent crossings in this sample', '직전 짧은 구간의 표본 이동')} · ${say('inward', '유입')} ${inward}, ${say('outward', '유출')} ${escaped}`;
  const edges = [
    [[right, cy], [1, 0], say('Right','오른쪽')],
    [[cx, top], [0, 1], say('Top','위')],
    [[left, cy], [-1, 0], say('Left','왼쪽')],
    [[cx, bottom], [0, -1], say('Bottom','아래')]
  ];
  const maxFlux = Math.max(.01, ...budget.flux.map(Math.abs));
  edges.forEach(([edge, normal, name], i) => {
    const value = budget.flux[i];
    const color = value >= 0 ? red : blue;
    const displacement = .58 * value / maxFlux;
    svg += projectedVector(edge, edge.map((x, j) => x + displacement * normal[j]), project, color, 2.8);
    const anchor = edge.map((x, j) => x + .64 * normal[j]);
    const [x, y] = project(anchor);
    const sign = value >= 0 ? '+' : '−';
    svg += `<text x="${num(x)}" y="${num(y)}" fill="${color}" text-anchor="middle">${name} ${sign}${fmt(Math.abs(value))}</text>`;
  });
  byId('flux-graph').innerHTML = svg;
  byId('flux-metrics').innerHTML = metricMarkup([
    [say('Mass inside A', 'A 안의 확률 질량'), fmt(budget.mass)],
    [say('Mass derivative', '질량 변화율'), fmt(budget.change)],
    [say('Negative outward flux', '−순유출'), fmt(-outward)],
    [say('Balance residual', '수지 잔차'), Math.abs(budget.change + outward).toExponential(1)]
  ]);
  const cacheKey = cx + ':' + cy;
  if (cacheKey !== massSeriesKey) {
    massSeriesKey = cacheKey;
    massSeries = Array.from({ length: 37 }, (_, i) => {
      const time = .06 + .88 * i / 36;
      return [time, E.rectangleMass(region, time, M.density)];
    });
  }
  const yMax = Math.max(.1, Math.ceil(Math.max(budget.mass, ...massSeries.map(point => point[1])) * 10) / 10);
  const chart = chartFrame({ xMin: .06, xMax: .94, yMax, bottom: 130, xName: 't', yTicks: [0, yMax / 2, yMax] });
  const tangent = [[t - .085, budget.mass - .085 * budget.change], [t + .085, budget.mass + .085 * budget.change]];
  fluxHistory.innerHTML = chart.markup + polyline(massSeries, chart.project, blue, 2.4)
    + polyline([[t, 0], [t, budget.mass]], chart.project, timeInk, 1, '3 4')
    + '<defs><clipPath id="flux-history-clip"><rect x="65" y="14" width="546" height="116"/></clipPath></defs>'
    + '<g clip-path="url(#flux-history-clip)">' + polyline(tangent, chart.project, '#936810', 2.8) + '</g>'
    + dot([t, budget.mass], chart.project, '#936810', 4);
  const trend = Math.abs(budget.change) < .0005
    ? say('The gold tangent is almost flat. Inflow and outflow nearly balance.', '황토색 접선이 거의 수평이다. 유입과 유출이 거의 균형을 이룬다.')
    : budget.change > 0
      ? say('The gold tangent slopes up. More probability is entering the rectangle than leaving it.', '황토색 접선이 위로 기운다. 이 시각에는 사각형을 나가는 양보다 들어오는 양이 많다.')
      : say('The gold tangent slopes down. More probability is leaving the rectangle than entering it.', '황토색 접선이 아래로 기운다. 이 시각에는 사각형으로 들어오는 양보다 나가는 양이 많다.');
  byId('flux-observation').textContent = trend;
}

for (const input of [fluxTime, fluxX, fluxY]) input.addEventListener('input', drawFluxLab);
drawFluxLab();
installAdditionalReplay(byId('flux-graph'), [fluxTime, fluxX, fluxY], p => {
  fluxTime.value = fmt(.06 + .88 * p, 2);
  fluxTime.dispatchEvent(new Event('input'));
}, say('Replay mass and flux', '질량과 경계 흐름 재생'));

const composeU = byId('compose-u');
const splitColor = '#586a75';
const gapColor = '#8a640a';
let composition;

function distance(a, b) {
  return Math.hypot(...a.map((x, j) => x - b[j]));
}

function updateCompositionCase() {
  const index = Number(meanCase.value);
  const { s, point: start, times } = meanModel.cases[index];
  const chosen = Number(meanEnd.value);
  // Each subinterval stays within the fitted time range and is at least .10 long.
  const t = times.find(time => time >= chosen && time - s >= .22);
  const key = index + ':' + t;
  if (composition?.key !== key) {
    const guide = A.integrate([start], {
      T0: s, T1: t, nfe: meanModel.referenceNfe, method: 'heun', velocity: M.velocity
    }).paths[0];
    const reference = guide.at(-1);
    const direct = MeanFlowDemo.predict(meanModel, start, s, t);
    const directError = distance(direct, reference);
    const min = s + .10;
    const max = Math.min(t - .10, .65);
    const evaluate = u => {
      const middle = MeanFlowDemo.predict(meanModel, start, s, u);
      const split = MeanFlowDemo.predict(meanModel, middle, u, t);
      return { u, middle, split, error: distance(split, reference), gap: distance(split, direct) };
    };
    const series = Array.from({ length: 31 }, (_, i) => evaluate(min + (max - min) * i / 30));
    composition = { key, guide, reference, direct, directError, series, evaluate, start, s, t, min, max };
    composeU.min = min;
    composeU.max = max;
    composeU.value = (min + max) / 2;
  }
  const base = `#${index + 1} · s = ${fmt(s, 2)}, t = ${fmt(t, 2)}`;
  byId('learned-compose-case').textContent = t === chosen ? base :
    base + ' · ' + say('extended to allow two steps', '두 구간으로 나눌 수 있는 도착 시각으로 조정');
  drawLearnedComposition();
}

function drawLearnedComposition() {
  const { guide, reference, direct, directError, series, evaluate, start, s, t, min, max } = composition;
  const current = evaluate(Number(composeU.value));
  byId('compose-u-value').value = fmt(current.u, 3);
  const path = guide.map((point, i) => [...point, s + i * (t - s) / (guide.length - 1)])
    .filter((_, i) => i % 32 === 0);
  const points = [...path, direct, ...series.flatMap(item => [item.middle, item.split]), current.middle, current.split];
  const limits = [0, 1].map(i => [Math.min(...points.map(p => p[i])), Math.max(...points.map(p => p[i]))]);
  const center = limits.map(([lo, hi]) => (lo + hi) / 2);
  const extent = Math.max(.15, ...limits.map(([lo, hi]) => (hi - lo) * .51));
  const camera = G.camera({ bound: 1.22, height: 2.7, width: 660, pixels: 392, yaw: 32, tilt: 25 });
  const project = ([x, y, time]) => camera([(x - center[0]) / extent, (y - center[1]) / extent, 2.7 * (time - s) / (t - s)]);
  const slab = time => [[-1.18,-1.18],[1.18,-1.18],[1.18,1.18],[-1.18,1.18],[-1.18,-1.18]]
    .map(([x, y]) => [center[0] + x * extent, center[1] + y * extent, time]);
  const initial = [...start, s];
  const directEnd = [...direct, t];
  const splitEnd = [...current.split, t];
  const mid = [...current.middle, current.u];
  const fractional = (current.u - s) / (t - s) * (guide.length - 1);
  const base = Math.floor(fractional);
  const ratio = fractional - base;
  const referenceMid = guide[base].map((value, i) => value + ratio * (guide[base + 1][i] - value));
  const midError = distance(referenceMid, current.middle);
  const shiftedMid = [...referenceMid, current.u];
  const finalReference = [...reference, t];

  let svg = '<rect x="22" y="9" width="616" height="368" rx="6" fill="#f8fbfd" stroke="#e3ebef"/>';
  svg += polyline(slab(s), project, '#c7d5df', 1)
    + polyline(slab(t), project, '#98b6c7', 1.3)
    + polyline(slab(current.u), project, '#9b7719', 1.8, '4 4');
  for (const p of slab(s).slice(0, 4)) {
    svg += polyline([p, [p[0], p[1], t]], project, '#d8e4eb', 1);
  }
  svg += polyline(path, project, blue, 3.4)
    + polyline([initial, directEnd], project, modelColor, 2.2)
    + polyline([initial, mid, splitEnd], project, splitColor, 2.2, '5 4')
    + polyline([mid, shiftedMid], project, '#8f9ea9', 1.6, '2 3')
    + polyline([directEnd, splitEnd], project, gapColor, 2, '2 3')
    + dot(initial, project, ink, 4) + label(initial, project, 's', ink, -17, 11)
    + dot(mid, project, splitColor, 4.3) + dot(shiftedMid, project, blue, 3.5)
    + label(slab(current.u)[1], project, 'u = ' + fmt(current.u, 2), '#76550c', 6, 6)
    + label(slab(t)[1], project, 't', ink, 6, -9)
    + label(slab(s)[1], project, 'x₁', ink, 6, 5)
    + label(slab(s)[3], project, 'x₂', ink, -15, 9)
    + dot(finalReference, project, blue, 4.6)
    + dot(directEnd, project, modelColor, 4.2)
    + dot(splitEnd, project, splitColor, 4.3);
  byId('learned-compose-graph').innerHTML = svg;
  endpointInset('learned-compose-inset', reference, [[direct, modelColor], [current.split, splitColor]],
    [direct, ...series.map(row => row.split)]);
  byId('learned-compose-errors').innerHTML = metricMarkup([
    [say('Direct endpoint error', '한 번 예측 오차'), fmt(directError, 4)],
    [say('Split endpoint error', '두 번 예측 오차'), fmt(current.error, 4)],
    [say('Intermediate error', '중간점 예측 오차'), fmt(midError, 4)],
    [say('Gap between predictions', '두 예측 사이 거리'), fmt(current.gap, 4)]
  ]);
  const closest = Math.abs(current.error - directError) < .00005
    ? say('The two predictions are equally close to the Heun reference at this precision.', '표시한 정밀도에서는 두 예측이 Heun 기준점에 같은 거리만큼 떨어져 있다.')
    : current.error < directError
      ? say('Two calls land closer to the Heun reference at this split.', '이 시각에서 나누면 두 번 예측이 Heun 기준점에 더 가깝다.')
      : say('One call lands closer to the Heun reference at this split.', '이 시각에서 나누면 한 번 예측이 Heun 기준점에 더 가깝다.');
  byId('composition-observation').textContent = closest + ' ' + say(
    `The two endpoints themselves are ${fmt(current.gap, 4)} units apart.`,
    `두 예측 끝점끼리는 ${fmt(current.gap, 4)}만큼 떨어져 있다.`);
  const yMax = Math.max(.02, Math.ceil(Math.max(directError, current.error, current.gap,
    ...series.flatMap(row => [row.error, row.gap])) * 20) / 20);
  const chart = chartFrame({ xMin: min, xMax: max, yMax, bottom: 155, xName: 'u', yTicks: [0, yMax / 2, yMax] });
  byId('learned-compose-history').innerHTML = chart.markup
    + polyline([[current.u, 0], [current.u, yMax]], chart.project, '#bdcbd5', 1, '2 4')
    + polyline([[min, directError], [max, directError]], chart.project, modelColor, 2)
    + polyline(series.map(row => [row.u, row.error]), chart.project, splitColor, 2, '4 3')
    + polyline(series.map(row => [row.u, row.gap]), chart.project, gapColor, 2.2)
    + dot([current.u, current.error], chart.project, splitColor, 3.6)
    + dot([current.u, current.gap], chart.project, gapColor, 3.6);
}

meanCase.addEventListener('change', updateCompositionCase);
meanEnd.addEventListener('input', updateCompositionCase);
composeU.addEventListener('input', drawLearnedComposition);
updateCompositionCase();
installAdditionalReplay(byId('learned-compose-graph'), [composeU], p => {
  composeU.value = composition.min + (composition.max - composition.min) * p;
  composeU.dispatchEvent(new Event('input'));
}, say('Replay with different split times', '중간 시각 비교 재생'));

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
