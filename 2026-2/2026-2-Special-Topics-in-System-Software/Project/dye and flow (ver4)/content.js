'use strict';

(function () {
  const ko = document.documentElement.lang === 'ko';
  const say = (en, kr) => ko ? kr : en;
  const byId = id => document.getElementById(id);
  const sections = [
    ['exposure', 'Particle clouds and individual paths in the SDE and ODE', 'SDE와 ODE의 입자 분포와 개별 궤적'],
    ['space-section', 'SDE and ODE paths on a 3D time axis', '3D 시간축에서 보는 SDE·ODE 입자 경로'],
    ['geometry-section', 'Weighted average of velocities at one point', '한 위치를 지나는 입자들의 속도 가중 평균'],
    ['approximation', 'Effects of score bias and step size', 'score 편향과 적분 스텝 크기의 영향'],
    ['cost-section', 'Euler and Heun at equal evaluation counts', '같은 평가 횟수에서의 Euler·Heun 비교'],
    ['map-section', 'Reassigning the same endpoints to different inputs', '같은 도착점을 서로 다른 출발점에 배정'],
    ['flow-map', 'Flow map consistency across time intervals', '흐름 사상의 구간 합성과 수치 오차'],
    ['dye', 'Concentration and tracer paths of a rotating dye drop', '회전하는 물감의 농도와 추적 입자 경로']
  ];
  const link = ([id, en, kr]) => `<a href="#${id}">${say(en, kr)}</a>`;
  byId('contents').setAttribute('aria-label', say('Contents', '목차'));
  const mainSections = [0, 1, 2, 5, 6, 7];
  const extension = say('Extension', '확장');
  const sectionLabel = i => i === 5 ? extension : `${i + 1}.`;
  byId('contents').innerHTML = mainSections.map((index, i) => {
    const [id, en, kr] = sections[index];
    return `<a href="#${id}"><span class="index-number">${sectionLabel(i)}</span><span>${say(en, kr)}</span></a>`;
  }).join('');
  const overview = [
    [0, 'Add Gaussian noise, then compare stochastic and deterministic paths with the same time marginals.', '가우시안 잡음으로 데이터 구조를 흐린 뒤, 같은 시각별 분포를 따르는 두 경로를 비교한다.'],
    [2, 'Average possible velocities at each location.', '같은 위치를 지나는 속도를 평균한다.'],
    [5, 'Track which endpoint belongs to each input.', '출발점마다 어느 끝점에 닿는지 따로 본다.'],
    [6, 'Check whether a finite-time map agrees with the composition of two shorter maps.', '한 구간의 흐름 사상과 두 구간의 합성이 같은 도착점을 주는지 확인한다.'],
    [7, 'Compare dye concentration and tracer endpoints with and without rotation.', '회전을 더했을 때 물감 농도와 추적점의 도착 위치를 비교한다.']
  ];
  document.querySelector('.roadmap').innerHTML = overview
    .map(([i, en, kr]) => `<li>${link(sections[i])}<small>${say(en, kr)}</small></li>`).join('');

  function copy(key, en, kr) {
    const node = document.querySelector(`[data-i18n="${key}"]`);
    if (node) node.textContent = say(en, kr);
  }

  copy('title', 'Different Particle Paths for the Same Distribution in Diffusion Models', '확산 모델에서 같은 분포를 만드는 서로 다른 입자 경로');
  copy('intro',
    'Gaussian noise obscures the target clusters. To go back toward the data, a time-dependent score determines the reverse SDE and probability flow ODE. Their shared marginals motivate the next question: how much of the individual motion does a density determine?',
    '가우시안 잡음이 커지면 데이터의 군집 구조가 흐려진다. 잡음에서 데이터로 돌아갈 때는 각 시각의 score로 역시간 SDE와 확률 흐름 ODE를 정한다. 두 과정이 같은 주변분포를 따른다면, 그 분포로 개별 입자의 이동을 어디까지 알 수 있을까?');
  for (const [id, en, kr] of sections.slice(0, 6)) {
    byId(id).querySelector('h2').textContent = say(en, kr);
  }
  copy('modelnote',
    'The main experiments use a Gaussian source and a smooth three-cluster target. The final example uses a separate radial diffusion model.',
    '본 실험은 가우시안 출발 분포와 매끄러운 세 군집 목표 분포를 사용한다. 마지막 예에서는 반지름 방향으로 퍼지는 별도의 확산 모형을 사용한다.');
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
      'The ODE defines a map over every time interval. Composing two adjacent maps must recover the map over the full interval. We test how the numerical approximation departs from this identity.',
      'ODE는 각 시간 구간의 흐름 사상을 정한다. 인접한 두 구간의 사상을 합성하면 전체 구간의 사상과 같아야 한다. 수치 적분에서는 이 등식이 얼마나 어긋나는지 확인한다.'))}
    <div class="equations">
      ${equation('integral','<msub><mi>Φ</mi><mrow><mi>s</mi><mo>→</mo><mi>t</mi></mrow></msub><mo>(</mo><mi>x</mi><mo>)</mo><mo>=</mo><mi>x</mi><mo>+</mo><msubsup><mo>∫</mo><mi>s</mi><mi>t</mi></msubsup><msub><mi>v</mi><mi>r</mi></msub><mo>(</mo><msub><mi>Φ</mi><mrow><mi>s</mi><mo>→</mo><mi>r</mi></mrow></msub><mo>(</mo><mi>x</mi><mo>)</mo><mo>)</mo><mo>𝑑</mo><mi>r</mi>')}
      ${equation('join','<msub><mi>Φ</mi><mrow><mi>u</mi><mo>→</mo><mi>t</mi></mrow></msub><mo>(</mo><msub><mi>Φ</mi><mrow><mi>s</mi><mo>→</mo><mi>u</mi></mrow></msub><mo>(</mo><mi>x</mi><mo>)</mo><mo>)</mo><mo>=</mo><msub><mi>Φ</mi><mrow><mi>s</mi><mo>→</mo><mi>t</mi></mrow></msub><mo>(</mo><mi>x</mi><mo>)</mo>')}
    </div>
    <div class="mean-flow-comparison">
      <h3>${say('A local tangent and a finite-time displacement', '순간 속도로 한 스텝 이동한 점과 정밀 적분의 도착점')}</h3>
      <p class="graph-note">${say('Extend the initial tangent over the whole interval, then compare it with the chord to the reference endpoint.', '출발점의 접선을 구간 전체로 연장한 끝점과 정밀 적분으로 얻은 도착점을 비교한다.')}</p>
      <div class="mean-flow-controls">${range('mean-end',say('End time t','도착 시각 t'),.1,.95,.01,.95)}
       <button type="button" id="mean-curved-sample">${say('Select a curved path', '굽은 경로 예시')}</button></div>
      <svg id="mean-flow-curve" viewBox="0 0 700 300" role="img" aria-label="${say('Reference trajectory, initial tangent, and average-velocity chord','기준 궤적, 출발점의 접선, 평균 속도의 현')}"></svg>
      <p class="caption mean-flow-legend"><span class="blue">${say('Fine Heun trajectory', '촘촘한 Heun 기준 경로')}</span>
      <span class="residual">${say('Initial velocity × duration', '출발 속도 × 구간 길이')}</span>
      <span class="red">${say('Mean velocity × duration', '평균 속도 × 구간 길이')}</span></p>
      <p id="mean-flow-result" class="readout"></p>
    </div>
    <div class="equation mean-flow-equation"><math display="block"><mrow data-term="mean-flow">
      <mover><mi>v</mi><mo>¯</mo></mover><mo>=</mo><mfrac><mrow><msub><mi>x</mi><mi>t</mi></msub><mo>−</mo><msub><mi>x</mi><mi>s</mi></msub></mrow><mrow><mi>t</mi><mo>−</mo><mi>s</mi></mrow></mfrac><mo>=</mo><mfrac><mn>1</mn><mrow><mi>t</mi><mo>−</mo><mi>s</mi></mrow></mfrac><msubsup><mo>∫</mo><mi>s</mi><mi>t</mi></msubsup><msub><mi>v</mi><mi>r</mi></msub><mo>(</mo><msub><mi>x</mi><mi>r</mi></msub><mo>)</mo><mo>𝑑</mo><mi>r</mi>
    </mrow></math></div>
    <p class="map-purpose mean-flow-purpose">${say('The red chord is computed from the reference endpoint. Mean Flow instead learns to predict this average velocity from the starting state and the two times. In the limit t → s, the average tends to the instantaneous field used in Flow Matching.', '빨간 현은 기준 도착점에서 계산했다. Mean Flow는 시작 상태와 두 시각을 입력으로 이 구간 평균 속도를 직접 예측하도록 학습한다. t가 s로 가까워지면 평균 속도는 Flow Matching의 순간 속도장에 수렴한다.')}</p>
    <h3 class="map-composition-title">${say('Composition check for the same velocity field', '같은 속도장에서의 구간 합성 검증')}</h3>
    <div class="controls">${range('split',say('Intermediate time u','중간 시각 u'),.08,.92,.01,.46)}
      <label for="budget">${say('Heun steps (field evaluations)','Heun 스텝 수 (평가 횟수)')}
      <select id="budget">${[8, 32, 128, 512].map(n => `<option value="${n}"${n === 32 ? ' selected' : ''}>${n / 2} (${n})</option>`).join('')}</select></label>
    </div>
    ${figure('map-plot',say('Direct and split trajectories · height is time','한 구간과 두 구간의 궤적 · 높이는 시간'),'0 0 700 385')}
    <p class="caption map-legend"><span class="blue">${say('Direct · s → t','한 구간 · s → t')}</span> &nbsp; <span class="red">${say('Split · s → u → t (dashed)','두 구간 · s → u → t (점선)')}</span></p>
    <p class="readout" id="map-result" data-term="evaluations"></p>
    ${figure('map-errors',say('Composition residual and endpoint errors','합성 잔차와 끝점 오차'),'0 0 650 225')}
    <p class="caption map-error-legend"><span class="blue">${say('Direct → reference', '한 구간 → 기준점')}</span>
      <span class="red">${say('Split → reference', '두 구간 → 기준점')}</span>
      <span class="residual">${say('Direct ↔ split', '한 구간 ↔ 두 구간')}</span></p>
    <p class="map-purpose"><strong>${say('Composition residual', '합성 잔차')}</strong>
      <math><mi>r</mi><mo>(</mo><mi>u</mi><mo>,</mo><mi>B</mi><mo>)</mo><mo>=</mo><mo>‖</mo><msub><mi>y</mi><mtext>${say('direct','한 구간')}</mtext></msub><mo>−</mo><msub><mi>y</mi><mtext>${say('split','두 구간')}</mtext></msub><mo>‖</mo><mo>.</mo></math>
      ${say('B counts field evaluations and is shared by both routes.', 'B는 두 적분에 공통으로 주는 속도장 평가 횟수다.')}</p>
    <p class="map-purpose">${say('This identity is also a consistency condition for a learned finite-time predictor. A map evaluated once over the full interval and its two-step composition should agree. In this experiment both routes are Heun integrations, so their gap measures discretization effects.', '이 합성 관계는 유한 시간의 이동을 직접 예측하는 모델에도 필요한 일관성 조건이다. 한 번의 예측으로 전체 구간을 이동한 결과와 두 번에 나누어 예측한 결과가 같아야 한다. 이 실험에서는 두 경로를 모두 Heun으로 적분하므로 끝점의 차이는 이산화에서 생긴다.')}</p>
  </section>
  <section id="dye">
    <div class="section-heading"><span class="number">${extension}</span><div><h2>${say(sections[7][1], sections[7][2])}</h2>
      <p>${say('The same dye drop ties together the four comparisons above. One replay advances through shared concentration, average velocity, two tracer endpoints, and the two halves of the rotating path.', '앞에서 비교한 내용을 물감 한 방울에 적용한다. 재생하면 같은 농도, 두 회전의 평균 속도, 추적점의 서로 다른 도착 위치, 회전 경로의 두 구간을 순서대로 보여준다.')}</p></div></div>
    <figure class="dye-tank">
      <figcaption><strong>${say('Flow tank viewed from the side', '흐름 수조의 옆면')} <output id="dye-tank-time"></output></strong>
        <span>${say('Numerical dye transport under a prescribed downward flow with vortices and diffusion. The comparison below switches to radial symmetry to isolate rotation.', '아래 방향 흐름에 소용돌이를 더하고, 확산과 함께 물감 농도가 어떻게 바뀌는지 수치적으로 계산한다. 이어지는 비교에서는 회전의 효과만 확인할 수 있도록 원형 대칭 모형을 사용한다.')}</span>
        <math><mrow><msub><mo>∂</mo><mi>t</mi></msub><mi>c</mi><mo>+</mo><mi>u</mi><mo>·</mo><mo>∇</mo><mi>c</mi><mo>=</mo><mi>D</mi><msup><mo>∇</mo><mn>2</mn></msup><mi>c</mi></mrow></math></figcaption>
      <div class="tank-toolbar">
        <button id="tank-replay" type="button" aria-controls="dye-tank">${say('Replay dye release', '물감 투입 다시 보기')}</button>
        <button id="tank-random" type="button" aria-controls="dye-tank">${say('Randomize inlet and currents', '투입점·물길 무작위 변경')}</button>
        <output id="tank-preset"></output>
      </div>
      <div class="tank-diagram">
        <div class="tank-air" aria-hidden="true">
          <span class="tank-nozzle"></span><span class="tank-inlet-label">${say('Dye inlet', '물감 투입점')}</span>
        </div>
        <div class="tank-water">
          <canvas id="dye-tank" width="300" height="104" role="img"
            aria-label="${say('Side-view dye concentration inside the tank','수조 옆면에 보이는 물감 농도')}"></canvas>
          <svg id="tank-flow-overlay" viewBox="0 0 300 104" aria-hidden="true"></svg>
          <span class="tank-surface-label">${say('Water surface', '수면')}</span>
          <span class="tank-direction">${say('Mean downward flow','아래 방향의 평균 흐름')} <span aria-hidden="true">↓</span></span>
        </div>
        <div class="tank-bottom">
          <span><i class="tank-key dye-color"></i>${say('Dye concentration', '물감 농도')}</span>
          <span><i class="tank-key current-color"></i>${say('Water velocity', '물의 속도')}</span>
          <span><i class="tank-key tracer-color"></i>${say('A tracer carried by the water', '물의 흐름을 따르는 추적점')}</span>
        </div>
      </div>
    </figure>
    <details class="extra lab-manual"><summary>${say('Manual control · tank time','세부 조작 · 수조 시각')}</summary>
      ${range('tank-time-manual',say('Tank time','수조 시각'),0,1,.01,0)}
    </details>
    <div class="tank-bridge">
      <h3>${say('From the tank to the controlled comparison below', '수조에서 바로 아래 네 장면으로')}</h3>
      <ol>
        <li>${say('Blue intensity is the concentration c. The arrows show water velocity u. The marked tracer follows u, while the dye both moves with the water and diffuses.', '파랑의 진하기는 농도 c다. 화살표는 물의 속도 u다. 표시한 추적점은 물의 속도를 따라가고, 물감은 물을 따라 이동하면서 주변으로 확산한다.')}</li>
        <li>${say('The concentration flux is J = cu − D∇c. This plays the role of pₜvₜ in Section 3: its divergence determines how the density changes.', '농도 흐름은 J = cu − D∇c다. 3번의 pₜvₜ와 같은 역할을 한다. 흐름의 발산이 어느 위치에서 농도가 얼마나 변하는지 결정한다.')}</li>
        <li>${say('The four panels replace the tank current with radial spreading plus an optional rigid rotation. That controlled model isolates a part of the velocity that changes tracer paths while preserving the concentration.', '아래에서는 수조의 복잡한 물길을 반지름 방향 확산과 강체 회전으로 단순화한다. 그 결과 농도는 그대로인데 추적점의 경로를 바꾸는 속도 성분을 따로 확인할 수 있다.')}</li>
      </ol>
    </div>
    <div class="worked-setup">
      <strong>${say('Parameters transferred from the tank', '수조에서 가져온 비교 모형의 설정')}</strong>
      <output id="radial-parameters"></output>
      <p>${say('The comparison rescales the horizontal inlet position to the starting radius r₀ = xᵢₙ/1.53 and the first vortex spin Ω₁ to ω = (π/2)(Ω₁/12). Its radial density and diffusion coefficient are held fixed. This is a controlled reduction, not a reconstruction of the tank concentration.', '투입점의 가로 좌표를 r₀ = xᵢₙ/1.53으로 바꿔 시작 반지름을 정하고, 첫 소용돌이의 회전 강도를 ω = (π/2)(Ω₁/12)로 환산한다. 원형 밀도와 확산 계수는 고정한다. 아래에서는 이렇게 변환한 두 조건으로 회전 효과를 따로 비교한다.')}</p>
    </div>
    <div id="synthesis-view" class="synthesis-view">
      <div class="synthesis-toolbar">
        <button type="button" id="synthesis-play" aria-controls="synthesis-graph">${say('Play synthesis', '전체 흐름 재생')}</button>
        <div id="synthesis-steps" role="group" aria-label="${say('Synthesis stages', '종합 예제 단계')}"></div>
      </div>
      <div class="synthesis-status"><strong id="synthesis-stage" aria-live="polite"></strong>
        <progress id="synthesis-progress" max="4" value="0" aria-label="${say('Playback progress across four stages','네 장면의 재생 진행률')}"></progress></div>
      <details class="extra lab-manual"><summary>${say('Manual control · scene time and interval split','세부 조작 · 장면 시각과 구간 분할')}</summary>
      ${range('synthesis-local-time',say('Time within this scene','현재 장면의 시각'),0,1,.01,0)}
      <label id="synthesis-midpoint-control" class="synthesis-adjustment" for="synthesis-midpoint" hidden>
        ${say('Split time u', '합성 경계 시각 u')}
        <input type="range" id="synthesis-midpoint" min=".15" max=".85" step=".01" value=".5">
      </label>
      </details>
      <div class="figure-layout synthesis-layout">
        <div class="figure-visuals">${figure('synthesis-graph',say('Dye concentration and transport trajectories','물감 농도와 수송 궤적'),'0 0 720 380')}
        <p class="graph-note" id="synthesis-graph-description"></p><p class="readout" id="synthesis-readout"></p></div>
        <div class="figure-notes" id="synthesis-explanation"></div>
      </div>
    </div>
    <dl class="worked" id="synthesis-source" hidden>
      <div>
        <dt>${say('Density · identical at every time', '분포 · 매 시각 같은 농도')}</dt>
        <dd>
          ${equation('dye-density','<msub><mi>p</mi><mi>t</mi></msub><mo>(</mo><mi>x</mi><mo>)</mo><mo>=</mo><mfrac><mrow><mi>exp</mi><mo>(</mo><mo>−</mo><msup><mrow><mo>‖</mo><mi>x</mi><mo>‖</mo></mrow><mn>2</mn></msup><mo>/</mo><mo>[</mo><mn>2</mn><mi>q</mi><mo>(</mo><mi>t</mi><mo>)</mo><mo>]</mo><mo>)</mo></mrow><mrow><mn>2</mn><mi>π</mi><mi>q</mi><mo>(</mo><mi>t</mi><mo>)</mo></mrow></mfrac>')}
          ${equation('dye-flux','<msub><mo>∂</mo><mi>t</mi></msub><mi>p</mi><mo>+</mo><mo>∇</mo><mo>·</mo><mo>(</mo><mi>p</mi><mi>v</mi><mo>)</mo><mo>=</mo><mn>0</mn><mo>,</mo><mspace width=".5em"/><mi>v</mi><mo>=</mo><mo>−</mo><mi>D</mi><mo>∇</mo><mi>log</mi><mi>p</mi><mo>=</mo><mfrac><mi>D</mi><mi>q</mi></mfrac><mi>x</mi>')}
          <p>${say('The concentration depends on radius. A rotational component w = ω(−x₂, x₁) stays tangent to its level sets, and has zero divergence, so ∇·(pₜw) = 0.', '농도는 반지름으로 정해진다. 회전 성분 w = ω(−x₂, x₁)는 등농도선에 접하고 자체 발산이 0이므로 ∇·(pₜw) = 0이다.')}</p>
        </dd>
      </div>
      <div>
        <dt>${say('Velocity · average of opposite rotations', '속도장 · 반대 회전의 평균')}</dt>
        <dd>
          ${equation('dye-mean','<mfrac><mrow><mo>(</mo><mi>v</mi><mo>+</mo><mi>w</mi><mo>)</mo><mo>+</mo><mo>(</mo><mi>v</mi><mo>−</mo><mi>w</mi><mo>)</mo></mrow><mn>2</mn></mfrac><mo>=</mo><mi>v</mi><mo>=</mo><mfrac><mi>D</mi><mrow><mi>q</mi><mo>(</mo><mi>t</mi><mo>)</mo></mrow></mfrac><mi>x</mi>')}
          ${equation('dye-invariance','<mo>∇</mo><mo>·</mo><mo>(</mo><mi>p</mi><mi>w</mi><mo>)</mo><mo>=</mo><mo>∇</mo><mi>p</mi><mo>·</mo><mi>w</mi><mo>+</mo><mi>p</mi><mo>∇</mo><mo>·</mo><mi>w</mi><mo>=</mo><mn>0</mn>')}
          <p>${say('Give the two rotation directions equal initial weight. They have the same density at each time, so their posterior weights are also equal at every position.', '양쪽 회전에 처음부터 같은 비중을 준다. 두 경우 매 시각 밀도가 같으므로 어느 위치에서나 사후 가중치도 절반씩이다.')}</p>
        </dd>
      </div>
      <div>
        <dt>${say('Correspondence · two endpoints for the same input', '대응 · 같은 입력, 서로 다른 끝점')}</dt>
        <dd>
          ${equation('dye-endpoint','<mi>‖</mi><msub><mi>y</mi><mi>ω</mi></msub><mo>−</mo><msub><mi>y</mi><mn>0</mn></msub><mi>‖</mi><mo>=</mo><mn>2</mn><msqrt><mn>2</mn></msqrt><msub><mi>r</mi><mn>0</mn></msub><mo>|</mo><mi>sin</mi><mo>(</mo><mi>ω</mi><mo>/</mo><mn>2</mn><mo>)</mo><mo>|</mo>')}
          <p>${say('At t = 1 both endpoints lie on the circle of radius √2 r₀. Their distance is the chord length at angular separation ω. The full Gaussian density is invariant under rotation.', 't = 1에서 두 도착점은 반지름 √2 r₀인 원 위에 놓인다. 두 점의 거리는 중심각 ω에 해당하는 현의 길이다. 가우시안 농도는 원의 회전에 영향을 받지 않는다.')}</p>
        </dd>
      </div>
      <div>
        <dt>${say('Flow map · compose two time intervals', '흐름 사상 · 두 시간 구간의 합성')}</dt>
        <dd>
          ${equation('dye-composition','<msub><mi>Φ</mi><mrow><mi>s</mi><mo>→</mo><mi>t</mi></mrow></msub><mo>(</mo><mi>x</mi><mo>)</mo><mo>=</mo><msqrt><mfrac><mrow><mi>q</mi><mo>(</mo><mi>t</mi><mo>)</mo></mrow><mrow><mi>q</mi><mo>(</mo><mi>s</mi><mo>)</mo></mrow></mfrac></msqrt><msub><mi>R</mi><mrow><mi>ω</mi><mo>(</mo><mi>t</mi><mo>−</mo><mi>s</mi><mo>)</mo></mrow></msub><mi>x</mi>')}
          ${equation('dye-jacobian','<mi>det</mi><msub><mi>D</mi><mi>x</mi></msub><msub><mi>Φ</mi><mrow><mi>s</mi><mo>→</mo><mi>t</mi></mrow></msub><mo>=</mo><mfrac><mrow><mi>q</mi><mo>(</mo><mi>t</mi><mo>)</mo></mrow><mrow><mi>q</mi><mo>(</mo><mi>s</mi><mo>)</mo></mrow></mfrac><mo>,</mo><mspace width=".5em"/><msub><mi>p</mi><mi>t</mi></msub><mo>(</mo><mi>Φ</mi><mo>(</mo><mi>x</mi><mo>)</mo><mo>)</mo><mi>det</mi><msub><mi>D</mi><mi>x</mi></msub><mi>Φ</mi><mo>=</mo><msub><mi>p</mi><mi>s</mi></msub><mo>(</mo><mi>x</mi><mo>)</mo>')}
          <p>${say('The Jacobian determinant measures area expansion. Rotation contributes a factor of one, so the density transported by either map is the same.', '야코비안 행렬식은 면적 배율이다. 회전의 행렬식은 1이므로, 두 사상이 수송하는 밀도는 같다.')}</p>
          <p>${say('Move u. The factors √q(u) and √[2/q(u)] multiply to √2, while ωu + ω(1 − u) = ω. Both operations compose to the same endpoint for every split.', 'u를 움직여 보자. 두 구간의 반지름 배율 √q(u)와 √[2/q(u)]를 곱하면 √2이고, 회전각의 합은 ωu + ω(1 − u) = ω다. 어디에서 나눠도 두 합성의 끝점은 같다.')}</p>
        </dd>
      </div>
    </dl>
    <p class="caption">${say('The velocity fields describe deterministic transport of a two-dimensional diffusion density on an unbounded plane.', '경계 없는 평면에서 2차원 확산의 농도 변화를 나타내는 결정론적 수송 모형이다.')}</p>
  </section>`;
  byId('dye').insertAdjacentHTML('beforeend', `<div class="application-result">
    <h3>${say('What the tank example establishes', '수조 예제에서 확인한 결과')}</h3>
    <dl>
      <dt>${say('Observed field','관측하는 양')}</dt><dd>${say('Dye concentration is a scalar field. In the radial comparison, every time slice has the same concentration with or without rotation.', '관측량은 물감 농도다. 원형 대칭 비교에서는 회전 여부와 관계없이 매 시각 같은 농도가 보인다.')}</dd>
      <dt>${say('Motion hidden from the image','농도 영상에 드러나지 않는 이동')}</dt><dd id="tank-result-endpoints"></dd>
      <dt>${say('What requires more information','추가 정보가 필요한 경우')}</dt><dd>${say('To recover that rotation from the tank, measure velocity or track labeled particles over time. The exact equality above relies on radial symmetry; the upper tank scene uses a more general prescribed flow.', '수조의 회전을 구별하려면 시간에 따른 표식 입자의 위치나 유속을 관측해야 한다. 농도의 정확한 일치는 원형 대칭에 의존하며, 위쪽 수조 장면은 더 일반적인 흐름을 사용한다.')}</dd>
    </dl>
  </div>`);

  const notes = [
    ['exposure',
      'Each cloud approximates a one-time marginal. The two marked particles share an initial position, so their separation reveals a difference in path dynamics.',
      '각 점구름은 해당 시각의 주변분포를 근사한다. 강조된 두 입자는 같은 위치에서 출발하므로 두 입자 사이의 간격은 경로의 움직임이 다르다는 것을 보여준다.'],
    ['space-section',
      'The vertical coordinate is time. A horizontal slice samples the two clouds at the same solver time.',
      '세로축은 시간이다. 수평 단면은 같은 시각의 두 점구름을 보여준다.'],
    ['geometry-section',
      'Different endpoint pairs can pass through the same state x at time t. The marginal velocity is their conditional mean given Xₜ = x.',
      '서로 다른 시작점·끝점 쌍이 시각 t에 같은 위치 x를 지날 수 있다. 주변 속도장은 Xₜ = x가 주어졌을 때 가능한 속도의 조건부 평균이다.'],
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
      'First compare a one-step tangent with the displacement along the ODE. Then keep the endpoint time fixed and compare integrating directly or through an intermediate time.',
      '먼저 출발점의 속도로 한 번 이동한 결과와 ODE를 따라 이동한 결과를 비교한다. 이어 도착 시각을 고정한 채 구간을 한 번에 적분하거나 중간 시각에서 나눠 적분한다.']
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

  const explanations = {
    exposure: [
      ['Compare the highlighted paths', '강조된 경로 비교'],
      ['Read the equations as updates at the same generation time. The Brownian term changes the SDE trajectory. Both processes share the reference density under the exact score.', '두 식은 같은 생성 시각에서의 이동 규칙이다. 브라운 운동 항이 SDE 경로를 바꾼다. 정확한 score를 쓰면 두 과정은 같은 기준 밀도를 따른다.']
    ],
    'space-section': [
      ['Slice versus trajectory', '단면과 궤적'],
      ['The law equality concerns a time slice. At that height, compare where the dots concentrate. Then follow the highlighted line across several heights to see how the sample got there.', '수식의 등호는 한 시각의 분포에 해당한다. 같은 높이에서 점이 모인 위치를 비교하고, 강조된 선을 여러 높이에 걸쳐 따라가면 그곳까지 온 경로가 보인다.']
    ],
    'geometry-section': [
      ['Read the arrows from left to right', '두 그림의 화살표 연결'],
      ['The right plot uses weighted representative directions for the conditional velocity. Its mean agrees with the score-based identity for this Gaussian interpolation.', '오른쪽 그림의 후보는 조건부 속도를 대표하는 가중 화살표다. 그 평균은 이 가우시안 보간에서 score 관계식으로 구한 속도와 일치한다.']
    ],
    approximation: [
      ['Compare field bias and step size separately', '편향과 격자의 역할 구분'],
      ['Changing the score changes the velocity being integrated. Changing the number of steps changes how that velocity is integrated.', 'score를 바꾸면 적분하는 속도장 자체가 달라지고, 스텝 수를 바꾸면 그 속도장을 적분하는 방법이 달라진다.']
    ],
    'cost-section': [
      ['Read the paired deviations', '끝점 오차 비교'],
      ['The plots use the same evaluation count. A Heun step calls the field twice, so it takes half as many steps as Euler.', '두 그림의 장 평가 횟수는 같다. Heun은 스텝마다 장을 두 번 평가하므로 Euler의 절반만큼 스텝을 밟는다.']
    ],
    'map-section': [
      ['Follow one assignment', '입력 하나의 대응 추적'],
      ['Permuting endpoint labels preserves the empirical output measure. Paired RMSE depends on the input labels and therefore detects changes in the map even when the output measure stays fixed.', '끝점을 순열로 재배정해도 경험적 출력분포는 보존된다. 입력별 끝점 RMSE는 같은 입력의 두 결과를 비교하므로 출력분포가 같아도 달라진 대응을 감지한다.']
    ],
    'flow-map': [
      ['Read the intermediate point u', '중간점 u 읽기'],
      ['Uniqueness of the ODE solution gives the composition identity. The inner map ends at u. Its output is the initial state for the second interval. Moving u changes the numerical grids, so the two approximations can disagree at t.', 'ODE 해의 유일성에서 합성 등식이 따른다. 첫 사상이 u에서 구한 위치를 둘째 구간의 초기값으로 넣는다. u를 바꾸면 수치 격자가 달라져 t에서 두 근사가 어긋날 수 있다.']
    ]
  };

  const supplemental = {
    exposure: '.paired:has(#trail-sde), .chart-title, #density',
    'space-section': '.surface-title, #density-surface, p.caption:last-of-type'
  };
  for (const [id, en, kr] of notes) {
    const section = byId(id);
    const children = [...section.children];
    const heading = section.querySelector('.section-heading');
    const summary = heading.querySelector('p') || heading.lastElementChild.appendChild(document.createElement('p'));
    summary.textContent = say(en, kr);
    const side = document.createElement('div');
    side.className = 'figure-notes';
    const [title, text] = explanations[id].map(pair => say(...pair));
    side.innerHTML = `<h3>${title}</h3><p class="key-point">${text}</p>`;
    const visuals = document.createElement('div');
    visuals.className = 'figure-visuals';
    const more = [];
    const plots = [];
    for (const node of children) {
      if (node === heading) continue;
      if (supplemental[id] && node.matches(supplemental[id])) plots.push(node);
      else if (node.matches('.equation, .equations, .map-legend, .map-purpose')) side.append(node);
      else if (node.matches('.map-error-legend')) visuals.append(node);
      else if (node.matches('.caption, .note, .reading-guide, .math-reading, .concept-introduction, .text-pair')) more.push(node);
      else visuals.append(node);
    }
    if (id === 'space-section') {
      side.insertAdjacentHTML('beforeend', equation('slice-law',
        '<mi>Law</mi><mo>(</mo><msubsup><mi>X</mi><mi>t</mi><mi>SDE</mi></msubsup><mo>)</mo><mo>=</mo><mi>Law</mi><mo>(</mo><msubsup><mi>X</mi><mi>t</mi><mi>ODE</mi></msubsup><mo>)</mo>'));
      side.insertAdjacentHTML('beforeend', `<dl class="formula-key">
        <dt>Xₜ</dt><dd>${say('The position of a randomly drawn particle at the selected height t.', '선택한 높이 t에서 무작위로 뽑은 입자 하나의 위치.')}</dd>
        <dt>Law(Xₜ)</dt><dd>${say('How those positions are distributed over the entire horizontal plane.', '그 위치들이 수평 평면 전체에 퍼져 있는 분포.')}</dd>
        <dt>=</dt><dd>${say('Both models assign the same probability to any chosen region of that plane. The plotted dots are finite samples and can differ.', '같은 평면 영역을 잡으면 두 모형에서 그 안에 들어갈 확률이 같다. 그림의 점은 유한 표본이므로 서로 다를 수 있다.')}</dd>
      </dl>`);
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
    if (plots.length) {
      const supplementalPlots = document.createElement('div');
      supplementalPlots.className = 'supporting-plots';
      supplementalPlots.append(...plots);
      section.append(supplementalPlots);
    }
    if (more.length) {
      const derivation = document.createElement('div');
      derivation.className = 'derivation';
      const label = document.createElement('h3');
      label.textContent = say('Derivation and model assumptions', '수식 해설과 모형 조건');
      derivation.append(label, ...more);
      if (id === 'geometry-section') {
        const proof = document.createElement('p');
        proof.className = 'math-reading';
        proof.textContent = say(
          'For a smooth compactly supported test function f, differentiate E[f(Xₜ)] along the conditional paths. Conditioning on Xₜ gives dE[f(Xₜ)]/dt = E[∇f(Xₜ) · vₜ(Xₜ)], the weak form of the continuity equation. This is how a collection of conditional velocities determines the marginal field in the experiment.',
          '매끄럽고 지지집합이 콤팩트한 시험함수 f에 대해 조건부 경로를 따라 E[f(Xₜ)]를 미분한다. Xₜ로 조건화하면 dE[f(Xₜ)]/dt = E[∇f(Xₜ) · vₜ(Xₜ)]가 된다. 이는 연속 방정식의 약형이며, 조건부 속도들의 평균이 주변분포의 변화를 기술하는 이유다.');
        label.after(proof);
      }
      section.append(derivation);
    }
  }

  // Present the two distinct flow-map questions with their own formulas and charts.
  const flow = byId('flow-map');
  const compositionLayout = flow.querySelector('.figure-layout');
  const visual = compositionLayout.querySelector('.figure-visuals');
  const side = compositionLayout.querySelector('.figure-notes');
  const mean = visual.querySelector('.mean-flow-comparison');
  const meanBlock = document.createElement('div');
  meanBlock.className = 'flow-experiment';
  const meanTitle = mean.querySelector('h3');
  meanTitle.className = 'flow-experiment-title';
  meanBlock.append(meanTitle);
  const meanLayout = document.createElement('div');
  meanLayout.className = 'figure-layout';
  mean.classList.add('figure-visuals');
  const meanNotes = document.createElement('div');
  meanNotes.className = 'figure-notes';
  meanNotes.innerHTML = `<h3>${say('Average velocity along the trajectory', '경로를 따라 계산한 구간 평균 속도')}</h3>
    <p class="key-point">${say('The gold line extends only the initial tangent. The red line joins the start to the reference endpoint.', '황토색 선은 출발점의 접선을 연장한 것이다. 빨간 선은 출발점과 정밀 적분으로 구한 끝점을 잇는다.')}</p>`;
  meanNotes.append(side.querySelector('.mean-flow-equation'), side.querySelector('.mean-flow-purpose'));
  meanLayout.append(mean, meanNotes);
  meanBlock.append(meanLayout);
  compositionLayout.before(meanBlock);

  const compositionBlock = document.createElement('div');
  compositionBlock.className = 'flow-experiment';
  const compositionTitle = visual.querySelector('.map-composition-title');
  compositionTitle.className = 'flow-experiment-title';
  compositionLayout.before(compositionBlock);
  compositionBlock.append(compositionTitle, compositionLayout);
  const errors = document.createElement('div');
  errors.className = 'flow-error-chart';
  errors.append(byId('map-errors').closest('article'), visual.querySelector('.map-error-legend'));
  compositionBlock.append(errors);

  const graphNotes = {
    'density-surface': ['At the chosen time, peaks mark regions of high analytic probability density. Height here measures density.', '봉우리일수록 선택한 시각의 해석적 확률 밀도가 높다. 이 그림에서 높이는 밀도다.'],
    velocity: ['Darker candidate arrows carry more posterior weight. The average arrow coincides with the velocity obtained from the score.', '진한 후보 화살표일수록 사후 가중치가 크다. 평균 화살표는 score로 구한 속도와 겹친다.'],
    errors: ['The curves measure the gap from the analytic distribution after projecting each cloud onto the horizontal axis.', '두 점구름을 가로축에 투영한 뒤, 해석적 분포와 얼마나 어긋나는지 시간에 따라 보여준다.'],
    'map-errors': ['The gold curve measures the gap between the two numerical endpoints. The blue and red curves measure their separate errors against a 4,096-evaluation reference. The vertical axis is logarithmic.', '황토색 선은 두 수치 끝점 사이의 거리다. 파랑과 빨강은 속도장을 4,096번 평가해 얻은 기준점과 각 끝점 사이의 거리다. 세로축은 로그 눈금이다.']
  };
  for (const [id, note] of Object.entries(graphNotes)) {
    const graph = byId(id);
    graph.insertAdjacentHTML('beforebegin', `<p class="graph-note" id="${id}-description">${say(...note)}</p>`);
    graph.setAttribute('aria-describedby', id + '-description');
  }

  byId('exposure').querySelector('.figure-layout').insertAdjacentHTML('beforebegin', `<div class="course-lab" id="noise-lab">
    <div class="figure-layout"><div class="figure-visuals">
      <h3>${say('Gaussian corruption of the target clusters', '정방향 잡음으로 군집 구조가 사라지는 과정')}</h3>
      ${range('noise-amount', say('Noise coefficient τ', '잡음 계수 τ'), 0, 1, .01, .38)}
      <svg id="noise-graph" viewBox="0 0 690 270" role="img" aria-label="${say('Target data and the same samples mixed with Gaussian noise','깨끗한 데이터와 같은 표본에 잡음을 섞은 결과')}"></svg>
    </div><div class="figure-notes">
      <h3>${say('From data to noise', '데이터에서 잡음으로')}</h3>
      ${equation('forward-noise','<msub><mi>Z</mi><mi>τ</mi></msub><mo>=</mo><mo>(</mo><mn>1</mn><mo>−</mo><mi>τ</mi><mo>)</mo><mi>Y</mi><mo>+</mo><mi>τ</mi><mi>ε</mi><mo>,</mo><mspace width=".5em"/><mi>ε</mi><mo>∼</mo><mi>𝒩</mi><mo>(</mo><mn>0</mn><mo>,</mo><mi>I</mi><mo>)</mo>')}
      <p class="key-point">${say('τ increases in the noising direction. The rest of the demo uses generation time t = 1 − τ. Each point keeps the same clean sample and noise draw as the slider moves.', 'τ가 커지는 방향이 정방향 잡음 과정이다. 이후 그림에서는 생성 시각 t = 1 − τ를 쓴다. 슬라이더를 움직여도 각 점에 대응하는 깨끗한 표본과 잡음은 고정된다.')}</p>
      <p class="key-point">${say('At a given noise level the score is the gradient of log density. In this Gaussian model it can be evaluated exactly for the SDE and ODE below.', '각 잡음 수준의 score는 로그 밀도의 기울기다. 이 가우시안 모형에서는 아래 SDE와 ODE에 필요한 score를 해석적으로 계산할 수 있다.')}</p>
    </div></div>
  </div>`);

  byId('geometry-section').querySelector('.figure-layout').insertAdjacentHTML('afterend', `<div class="course-lab" id="guidance-lab">
    <div class="figure-layout"><div class="figure-visuals">
      <h3>${say('How a class condition changes the score', '군집 조건을 주었을 때 score가 바뀌는 방향')}</h3>
      <p class="graph-note">${say('Choose a component and click the plane to move the observation point. Both arrows originate at the same point and time.', '군집을 선택하고 평면을 클릭하면 관측점이 이동한다. 두 화살표는 같은 위치와 시각에서 계산한다.')}</p>
      <div class="controls">${range('guide-time', say('Generation time t','생성 시각 t'), .05, .95, .01, .66)}
        <label for="guide-class">${say('Condition','조건')}<select id="guide-class">${[1,2,3].map(i=>`<option value="${i-1}">${say('Cluster','군집')} ${i}</option>`).join('')}</select></label></div>
      <svg id="guide-graph" viewBox="0 0 620 320" role="img" aria-label="${say('Score arrows with and without a class condition','군집 조건을 주기 전후의 score 화살표')}"></svg>
      <p class="caption"><span class="blue">${say('Unconditional score','무조건 score')}</span> · <span class="red">${say('Conditional score','조건부 score')}</span></p>
      <p class="readout" id="guide-result"></p>
    </div><div class="figure-notes">
      <h3>${say('Bayes decomposition', '베이즈 분해')}</h3>
      ${equation('guided-score','<mo>∇</mo><mi>log</mi><msub><mi>p</mi><mi>t</mi></msub><mo>(</mo><mi>x</mi><mo>|</mo><mi>c</mi><mo>)</mo><mo>=</mo><mo>∇</mo><mi>log</mi><msub><mi>p</mi><mi>t</mi></msub><mo>(</mo><mi>x</mi><mo>)</mo><mo>+</mo><mo>∇</mo><mi>log</mi><msub><mi>p</mi><mi>t</mi></msub><mo>(</mo><mi>c</mi><mo>|</mo><mi>x</mi><mo>)</mo>')}
      <p class="key-point">${say('The extra term favors locations where class c has higher posterior probability. The red contours are the exact conditional density at the selected time.', '추가 항은 군집 c의 사후 확률이 커지는 방향을 더한다. 빨간 등고선은 선택한 시각의 정확한 조건부 밀도다.')}</p>
      <p class="key-point">${say('This is exact class conditioning with unit guidance strength. The contours show a fixed-time density; the panel does not infer the output of arbitrary-strength guidance.', '이 그림은 강도 1의 정확한 군집 조건화다. 등고선은 고정된 한 시각의 밀도이며, 임의의 guidance 강도에서 샘플러가 만드는 최종 분포는 별개의 문제다.')}</p>
    </div></div>
  </div>`);
  const cost = byId('cost-section');
  const approximation = byId('approximation');
  const appendix = details(say('Numerical check · field error and integration cost', '수치 비교 · 속도장 오차와 적분 비용'), []);
  approximation.before(appendix);
  appendix.append(approximation, cost);
  document.querySelector('.model-explanation')?.remove();
  mainSections.forEach((index, i) => {
    byId(sections[index][0]).querySelector('.section-heading .number').textContent = sectionLabel(i);
  });
  approximation.querySelector('.section-heading .number').textContent = 'A.';
  cost.querySelector('.section-heading .number').textContent = 'B.';
  document.querySelector('[data-i18n="referencesBody"]')?.closest('.reading-guide')?.remove();
  const references = [
    ['Lecture 1 — Variational Perspective: VAEs, DDPM, and DDIM', 'Gaussian forward corruption as the motivation for reversing noise.', '가우시안 정방향 잡음 과정과 역과정을 학습하는 동기.'],
    ['Lecture 2 — Score-Based Perspective: From EBMs to NCSN', 'The log-density gradient at each noise level and the denoising interpretation.', '잡음 수준에 따른 로그 밀도 기울기와 Denoising Score Matching의 해석.'],
    ['Lecture 3 — Score SDE Framework', 'Reverse-time SDE, probability flow ODE, and the Fokker–Planck flux (pp. 42, 55, 70, 79).', '역시간 SDE, 확률 흐름 ODE, Fokker–Planck 확률 흐름(42, 55, 70, 79쪽).'],
    ['Lecture 4 — Flow-Based Perspective', 'Conditional-to-marginal velocity averaging and transport by the continuous-time velocity field.', '조건부 속도에서 주변 속도장을 구성하는 원리와 연속시간 수송.'],
    ['Lecture 5 — A Unified and Systematic Lens', 'Conditioning principle and the score–velocity relation for affine probability paths (pp. 11, 17, 25).', '조건화 원리와 아핀 확률 경로에서의 score–속도 관계(11, 17, 25쪽).'],
    ['Lecture 6 — Guidance and Controllable Generation', 'Bayesian score decomposition and the distinction between unit-strength conditioning and arbitrary guidance scales (pp. 8, 16, 21).', '베이즈 score 분해와 단위 강도 조건화 및 임의 유도 강도의 구분(8, 16, 21쪽).'],
    ['Lecture 7 — Sophisticated Solvers for Fast Sampling', 'Separating solver error from field error and comparing the number of field evaluations.', '속도장 오차와 수치 적분 오차의 구분 및 속도장 평가 횟수의 비교.'],
    ['Lecture 8 — Distillation-Based Methods for Fast Sampling', 'Distribution matching versus pointwise matching of an input-to-output map (summary, slide 10).', '분포 일치와 입력별 흐름 사상 일치의 차이(슬라이드 10).'],
    ['Lecture 9 — Learning Fast Generators from Scratch', 'Finite-time solution maps, composition, and the Mean Flow chord (slides 31–35, 45–47).', '유한 시간의 해 사상, 구간 합성 및 Mean Flow 평균 속도(슬라이드 31–35, 45–47).']
  ];
  const footer = document.createElement('section');
  footer.id = 'course-references';
  footer.className = 'course-references';
  footer.innerHTML = `<h2>${say('References', '출처')}</h2><ul>${references.map(([title, en, kr]) =>
    `<li><strong>${title}</strong><span>${say(en, kr)}</span></li>`).join('')}</ul>
    <p>${say('Presentation reference: equations, an interactive panel, and a short interpretation read together.', '구성 참고: 수식, 조작형 그림, 결과 해석을 한 흐름에서 읽도록 배치.')}</p>
    <a href="https://the-principles-of-diffusion-models.github.io/#/blog">Tracing the Principles Behind Modern Diffusion Models</a>`;
  byId('dye').after(footer);
  footer.insertAdjacentHTML('beforeend', `<details class="extra submission-notes">
    <summary>${say('Model, numerical methods, and source code', '실험 모형·수치 방법·소스 코드')}</summary>
    <p>${say('The main panels share one analytic three-component Gaussian mixture and exact score. Brownian motion is approximated by Euler–Maruyama, the probability flow by Heun, and individual endpoint maps are inspected through numerical rollouts.', '본문은 3성분 가우시안 혼합분포와 해석적인 score를 공유한다. 역시간 SDE는 Euler–Maruyama, 확률 흐름 ODE는 Heun으로 근사하며, 수치 궤적을 통해 입력별 도착점을 비교한다.')}</p>
    <p>${say('The tank solves a two-dimensional scalar transport problem with a prescribed velocity field. Its radial reduction tests which flow properties can be identified from concentration alone; parameters are linked by the displayed normalization.', '수조에서는 주어진 속도장이 2차원 농도를 수송하는 과정을 계산한다. 아래 원형 대칭 모형은 표시된 환산식으로 수조 조건을 받아, 농도만 관측했을 때 구별할 수 있는 흐름의 범위를 확인한다.')}</p>
    <p>${say('Use replay to follow each experiment or expand the manual controls to hold other variables fixed. Mean Flow is illustrated with an average velocity recovered from a refined numerical path.', '각 실험은 재생 버튼으로 살펴보거나 세부 조작에서 변수를 하나씩 고정해 비교할 수 있다. Mean Flow 그림에서는 정밀 수치 적분으로 얻은 경로의 평균 속도를 사용한다.')}</p>
    <a href="https://github.com/hellojoa1202/SNU_Archive/tree/main/2026-2/2026-2-Special-Topics-in-System-Software/Project">${say('Project source on GitHub', 'GitHub 프로젝트 소스')}</a>
  </details>`);

})();
