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
  byId('contents').innerHTML = sections.map(link).join('');
  document.querySelector('.roadmap').innerHTML = [0, 2, 3, 5, 6, 7]
    .map(i => `<li>${link(sections[i])}</li>`).join('');

  function copy(key, en, kr) {
    const node = document.querySelector(`[data-i18n="${key}"]`);
    if (node) node.textContent = say(en, kr);
  }

  copy('title', 'From marginals to flow maps', '주변분포에서 흐름 사상까지');
  copy('intro',
    'A density describes where samples are concentrated at each time. The trajectory of one sample requires more information. Starting from that distinction, we construct a velocity field, track the cost of integrating it, and compare the resulting input–output maps.',
    '밀도는 각 시각에 표본이 어디에 모여 있는지를 나타낸다. 표본 하나의 이동을 알려면 추가 정보가 필요하다. 이 차이에서 출발해 속도장을 구성하고, 이를 적분하는 계산 비용과 결과로 얻는 입력–출력 대응을 살펴본다.');
  copy('modelnote',
    'The main experiments use a Gaussian source and a smooth three-cluster target. The final example uses a separate radial diffusion model.',
    '본 실험은 가우시안 출발 분포와 매끄러운 세 군집 목표 분포를 사용한다. 마지막 예에서는 반지름 방향으로 퍼지는 별도의 확산 모형을 사용한다.');
  copy('referencesBody',
    'Score SDE notes, pp. 70–74. Flow Matching and the unified perspective, pp. 46–47 and pp. 5–6, 16 respectively. Sampling and distillation notes, pp. 13 and 12. Learning Fast Generators from Scratch, “The General Flow Map and Consistency Trajectory Models”.',
    'Score SDE 자료 70–74쪽. Flow Matching 자료 46–47쪽과 통합 관점 자료 5–6, 16쪽. 샘플링 자료 13쪽과 증류 자료 12쪽. 빠른 생성기 강의의 「The General Flow Map and Consistency Trajectory Models」 절.');

  const bridge = (id, en, kr) => byId(id).insertAdjacentHTML('beforeend',
    `<p class="math-reading transition">${say(en, kr)}</p>`);
  bridge('space-section',
    'The slice fixes a time and records positions. To construct a deterministic motion with the desired slices, the next experiment fixes a position as well and averages the possible directions there.',
    '시간 단면은 시각을 고정해 표본의 위치를 모은 것이다. 원하는 단면들을 만드는 결정론적 움직임을 구하기 위해, 다음 실험에서는 위치도 하나 정하고 그곳에서 가능한 이동 방향을 평균한다.');
  bridge('geometry-section',
    'The conditional mean determines the reference field. The next comparison changes either that field or the grid used to integrate it, so the two sources of error can be distinguished.',
    '조건부 평균으로 기준 속도장이 정해진다. 다음 비교에서는 속도장과 적분 격자 중 어느 것을 바꾸는지 구분해 각각의 오차를 살펴본다.');
  bridge('cost-section',
    'The solver returns one endpoint for every initial sample. The next comparison holds the endpoints fixed and changes only their assignment to inputs.',
    '솔버를 돌리면 각 초기 표본에 끝점 하나가 대응된다. 다음 비교에서는 끝점 위치를 고정한 채 어느 입력에 어떤 끝점을 배정하는지만 바꾼다.');
  bridge('map-section',
    'A flow map records the assignment induced by the ODE over any time interval. This gives a way to ask whether two shorter transitions agree with one longer transition.',
    '흐름 사상은 ODE가 주어진 시간 구간에서 만드는 입력과 도착점의 대응이다. 이를 이용해 짧은 구간 두 개를 이은 이동이 긴 구간 하나의 이동과 일치하는지 비교할 수 있다.');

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
    <ul class="analysis-points">
      <li>${say('Fix the initial sample and integrate from s to t. For the split route, the endpoint at u becomes the initial condition of the second interval.', '같은 표본에서 출발해 s에서 t까지 적분한다. 구간을 나눌 때는 u에서 구한 위치를 두 번째 구간의 초기값으로 사용한다.')}</li>
      <li>${say('The exact ODE has a unique trajectory, so the two routes coincide. The plotted Heun approximations can differ because the grids differ under the same evaluation budget.', '정확한 ODE의 해는 유일하므로 두 경로는 일치한다. 그림 속 Heun 근사에서는 같은 평가 예산을 서로 다른 격자에 배분하므로 차이가 생길 수 있다.')}</li>
    </ul>
    <div class="equations">
      ${equation('integral','<msub><mi>Φ</mi><mrow><mi>s</mi><mo>→</mo><mi>t</mi></mrow></msub><mo>(</mo><mi>x</mi><mo>)</mo><mo>=</mo><mi>x</mi><mo>+</mo><msubsup><mo>∫</mo><mi>s</mi><mi>t</mi></msubsup><msub><mi>v</mi><mi>r</mi></msub><mo>(</mo><msub><mi>Φ</mi><mrow><mi>s</mi><mo>→</mo><mi>r</mi></mrow></msub><mo>(</mo><mi>x</mi><mo>)</mo><mo>)</mo><mo>𝑑</mo><mi>r</mi>')}
      ${equation('join','<msub><mi>Φ</mi><mrow><mi>u</mi><mo>→</mo><mi>t</mi></mrow></msub><mo>(</mo><msub><mi>Φ</mi><mrow><mi>s</mi><mo>→</mo><mi>u</mi></mrow></msub><mo>(</mo><mi>x</mi><mo>)</mo><mo>)</mo><mo>=</mo><msub><mi>Φ</mi><mrow><mi>s</mi><mo>→</mo><mi>t</mi></mrow></msub><mo>(</mo><mi>x</mi><mo>)</mo>')}
    </div>
    <div class="controls">${range('split',say('Intermediate time u','중간 시각 u'),.08,.92,.01,.46)}
      <label for="budget">${say('Field evaluations (NFE)','속도장 평가 횟수 (NFE)')}
      <select id="budget"><option>8</option><option selected>32</option><option>128</option><option>512</option></select></label>
    </div>
    ${figure('map-plot',say('Direct and split trajectories · height is time','한 구간과 두 구간의 궤적 · 높이는 시간'),'0 0 700 385')}
    <p class="caption"><span class="blue">${say('Direct · s → t','한 구간 · s → t')}</span> &nbsp; <span class="red">${say('Split · s → u → t (dashed)','두 구간 · s → u → t (점선)')}</span></p>
    <p class="readout" id="map-result" data-term="evaluations"></p>
    <p class="math-reading transition">${say('Learning a finite-time map moves part of the integration cost into training. Its composition law links predictions over different intervals. The final example admits an explicit map, so the relation between density, velocity, and endpoint can be computed directly.', '유한 시간의 사상을 학습하면 추론에 필요한 적분 계산 일부를 학습 단계로 옮길 수 있다. 합성 법칙은 서로 다른 시간 구간에 대한 예측을 연결한다. 마지막 예에서는 사상을 닫힌 형태로 구할 수 있어 밀도, 속도, 끝점 사이의 관계를 직접 계산한다.')}</p>
  </section>
  <section id="dye">
    ${heading(7, say('An initially radial dye concentration spreads on a plane. Add rigid rotation around its center and compare the concentration and a marked transport trajectory.', '원형 대칭인 물감이 평면 위에서 퍼진다. 중심을 기준으로 강체 회전을 더해 농도와 표시한 수송 궤적을 비교한다.'))}
    <ul class="analysis-points">
      <li>${say('Concentration follows a Gaussian with increasing variance. The radial transport velocity represents the same density evolution as diffusion.', '농도는 분산이 증가하는 가우시안 분포를 따른다. 반지름 방향 수송 속도는 확산과 같은 밀도 변화를 나타낸다.')}</li>
      <li>${say('Rotation is tangent to the dashed concentration contour and has zero divergence. The added concentration flux therefore has zero divergence as well.', '회전은 점선 등농도선에 접하며 회전 속도장의 발산은 0이다. 따라서 회전이 더한 농도 흐름의 발산도 0이 된다.')}</li>
      <li>${say('The flow map scales the radius and rotates the angle. The two motions share a concentration at every time and can send the marked initial point to different endpoints.', '흐름 사상은 반지름을 늘리고 각도를 회전시킨다. 두 움직임은 매 시각 같은 농도를 만들면서도 같은 출발점을 서로 다른 끝점으로 보낼 수 있다.')}</li>
    </ul>
    <div class="equations">
      ${equation('variance','<mi>q</mi><mo>(</mo><mi>t</mi><mo>)</mo><mo>=</mo><msub><mi>q</mi><mn>0</mn></msub><mo>+</mo><mn>2</mn><mi>D</mi><mi>t</mi>')}
      ${equation('density','<msub><mi>p</mi><mi>t</mi></msub><mo>(</mo><mi>x</mi><mo>)</mo><mo>=</mo><mfrac><mrow><mi>exp</mi><mo>(</mo><mo>−</mo><msup><mrow><mo>‖</mo><mi>x</mi><mo>‖</mo></mrow><mn>2</mn></msup><mo>/</mo><mrow><mn>2</mn><mi>q</mi><mo>(</mo><mi>t</mi><mo>)</mo></mrow><mo>)</mo></mrow><mrow><mn>2</mn><mi>π</mi><mi>q</mi><mo>(</mo><mi>t</mi><mo>)</mo></mrow></mfrac>')}
      ${equation('rotation','<msub><mi>v</mi><mi>t</mi></msub><mo>(</mo><mi>x</mi><mo>)</mo><mo>=</mo><mfrac><mi>D</mi><mrow><mi>q</mi><mo>(</mo><mi>t</mi><mo>)</mo></mrow></mfrac><mi>x</mi><mspace width="1em"/><mi>w</mi><mo>(</mo><mi>x</mi><mo>)</mo><mo>=</mo><mi>ω</mi><mo>(</mo><mo>−</mo><msub><mi>x</mi><mn>2</mn></msub><mo>,</mo><msub><mi>x</mi><mn>1</mn></msub><mo>)</mo>')}
      ${equation('flux','<mo>∇</mo><mo>·</mo><mo>(</mo><msub><mi>p</mi><mi>t</mi></msub><mi>w</mi><mo>)</mo><mo>=</mo><mo>∇</mo><msub><mi>p</mi><mi>t</mi></msub><mo>·</mo><mi>w</mi><mo>+</mo><msub><mi>p</mi><mi>t</mi></msub><mo>∇</mo><mo>·</mo><mi>w</mi><mo>=</mo><mn>0</mn>')}
      ${equation('angle','<msub><mi>Φ</mi><mrow><mi>s</mi><mo>→</mo><mi>t</mi></mrow></msub><mo>(</mo><mi>x</mi><mo>)</mo><mo>=</mo><msqrt><mfrac><mrow><mi>q</mi><mo>(</mo><mi>t</mi><mo>)</mo></mrow><mrow><mi>q</mi><mo>(</mo><mi>s</mi><mo>)</mo></mrow></mfrac></msqrt><msub><mi>R</mi><mrow><mi>ω</mi><mo>(</mo><mi>t</mi><mo>−</mo><mi>s</mi><mo>)</mo></mrow></msub><mi>x</mi>')}
    </div>
    <div class="controls">
      ${range('dye-time',say('Time','시각'),0,1,.005,.7)}
      ${range('omega',say('Angular speed','각속도'),-8,8,.1,4)}
    </div>
    <div class="paired">
      ${figure('radial',say('Radial spreading','반지름 방향 확산'),'0 0 420 310')}
      ${figure('swirl',say('Spreading with rotation','회전을 더한 확산'),'0 0 420 310')}
    </div>
    ${figure('dye-traces',say('Transport trajectories · height is time','수송 궤적 · 높이는 시간'),'0 0 700 385')}
    <p id="dye-result" class="readout"></p>
    <p class="caption">${say('The plotted lines follow deterministic transport of the analytic concentration on an unbounded plane.', '선은 경계가 없는 평면에서 해석적 농도를 옮기는 결정론적 수송 경로를 나타낸다.')}</p>
  </section>`;
})();
