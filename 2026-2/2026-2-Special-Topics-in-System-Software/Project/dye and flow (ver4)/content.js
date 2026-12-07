'use strict';

(function () {
  const ko = document.documentElement.lang === 'ko';
  const say = (en, kr) => ko ? kr : en;
  const byId = id => document.getElementById(id);
  const sections = [
    ['exposure', 'Marginals and trajectories', '주변분포와 궤적'],
    ['space-section', 'Time slices and geometry', '시간 단면과 궤적의 기하'],
    ['geometry-section', 'Conditional velocity', '조건부 속도와 평균'],
    ['approximation', 'Field and discretization errors', '속도장 오차와 이산화 오차'],
    ['cost-section', 'Field evaluation budget', '함수 평가 예산'],
    ['map-section', 'Output measure and assignment', '출력 측도와 입력별 대응'],
    ['flow-map', 'Composition of flow maps', '흐름 사상의 합성'],
    ['dye', 'Dye spreading and rotation', '물감 확산과 회전']
  ];
  const link = ([id, en, kr]) => `<a href="#${id}">${say(en, kr)}</a>`;
  byId('contents').setAttribute('aria-label', say('Contents', '목차'));
  byId('contents').innerHTML = [0, 1, 2, 5, 6, 7].map(i => link(sections[i])).join('');
  const overview = [
    [0, 'Which part of the motion can a density describe?', '분포로 알 수 있는 것은 어디까지인가?'],
    [2, 'Average possible velocities at each location.', '같은 위치를 지나는 속도를 평균한다.'],
    [5, 'Track which endpoint belongs to each input.', '출발점마다 어느 끝점에 닿는지 따로 본다.'],
    [6, 'Compose the motion over two time intervals.', '시간 구간을 나눠 각 구간의 이동을 합성한다.'],
    [7, 'Calculate all four steps for one dye drop.', '물감 한 방울로 앞의 관계를 직접 계산한다.']
  ];
  document.querySelector('.roadmap').innerHTML = overview
    .map(([i, en, kr]) => `<li>${link(sections[i])}<small>${say(en, kr)}</small></li>`).join('');

  function copy(key, en, kr) {
    const node = document.querySelector(`[data-i18n="${key}"]`);
    if (node) node.textContent = say(en, kr);
  }

  copy('title', 'From marginals to flow maps', '주변분포에서 흐름 사상까지');
  copy('intro',
    'If two processes have the same distribution at every time, what can still differ about their motion?',
    '매 시각 분포가 같아도 두 과정의 이동은 어디까지 다를 수 있을까?');
  copy('modelnote',
    'The main experiments use a Gaussian source and a smooth three-cluster target. The final example uses a separate radial diffusion model.',
    '본 실험은 가우시안 출발 분포와 매끄러운 세 군집 목표 분포를 사용한다. 마지막 예에서는 반지름 방향으로 퍼지는 별도의 확산 모형을 사용한다.');
  copy('referencesBody',
    'Score SDE notes, pp. 70–74. Flow Matching and the unified perspective, pp. 46–47 and pp. 5–6, 16 respectively. Sampling and distillation notes, pp. 13 and 12. Learning Fast Generators from Scratch, “The General Flow Map and Consistency Trajectory Models”.',
    'Score SDE 자료 70–74쪽. Flow Matching 자료 46–47쪽과 통합 관점 자료 5–6, 16쪽. 샘플링 자료 13쪽과 증류 자료 12쪽. 빠른 생성기 강의의 「The General Flow Map and Consistency Trajectory Models」 절.');

  function equation(key, formula) {
    return `<div class="equation"><math display="block"><mrow data-term="${key}">${formula}</mrow></math></div>`;
  }

  function figure(id, title, viewBox) {
    return `<article><h3>${title}</h3><svg id="${id}" viewBox="${viewBox}" role="img" aria-label="${title}"></svg></article>`;
  }

  function range(id, label, min, max, step, value) {
    return `<label for="${id}">${label}<output for="${id}" id="${id}-value"></output>
      <input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
  }

  const heading = (i, description) => `<div class="section-heading"><span class="number">${i + 1}.</span>
    <div><h2>${say(sections[i][1], sections[i][2])}</h2><p>${description}</p></div></div>`;

  byId('cost-section').querySelector('.section-heading').insertAdjacentHTML('afterend',
    equation('budget-cost', '<msub><mi>N</mi><mi>Euler</mi></msub><mo>=</mo><mi>B</mi><mo>,</mo><mspace width="1em"/><msub><mi>N</mi><mi>Heun</mi></msub><mo>=</mo><mi>B</mi><mo>/</mo><mn>2</mn>'));
  byId('map-section').querySelector('.section-heading').insertAdjacentHTML('afterend',
    equation('permutation', '<mfrac><mn>1</mn><mi>n</mi></mfrac><mo>∑</mo><msub><mi>δ</mi><msub><mi>y</mi><mi>i</mi></msub></msub><mo>=</mo><mfrac><mn>1</mn><mi>n</mi></mfrac><mo>∑</mo><msub><mi>δ</mi><msub><mi>y</mi><mrow><mi>π</mi><mo>(</mo><mi>i</mi><mo>)</mo></mrow></msub></msub>'));

  byId('extensions').innerHTML = `
  <section id="flow-map">
    ${heading(6, say(
      'A velocity field specifies the derivative at the current position. A flow map specifies the position reached after a finite interval.',
      '속도장은 현재 위치에서의 미분값을 준다. 흐름 사상은 유한한 시간 구간을 지난 뒤 도달할 위치를 준다.'))}
    <div class="equations">
      ${equation('integral','<msub><mi>Φ</mi><mrow><mi>s</mi><mo>→</mo><mi>t</mi></mrow></msub><mo>(</mo><mi>x</mi><mo>)</mo><mo>=</mo><mi>x</mi><mo>+</mo><msubsup><mo>∫</mo><mi>s</mi><mi>t</mi></msubsup><msub><mi>v</mi><mi>r</mi></msub><mo>(</mo><msub><mi>Φ</mi><mrow><mi>s</mi><mo>→</mo><mi>r</mi></mrow></msub><mo>(</mo><mi>x</mi><mo>)</mo><mo>)</mo><mo>𝑑</mo><mi>r</mi>')}
      ${equation('join','<msub><mi>Φ</mi><mrow><mi>u</mi><mo>→</mo><mi>t</mi></mrow></msub><mo>(</mo><msub><mi>Φ</mi><mrow><mi>s</mi><mo>→</mo><mi>u</mi></mrow></msub><mo>(</mo><mi>x</mi><mo>)</mo><mo>)</mo><mo>=</mo><msub><mi>Φ</mi><mrow><mi>s</mi><mo>→</mo><mi>t</mi></mrow></msub><mo>(</mo><mi>x</mi><mo>)</mo>')}
    </div>
    <div class="controls">${range('split',say('Intermediate time u','중간 시각 u'),.08,.92,.01,.46)}
      <label for="budget">${say('Field evaluations (NFE)','속도장 평가 횟수 (NFE)')}
      <select id="budget"><option>8</option><option selected>32</option><option>128</option><option>512</option></select></label>
    </div>
    ${figure('map-plot',say('Direct and split trajectories · height is time','한 구간과 두 구간의 궤적 · 높이는 시간'),'0 0 700 385')}
    <p class="caption map-legend"><span class="blue">${say('Direct · s → t','한 구간 · s → t')}</span> &nbsp; <span class="red">${say('Split · s → u → t (dashed)','두 구간 · s → u → t (점선)')}</span></p>
    <p class="readout" id="map-result" data-term="evaluations"></p>
  </section>
  <section id="dye">
    ${heading(7, say('A round dye drop spreads on a plane. Compare two possible motions when the only measurement is concentration.', '평면에서 둥근 물감이 퍼진다. 농도 영상만 주어졌을 때 가능한 두 움직임을 계산한다.'))}
    <p class="worked-setup"><strong>${say('Example parameters', '계산 설정')}</strong>
      <math><mi>q</mi><mo>(</mo><mi>t</mi><mo>)</mo><mo>=</mo><mn>1</mn><mo>+</mo><mi>t</mi><mo>,</mo><mspace width=".5em"></mspace><mi>D</mi><mo>=</mo><mn>½</mn><mo>,</mo><mspace width=".5em"></mspace><mi>x</mi><mo>=</mo><mo>(</mo><mn>1</mn><mo>,</mo><mn>0</mn><mo>)</mo><mo>,</mo><mspace width=".5em"></mspace><mi>ω</mi><mo>=</mo><mi>π</mi><mo>/</mo><mn>2</mn></math>
    </p>
    <dl class="worked">
      <div>
        <dt>${say('Density · identical at every time', '분포 · 매 시각 같은 농도')}</dt>
        <dd>
          ${equation('dye-density','<msub><mi>p</mi><mi>t</mi></msub><mo>(</mo><mi>x</mi><mo>)</mo><mo>=</mo><mfrac><mrow><mi>exp</mi><mo>(</mo><mo>−</mo><msup><mrow><mo>‖</mo><mi>x</mi><mo>‖</mo></mrow><mn>2</mn></msup><mo>/</mo><mo>[</mo><mn>2</mn><mi>q</mi><mo>(</mo><mi>t</mi><mo>)</mo><mo>]</mo><mo>)</mo></mrow><mrow><mn>2</mn><mi>π</mi><mi>q</mi><mo>(</mo><mi>t</mi><mo>)</mo></mrow></mfrac>')}
          <p>${say('The concentration depends on radius. A rotational component w = ω(−x₂, x₁) stays tangent to its level sets, so ∇·(pₜw) = 0.', '농도는 반지름으로 정해진다. 회전 성분 w = ω(−x₂, x₁)는 등농도선에 접하므로 ∇·(pₜw) = 0이다.')}</p>
        </dd>
      </div>
      <div>
        <dt>${say('Velocity · average of opposite rotations', '속도장 · 반대 회전의 평균')}</dt>
        <dd>
          ${equation('dye-mean','<mfrac><mrow><mo>(</mo><mi>v</mi><mo>+</mo><mi>w</mi><mo>)</mo><mo>+</mo><mo>(</mo><mi>v</mi><mo>−</mo><mi>w</mi><mo>)</mo></mrow><mn>2</mn></mfrac><mo>=</mo><mi>v</mi><mo>=</mo><mfrac><mi>D</mi><mrow><mi>q</mi><mo>(</mo><mi>t</mi><mo>)</mo></mrow></mfrac><mi>x</mi>')}
          <p>${say('Give the two rotation directions equal initial weight. They have the same density at each time, so their posterior weights are also equal at every position.', '양쪽 회전에 처음부터 같은 비중을 준다. 두 경우 매 시각 밀도가 같으므로 어느 위치에서나 사후 가중치도 절반씩이다.')}</p>
        </dd>
      </div>
      <div>
        <dt>${say('Correspondence · two endpoints for the same input', '대응 · 같은 입력, 서로 다른 끝점')}</dt>
        <dd>
          ${equation('dye-endpoint','<msub><mi>Φ</mi><mrow><mn>0</mn><mo>→</mo><mn>1</mn></mrow></msub><mo>(</mo><mn>1</mn><mo>,</mo><mn>0</mn><mo>)</mo><mo>=</mo><mo>{</mo><mtable><mtr><mtd><mo>(</mo><msqrt><mn>2</mn></msqrt><mo>,</mo><mn>0</mn><mo>)</mo></mtd></mtr><mtr><mtd><mo>(</mo><mn>0</mn><mo>,</mo><msqrt><mn>2</mn></msqrt><mo>)</mo></mtd></mtr></mtable>')}
          <p>${say('The first endpoint follows v. The second follows v + w and rotates by π/2 over the same interval. The output density is shared.', '첫 끝점은 v, 둘째 끝점은 v + w를 따른다. 같은 구간에 둘째 궤적은 π/2만큼 회전하며, 두 경우 출력 밀도는 같다.')}</p>
        </dd>
      </div>
      <div>
        <dt>${say('Flow map · compose the two half intervals', '흐름 사상 · 구간을 절반씩 나눠 합성')}</dt>
        <dd>
          ${equation('dye-composition','<msub><mi>Φ</mi><mrow><mi>s</mi><mo>→</mo><mi>t</mi></mrow></msub><mo>(</mo><mi>x</mi><mo>)</mo><mo>=</mo><msqrt><mfrac><mrow><mi>q</mi><mo>(</mo><mi>t</mi><mo>)</mo></mrow><mrow><mi>q</mi><mo>(</mo><mi>s</mi><mo>)</mo></mrow></mfrac></msqrt><msub><mi>R</mi><mrow><mi>ω</mi><mo>(</mo><mi>t</mi><mo>−</mo><mi>s</mi><mo>)</mo></mrow></msub><mi>x</mi>')}
          <p>${say('Split at u = ½. The radial factors multiply to √2 and the angles add as π/4 + π/4 = π/2. The endpoint is still (0, √2).', 'u = ½에서 나누면 반지름의 배율은 곱해서 √2, 회전각은 더해서 π/4 + π/4 = π/2다. 끝점은 그대로 (0, √2)다.')}</p>
        </dd>
      </div>
    </dl>
    <p class="caption">${say('The velocity fields describe deterministic transport of a two-dimensional diffusion density on an unbounded plane.', '경계 없는 평면에서 2차원 확산의 농도 변화를 나타내는 결정론적 수송 모형이다.')}</p>
  </section>`;

  const notes = [
    ['exposure',
      'The cloud estimates a time marginal. Each colored point marks the same initial sample in the two paths.',
      '점구름은 시각별 주변분포의 표본이다. 강조된 두 점은 같은 초기 표본에서 출발한다.'],
    ['space-section',
      'The vertical coordinate is time. A horizontal slice samples the two clouds at the same solver time.',
      '세로축은 시간이다. 수평 단면은 같은 시각의 두 점구름을 보여준다.'],
    ['geometry-section',
      'Faint arrows show candidate velocities. Watch how their posterior weights change with position and time.',
      '옅은 화살표는 가능한 속도다. 위치나 시각을 움직이면 각 화살표의 사후 가중치가 달라진다.'],
    ['approximation',
      'Bias changes the field. The step size changes the accuracy of the integration.',
      '편향은 속도장을 바꾸고, 스텝 크기는 그 장을 적분하는 정확도를 바꾼다.'],
    ['cost-section',
      'B is the number of field evaluations. Euler spends one per step and Heun spends two.',
      'B는 속도장 평가 횟수다. 한 스텝에 Euler는 한 번, Heun은 두 번 평가한다.'],
    ['map-section',
      'A permutation preserves the output point set. The highlighted arrow tracks the endpoint assigned to one input.',
      '순열은 출력 점 집합을 보존한다. 강조된 화살표는 선택한 입력에 배정된 끝점을 가리킨다.'],
    ['flow-map',
      'The exact routes coincide by ODE uniqueness. The two Heun runs share a budget but use different grids.',
      '정확한 ODE에서는 해의 유일성으로 두 경로가 같다. 두 Heun 근사는 같은 평가 예산을 서로 다른 격자에 쓴다.']
  ];

  function details(label, nodes) {
    const element = document.createElement('details');
    element.className = 'extra';
    const summary = document.createElement('summary');
    summary.textContent = label;
    element.append(summary, ...nodes);
    element.addEventListener('toggle', () => {
      if (element.open) window.dispatchEvent(new Event('resize'));
    });
    return element;
  }

  const supplemental = {
    exposure: '.paired:has(#trail-sde), .chart-title, #density',
    'space-section': '.surface-title, #density-surface, p.caption:last-of-type'
  };
  for (const [id, en, kr] of notes) {
    const section = byId(id);
    const children = [...section.children];
    const heading = section.querySelector('.section-heading');
    heading.querySelector('p')?.remove();
    const side = document.createElement('div');
    side.className = 'figure-notes';
    side.innerHTML = `<p class="key-point">${say(en, kr)}</p>`;
    const visuals = document.createElement('div');
    visuals.className = 'figure-visuals';
    const more = [];
    const plots = [];
    for (const node of children) {
      if (node === heading) continue;
      if (supplemental[id] && node.matches(supplemental[id])) plots.push(node);
      else if (node.matches('.equation, .equations, .map-legend')) side.append(node);
      else if (node.matches('.caption, .note, .reading-guide, .math-reading, .concept-introduction, .text-pair')) more.push(node);
      else visuals.append(node);
    }
    if (id === 'space-section') {
      side.insertAdjacentHTML('beforeend', equation('slice-law',
        '<mi>Law</mi><mo>(</mo><msubsup><mi>X</mi><mi>t</mi><mi>SDE</mi></msubsup><mo>)</mo><mo>=</mo><mi>Law</mi><mo>(</mo><msubsup><mi>X</mi><mi>t</mi><mi>ODE</mi></msubsup><mo>)</mo>'));
    }
    if (id === 'map-section') {
      side.insertAdjacentHTML('beforeend', equation('endpoint-error',
        '<mi>RMSE</mi><mo>=</mo><msqrt><mrow><mfrac><mn>1</mn><mi>n</mi></mfrac><msub><mo>∑</mo><mi>i</mi></msub><msup><mrow><mo>‖</mo><msub><mi>y</mi><mi>i</mi></msub><mo>−</mo><msub><mi>y</mi><mrow><mi>π</mi><mo>(</mo><mi>i</mi><mo>)</mo></mrow></msub><mo>‖</mo></mrow><mn>2</mn></msup></mrow></msqrt>'));
    }
    if (id === 'geometry-section') {
      side.insertAdjacentHTML('beforeend', equation('continuity',
        '<msub><mo>∂</mo><mi>t</mi></msub><msub><mi>p</mi><mi>t</mi></msub><mo>+</mo><mo>∇</mo><mo>·</mo><mo>(</mo><msub><mi>p</mi><mi>t</mi></msub><msub><mi>v</mi><mi>t</mi></msub><mo>)</mo><mo>=</mo><mn>0</mn>'));
    }
    const layout = document.createElement('div');
    layout.className = 'figure-layout';
    layout.append(visuals, side);
    section.append(layout);
    if (plots.length) section.append(details(say('Additional plots', '보조 그림'), plots));
    if (more.length) section.append(details(say('Derivation notes', '수식 해설과 모형 조건'), more));
  }

  const cost = byId('cost-section');
  const approximation = byId('approximation');
  const appendix = details(say('Numerical check · field error and integration cost', '수치 비교 · 속도장 오차와 적분 비용'), []);
  approximation.before(appendix);
  appendix.append(approximation, cost);
  document.querySelector('.model-explanation')?.remove();
  [0, 1, 2, 5, 6, 7].forEach((index, i) => {
    byId(sections[index][0]).querySelector('.section-heading .number').textContent = `${i + 1}.`;
  });
  approximation.querySelector('.section-heading .number').textContent = 'A.';
  cost.querySelector('.section-heading .number').textContent = 'B.';
})();
