'use strict';

const M = LightMath;
const G = LightGeometry3D;
const A = LightAdvanced;
const E = FlowExperiments;
const C = FlowCopy;
const ko = document.documentElement.lang === 'ko';
const tr = pair => pair[ko ? 1 : 0];
const say = (en, kr) => ko ? kr : en;
const byId = id => document.getElementById(id);
const blue = '#357b9e';
const red = '#aa4958';
const ink = '#203542';
const bound = 3.8;

function slider(id, label, min, max, step, value) {
  return `<label for="${id}"><span>${tr(label)}</span><output id="${id}-value" for="${id}"></output>
    <input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
}

function plot(id, title, box = '0 0 420 310') {
  return `<figure><figcaption>${title}</figcaption><svg id="${id}" role="img" aria-label="${title}" viewBox="${box}"></svg></figure>`;
}

const controls = {
  marginals: `<div class="controls">${slider('time', C.time, .05, .95, .001, .58)}
    ${slider('sample', C.sample, 1, 192, 1, 1)}${slider('yaw', C.yaw, -180, 180, 1, 35)}</div>
    <div class="pair">${plot('sde', say('Reverse SDE · height is time', '역 SDE · 높이는 시간'), '0 0 460 390')}
    ${plot('ode', say('Probability flow ODE · height is time', '확률 흐름 ODE · 높이는 시간'), '0 0 460 390')}</div>
    <details id="surface-details"><summary>${tr(C.surface)}</summary>
    ${plot('surface', tr(C.surface), '0 0 900 360')}</details><p class="readout" id="slice-result"></p>`,
  field: `<div class="controls">${slider('field-time', C.time, .05, .95, .001, .58)}
    ${slider('probe-x', ['Observation x', '관측점 x'], -1.5, 1.5, .01, .6)}
    ${slider('probe-y', ['Observation y', '관측점 y'], -1.5, 1.5, .01, .4)}</div>
    <div class="pair">${plot('position', tr(C.probe))}${plot('directions', tr(C.directions))}</div>
    <p class="legend"><span class="blue">${say('Conditional mean', '조건부 평균')}</span>
    <span class="red">${say('Score identity (dashed)', 'Score 항등식 (점선)')}</span></p>
    <p class="readout" id="field-result"></p>`,
  assignment: `<div class="controls">${slider('shift', C.reassign, 0, 191, 1, 41)}</div>
    <div class="pair">${plot('original', tr(C.original))}${plot('shifted', tr(C.shifted))}</div>
    <p class="readout" id="assignment-result"></p>`,
  map: `<div class="controls">${slider('split', C.split, .08, .92, .01, .46)}
    <label for="budget"><span>${tr(C.budget)}</span><select id="budget">
      <option>8</option><option selected>32</option><option>128</option><option>512</option>
    </select></label></div>
    ${plot('map-plot', tr(C.mapPlot), '0 0 700 385')}
    <p class="legend"><span class="blue">${say('Direct · s → t', '한 구간 · s → t')}</span>
    <span class="red">${say('Split · s → u → t', '두 구간 · s → u → t')}</span></p>
    <p class="readout" id="map-result"></p>`,
  dye: `<div class="controls">${slider('dye-time', C.time, 0, 1, .005, .7)}
    ${slider('omega', C.rotation, -8, 8, .1, 4)}</div>
    <div class="pair">${plot('radial', tr(C.diffusion))}${plot('swirl', tr(C.swirl))}</div>
    ${plot('dye-traces', say('Transport trajectories · height is time', '수송 궤적 · 높이는 시간'), '0 0 700 385')}
    <p class="readout" id="dye-result"></p>`
};

document.title = tr(C.title);
const other = ko ? '../English%20ver/' : '../Korean%20ver/';
byId('page').innerHTML = `
  <a class="skip" href="#main">${say('Skip to content', '본문으로 건너뛰기')}</a>
  <header><div class="shell top"><a href="../" class="brand">Dye &amp; Flow</a>
    <a class="language" href="${other}" lang="${ko ? 'en' : 'ko'}">${say('한국어', 'English')}</a></div></header>
  <div class="shell layout">
    <aside><nav aria-label="${say('Contents', '목차')}"><strong>${say('Contents', '목차')}</strong>
      ${C.sections.map((section, i) => `<a href="#${section.id}"><span>0${i + 1}</span>${tr(section.title)}</a>`).join('')}
    </nav></aside>
    <main id="main">
      <div class="hero"><h1>${tr(C.title)}</h1><p>${tr(C.intro)}</p></div>
      ${C.sections.map((section, i) => `<section id="${section.id}" aria-labelledby="${section.id}-title">
        <div class="section-number">0${i + 1} <span>${tr(section.lecture)}</span></div>
        <h2 id="${section.id}-title">${tr(section.title)}</h2>
        <ul>${section.points.map(point => `<li>${tr(point)}</li>`).join('')}</ul>
        <div class="equations" tabindex="0" aria-label="${say('Equations', '수식')}">${section.equations.map(eq => `<div>${eq}</div>`).join('')}</div>
        <div class="lab">${controls[section.id]}</div>
        <p class="note">${tr(section.note)}</p>
      </section>`).join('')}
    </main>
  </div>`;

const values = {};
for (const input of document.querySelectorAll('input, select')) {
  values[input.id] = Number(input.value);
}
const data = M.dataset(192, 17);
const paths = {
  sde: M.solve(data, { kind: 'sde', steps: 512 }),
  ode: M.solve(data, { kind: 'ode', steps: 512 })
};
const ends = paths.ode.map(path => path.at(-1));
const fmt = (x, digits = 3) => x.toFixed(digits);
const pointText = point => '(' + point.map(x => fmt(x)).join(', ') + ')';
const selected = () => values.sample - 1;
const num = x => Number(x.toFixed(2));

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

function arrow(from, to, project, color, width = 2, dash = '') {
  const start = project(from);
  const end = project(to);
  const d = Math.hypot(end[0] - start[0], end[1] - start[1]);
  if (d < 3) return dot(to, project, color);
  const angle = Math.atan2(end[1] - start[1], end[0] - start[0]);
  const head = [-0.45, 0.45].map(a => [
    end[0] - 7 * Math.cos(angle + a), end[1] - 7 * Math.sin(angle + a)
  ]);
  return polyline([from, to], project, color, width, dash)
    + polyline([head[0], end, head[1]], p => p, color, width);
}

function plane(limit) {
  const project = ([x, y]) => [210 + 132 * x / limit, 155 - 132 * y / limit];
  const axes = polyline([[-limit, 0], [limit, 0]], project, '#bccbd2', 1)
    + polyline([[0, -limit], [0, limit]], project, '#bccbd2', 1)
    + label([limit, 0], project, 'x') + label([0, limit], project, 'y');
  return { project, axes };
}

function drawMarginals() {
  const frame = M.frame(paths.sde, values.time);
  const lines = G.contours(M.density, frame.time, bound, 32);
  for (const [kind, color] of [['sde', blue], ['ode', red]]) {
    byId(kind).innerHTML = G.spacetime({
      paths: paths[kind], frame: M.frame(paths[kind], values.time), count: 20,
      contourLines: lines, bound, yaw: values.yaw, selected: selected(), color
    });
  }
  if (byId('surface-details').open) {
    byId('surface').innerHTML = G.surface({ density: M.density, t: frame.time, yaw: values.yaw, n: 32 });
  }
  byId('slice-result').textContent = `t = ${fmt(frame.time)} · ${say('sample', '선택 표본')} #${values.sample} · n = ${data.starts.length}`;
}

function drawField() {
  const x = [values['probe-x'], values['probe-y']];
  const t = values['field-time'];
  const { candidates, mean } = M.conditional(x, t);
  const scoreVelocity = M.velocity(x, t);
  const position = plane(2.2);
  byId('position').innerHTML = position.axes
    + G.contours(M.density, t, 2.2, 32).map(line => polyline(line, position.project, '#8ca6b5', 1.2)).join('')
    + dot(x, position.project, ink, 5) + label(x, position.project, 'xₜ');
  const limit = Math.max(1, ...candidates.flatMap(c => c.u.map(Math.abs))) * 1.16;
  const velocity = plane(limit);
  byId('directions').innerHTML = velocity.axes
    + candidates.map(c => arrow([0, 0], c.u, velocity.project,
      `rgba(65, 88, 104, ${0.12 + 4.6 * c.weight})`, 1)).join('')
    + arrow([0, 0], mean, velocity.project, blue, 5)
    + arrow([0, 0], scoreVelocity, velocity.project, red, 1.8, '3 4');
  const gap = Math.hypot(...mean.map((v, i) => v - scoreVelocity[i]));
  byId('field-result').textContent = `vₜ(x) = ${pointText(mean)} · ${say('difference between calculations', '두 계산의 차이')} ${gap.toExponential(2)}`;
}

function drawAssignment() {
  const shifted = A.permute(ends, values.shift);
  const { axes, project } = plane(bound);
  const cloud = ends.map(p => dot(p, project, '#7baec1', 2.3)).join('');
  for (const [id, points] of [['original', ends], ['shifted', shifted]]) {
    const start = data.starts[selected()];
    const end = points[selected()];
    byId(id).innerHTML = axes + cloud + arrow(start, end, project, id === 'original' ? blue : red)
      + dot(start, project, ink, 4) + label(start, project, 'x')
      + dot(end, project, red, 4) + label(end, project, 'y');
  }
  byId('assignment-result').textContent = `${say('Same output point set', '같은 출력 점 집합')} · #${values.sample} · RMSE = ${fmt(A.rmse(ends, shifted), 4)}`;
}

function timePlot(limit) {
  const height = limit * 2;
  const project = G.camera({ bound: limit, height, width: 700, pixels: 385, yaw: values.yaw });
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
  const s = M.T0;
  const t = M.T1;
  const u = values.split;
  const budget = values.budget;
  const { direct, first, second, firstBudget } =
    E.compareMaps(data.starts[selected()], s, u, t, budget, M.velocity, A.integrate);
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
  byId('map-result').textContent = `#${values.sample} · ${say('endpoint gap', '끝점 차이')} = ${gap.toExponential(2)} · NFE ${budget} = ${firstBudget} + ${budget - firstBudget}`;
}

function drawDye() {
  const t = values['dye-time'];
  const omega = values.omega;
  const start = [.62, .14];
  const dyeLimit = 2.8;
  const { axes, project } = plane(dyeLimit);
  const peak = E.dyeDensity([0, 0], 0);
  const samples = (angle, end) => Array.from({ length: 81 }, (_, i) => {
    const time = end * i / 80;
    return [...E.dyeMap(start, 0, time, angle), time];
  });
  for (const [id, angle, color] of [['radial', 0, blue], ['swirl', omega, red]]) {
    const radius = 132;
    const stops = Array.from({ length: 21 }, (_, i) => {
      const q = i / 20;
      const alpha = Math.min(1, E.dyeDensity([dyeLimit * q, 0], t) / peak);
      return `<stop offset="${q}" stop-color="#27869f" stop-opacity="${fmt(alpha, 4)}"/>`;
    }).join('');
    const trail = samples(angle, t);
    const [x, y] = trail.at(-1);
    const levelRadius = radius * Math.hypot(x, y) / dyeLimit;
    const tangent = angle === 0 ? '' : arrow([x, y], [x - .10 * angle * y, y + .10 * angle * x], project, red);
    byId(id).innerHTML = `<defs><radialGradient id="gradient-${id}">${stops}</radialGradient></defs>
      <circle cx="210" cy="155" r="${radius}" fill="url(#gradient-${id})"/>` + axes
      + `<circle cx="210" cy="155" r="${num(levelRadius)}" fill="none" stroke="#658291" stroke-dasharray="3 4"/>`
      + polyline(trail, project, color, 2.5) + dot(start, project, ink, 3.5)
      + tangent + dot(trail.at(-1), project, color, 5);
  }
  const scene = timePlot(dyeLimit);
  const heightProject = ([x, y, time]) => scene.project([x, y, time * scene.height]);
  byId('dye-traces').innerHTML = scene.axes
    + polyline(scene.planeAt(t * scene.height), scene.project, '#9eb1be', 1, '4 4')
    + [[0, blue], [omega, red]].map(([angle, color]) => {
      const trail = samples(angle, 1);
      return polyline(trail, heightProject, color, 2.5)
        + dot([...E.dyeMap(start, 0, t, angle), t], heightProject, color, 5);
    }).join('');
  const first = E.dyeMap(start, 0, t, 0);
  const second = E.dyeMap(start, 0, t, omega);
  const gap = Math.hypot(...first.map((q, i) => q - second[i]));
  byId('dye-result').textContent = `${say('Concentration difference', '농도 차이')} = 0 · ${say('tracer separation', '추적점 사이 거리')} = ${fmt(gap)}`;
}

const redraw = {
  time: [drawMarginals], sample: [drawMarginals, drawAssignment, drawMap],
  yaw: [drawMarginals, drawMap, drawDye], 'field-time': [drawField],
  'probe-x': [drawField], 'probe-y': [drawField], shift: [drawAssignment],
  split: [drawMap], budget: [drawMap], 'dye-time': [drawDye], omega: [drawDye]
};

const pending = new Set();
let redrawFrame;
function schedule(callbacks) {
  callbacks.forEach(callback => pending.add(callback));
  if (redrawFrame) return;
  redrawFrame = requestAnimationFrame(() => {
    redrawFrame = null;
    for (const callback of pending) callback();
    pending.clear();
  });
}

for (const [id, callbacks] of Object.entries(redraw)) {
  const input = byId(id);
  const output = byId(id + '-value');
  const update = () => {
    values[id] = Number(input.value);
    if (output) output.value = input.value;
  };
  input.addEventListener('input', () => { update(); schedule(callbacks); });
  update();
}
byId('surface-details').addEventListener('toggle', () => schedule([drawMarginals]));

const links = [...document.querySelectorAll('nav a')];
const sections = C.sections.map(({ id }) => byId(id));
function updateIndex() {
  let active = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top < 170) active = i;
  });
  links.forEach((link, i) => {
    if (i === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', () => schedule([updateIndex]), { passive: true });
schedule([drawMarginals, drawField, drawAssignment, drawMap, drawDye, updateIndex]);
