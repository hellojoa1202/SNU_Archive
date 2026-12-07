'use strict';

(function () {
  const ko = document.documentElement.lang === 'ko';
  const say = (en, kr) => ko ? kr : en;
  const byId = id => document.getElementById(id);
  const sections = [
    ['exposure', 'Particle clouds and individual paths in the SDE and ODE', 'SDE와 ODE의 입자 분포와 개별 궤적'],
    ['space-section', 'Same time marginals, different particle paths', '같은 시각별 분포와 서로 다른 입자 경로'],
    ['geometry-section', 'Weighted average of velocities at one point', '한 위치를 지나는 입자들의 속도 가중 평균'],
    ['approximation', 'Effects of score bias and step size', 'score 편향과 적분 스텝 크기의 영향'],
    ['cost-section', 'Euler and Heun at equal evaluation counts', '같은 평가 횟수에서의 Euler·Heun 비교'],
    ['map-section', 'Reassigning the same endpoints to different inputs', '같은 도착점을 서로 다른 출발점에 배정'],
    ['flow-map', 'One-step endpoint prediction with a mean velocity', '구간 평균 속도로 한 번에 도착점 예측'],
    ['dye', 'Concentration and tracer paths of a rotating dye drop', '회전하는 물감의 농도와 추적 입자 경로'],
    ['flux-section', 'Probability mass crossing a boundary', '경계를 드나드는 확률 질량'],
    ['learned-composition', 'One prediction versus two composed predictions', '한 번의 예측과 두 구간 예측의 합성']
  ];
  const link = ([id, en, kr]) => `<a href="#${id}">${say(en, kr)}</a>`;
  byId('contents').setAttribute('aria-label', say('Contents', '목차'));
  const mainSections = [1, 2, 8, 5, 6, 9, 7];
  const extension = say('Extension', '확장');
  const sectionLabel = i => i === mainSections.length - 1 ? extension : `${i + 1}.`;
  byId('contents').innerHTML = mainSections.map((index, i) => {
    const [id, en, kr] = sections[index];
    return `<a href="#${id}"><span class="index-number">${sectionLabel(i)}</span><span>${say(en, kr)}</span></a>`;
  }).join('');
  const overview = [
    [1, 'Compare the two point clouds on a time slice, then follow one particle.', '같은 시간 단면의 점구름을 비교한 뒤 한 입자의 궤적을 따라간다.'],
    [2, 'Average possible velocities at each location.', '같은 위치를 지나는 속도를 평균한다.'],
    [8, 'Measure how much probability crosses the edges of a region.', '영역의 각 변을 지나는 확률 흐름과 질량 변화를 대조한다.'],
    [5, 'Track which endpoint belongs to each input.', '출발점마다 어느 끝점에 닿는지 따로 본다.'],
    [6, 'Predict where a new input arrives without integrating through each intermediate point.', '적분으로 중간 위치를 매번 계산하지 않고 새 입력의 도착점을 예측한다.'],
    [9, 'Compare one prediction with two successive calls to the same model.', '같은 모델을 한 번 적용한 결과와 두 번 이어 적용한 결과를 비교한다.']
  ];
  document.querySelector('.roadmap').innerHTML = overview
    .map(([i, en, kr]) => `<li>${link(sections[i])}<small>${say(en, kr)}</small></li>`).join('');

  function copy(key, en, kr) {
    const node = document.querySelector(`[data-i18n="${key}"]`);
    if (node) node.textContent = say(en, kr);
  }

  copy('title', 'Different Particle Paths for the Same Distribution in Diffusion Models', '확산 모델에서 같은 분포를 만드는 서로 다른 입자 경로');
  copy('intro',
    'The reverse SDE and its probability flow ODE share a distribution at each time under the exact score. Follow a particle to see what the distribution leaves undetermined, then compare ways to predict its endpoint.',
    '정확한 score를 쓰면 역시간 SDE와 이에 대응하는 확률 흐름 ODE는 매 시각 같은 분포를 따른다. 입자 하나를 따라가며 분포만으로는 무엇을 알 수 없는지 확인하고, 나중에는 그 입자의 도착점을 예측하는 방법을 비교한다.');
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
      'Use a small supervised model to predict an unseen particle’s finite-time endpoint, and compare it with one Euler step and a fine Heun rollout.',
      '학습에 사용하지 않은 입자의 도착점을 작은 지도학습 모델로 예측한다. Euler 한 스텝과 촘촘한 Heun 적분을 같은 출발점과 시간 구간에서 비교한다.'))}
    <div class="equations">
      ${equation('integral','<msub><mi>Φ</mi><mrow><mi>s</mi><mo>→</mo><mi>t</mi></mrow></msub><mo>(</mo><mi>x</mi><mo>)</mo><mo>=</mo><mi>x</mi><mo>+</mo><msubsup><mo>∫</mo><mi>s</mi><mi>t</mi></msubsup><msub><mi>v</mi><mi>r</mi></msub><mo>(</mo><msub><mi>Φ</mi><mrow><mi>s</mi><mo>→</mo><mi>r</mi></mrow></msub><mo>(</mo><mi>x</mi><mo>)</mo><mo>)</mo><mo>𝑑</mo><mi>r</mi>')}
      ${equation('join','<msub><mi>Φ</mi><mrow><mi>u</mi><mo>→</mo><mi>t</mi></mrow></msub><mo>(</mo><msub><mi>Φ</mi><mrow><mi>s</mi><mo>→</mo><mi>u</mi></mrow></msub><mo>(</mo><mi>x</mi><mo>)</mo><mo>)</mo><mo>=</mo><msub><mi>Φ</mi><mrow><mi>s</mi><mo>→</mo><mi>t</mi></mrow></msub><mo>(</mo><mi>x</mi><mo>)</mo>')}
    </div>
    <div class="mean-flow-comparison">
      <h3>${say('One Euler step, one model prediction, and a fine reference path', 'Euler 한 스텝·모델 한 번의 예측·정밀 적분 비교')}</h3>
      <p class="graph-note">${say('Replay longer intervals from the same start. Gold extends the initial velocity; purple uses the learned interval average.', '재생하면 같은 출발점에서 도착 시각이 점차 멀어진다. 황토색은 출발 속도를 연장한 결과이고, 보라색은 학습된 구간 평균 속도를 쓴 결과다.')}</p>
      <div class="mean-flow-controls">
        <label for="mean-case">${say('Held-out particle', '학습에 쓰지 않은 입자')}
          <select id="mean-case">${MeanFlowWeights.cases.map(({s}, i) => `<option value="${i}">#${i + 1} · s = ${s}</option>`).join('')}</select></label>
        <label for="mean-end">${say('Held-out end time t', '학습에 쓰지 않은 도착 시각 t')}<select id="mean-end"></select></label>
      </div>
      <svg id="mean-flow-curve" viewBox="0 0 700 300" role="img" aria-label="${say('Heun reference path and two predicted endpoints','Heun 기준 경로와 두 방법의 예측 끝점')}"></svg>
      <p class="caption mean-flow-legend"><span class="blue">${say('Fine Heun reference', '정밀 Heun 기준')}</span>
      <span class="residual">${say('Euler · 1 field evaluation', 'Euler · 속도장 1회 평가')}</span>
      <span class="learned">${say('Learned mean · 1 model evaluation', '학습된 평균 속도 · 모델 1회 평가')}</span></p>
      <p id="mean-flow-result" class="readout"></p>
      <div class="prediction-evidence"><div>
        ${figure('mean-flow-inset',say('Zoom around the Heun endpoint','Heun 기준점 주변 확대'),'0 0 480 252')}
      </div><div>
        ${figure('mean-flow-history',say('Endpoint error as the interval grows','이동 구간 길이에 따른 끝점 오차'),'0 0 660 185')}
      </div></div>
      <p class="caption">${say('The frozen model uses 2,800 training examples and 280 radial basis functions. Endpoint RMSE is aggregated over 48 intervals from 12 held-out starts.', '고정된 모델은 학습 예제 2,800개와 방사 기저 함수 280개를 사용한다. 끝점 RMSE는 별도 시작점 12개에서 고른 검증 구간 48개를 합산해 계산한다.')}</p>
      <table class="endpoint-summary"><caption>${say('Endpoint RMSE across the held-out cases', '검증 사례 전체의 끝점 RMSE')} · n = ${MeanFlowWeights.metrics.count}</caption>
        <thead><tr><th scope="col">${say('Euler, one step','Euler 한 스텝')}</th><th scope="col">${say('Learned mean','학습된 평균 속도')}</th></tr></thead>
        <tbody><tr><td>${MeanFlowWeights.metrics.euler.toFixed(3)}</td><td>${MeanFlowWeights.metrics.learned.toFixed(3)}</td></tr></tbody></table>
    </div>
    <div class="equation mean-flow-equation"><math display="block"><mrow data-term="mean-flow">
      <msub><mover><mi>x</mi><mo>^</mo></mover><mi>t</mi></msub><mo>=</mo><msub><mi>x</mi><mi>s</mi></msub><mo>+</mo><mo>(</mo><mi>t</mi><mo>−</mo><mi>s</mi><mo>)</mo><msub><mi>h</mi><mi>θ</mi></msub><mo>(</mo><msub><mi>x</mi><mi>s</mi></msub><mo>,</mo><mi>s</mi><mo>,</mo><mi>t</mi><mo>)</mo>
    </mrow></math></div>
    <p class="map-purpose mean-flow-purpose">${say('We fit a small radial-basis regression model to average velocities (xₜ − xₛ)/(t − s) obtained from Heun rollouts. The demo uses the Mean Flow parameterization with supervised endpoint targets. The lecture derives a different training target from its consistency equation.', 'Heun으로 적분한 궤적에서 구한 구간 평균 속도 (xₜ − xₛ)/(t − s)를 작은 방사 기저 회귀 모델로 학습한다. 이 실험은 Mean Flow의 표현식에 도착점 지도학습을 적용한다. 강의의 Mean Flow는 일관성 조건에서 다른 학습 목표를 유도한다.')}</p>
    <p class="map-purpose mean-flow-purpose">${say('As t approaches s, the exact interval average tends to the instantaneous field used in Flow Matching. For longer intervals, the average accounts for changes along the whole path.', 't가 s에 가까워지면 정확한 구간 평균은 Flow Matching의 순간 속도장에 수렴한다. 긴 구간에서는 경로를 따라 달라지는 속도가 평균에 반영된다.')}</p>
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
        <li>${say('The dye flux J = cu − D∇c enters the same kind of mass balance as the probability current pₜvₜ in Section 3. The outward flux through a region’s boundary determines the change in dye inside it.', '물감 흐름 J = cu − D∇c에는 3번의 확률 흐름 pₜvₜ와 같은 질량 수지식이 적용된다. 영역 경계를 통과하는 순유출로 영역 안의 물감이 얼마나 변하는지 알 수 있다.')}</li>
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
      'Section 1 showed that a density can arise from different paths. To construct one deterministic velocity field, average the velocities of endpoint pairs that can pass through the same state x at time t.',
      '1번에서는 서로 다른 경로가 같은 분포를 만들 수 있음을 봤다. 그중 결정론적 속도장 하나를 만들기 위해, 시각 t에 위치 x를 지날 수 있는 시작점·끝점 쌍의 속도를 조건부 평균한다.'],
    ['approximation',
      'Bias changes the field. The step size changes the accuracy of the integration.',
      '편향은 속도장을 바꾸고, 스텝 크기는 그 장을 적분하는 정확도를 바꾼다.'],
    ['cost-section',
      'B is the number of field evaluations. Euler spends one per step and Heun spends two.',
      'B는 속도장 평가 횟수다. 한 스텝에 Euler는 한 번, Heun은 두 번 평가한다.'],
    ['map-section',
      'A permutation preserves the output point set. The highlighted arrow tracks the endpoint assigned to one input. The next experiment learns the pairing induced by the ODE.',
      '순열은 출력 점 집합을 보존한다. 강조된 화살표는 선택한 입력에 배정된 끝점을 가리킨다. 다음 실험에서는 ODE가 정한 원래의 대응을 학습한다.'],
    ['flow-map',
      'A model trained on interval-average velocities predicts an endpoint from the start and two times. Compare its prediction on held-out cases with one Euler step.',
      '구간 평균 속도를 학습한 모델이 시작점과 두 시각만으로 도착점을 예측한다. 학습에 쓰지 않은 사례에서 이 예측을 Euler 한 스텝과 비교한다.']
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
      side.insertAdjacentHTML('beforeend', equation('slice-law',
        '<msub><mi>J</mi><mi>t</mi></msub><mo>=</mo><msub><mi>b</mi><mi>t</mi></msub><msub><mi>p</mi><mi>t</mi></msub><mo>−</mo><mfrac><msubsup><mi>g</mi><mi>t</mi><mn>2</mn></msubsup><mn>2</mn></mfrac><mo>∇</mo><msub><mi>p</mi><mi>t</mi></msub><mo>,</mo><mspace width=".5em"/><msub><mi>v</mi><mi>t</mi></msub><mo>=</mo><msub><mi>J</mi><mi>t</mi></msub><mo>/</mo><msub><mi>p</mi><mi>t</mi></msub>'));
      side.insertAdjacentHTML('beforeend', `<p class="key-point">${say('In generation time, b is the SDE drift and g is its spatially uniform noise coefficient. The ODE velocity Jₜ/pₜ incorporates both drift and diffusion. The score ∇ log pₜ enters because ∇pₜ/pₜ = ∇ log pₜ.', '생성 시각에서 b는 SDE의 드리프트, g는 위치에 무관한 잡음 계수다. ODE의 속도 Jₜ/pₜ는 드리프트와 확산을 함께 반영한다. ∇pₜ/pₜ = ∇ log pₜ이므로 이 식에 score가 나타난다.')}</p>`);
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
        side.append(proof);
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
  meanNotes.innerHTML = `<h3>${say('Predict the average velocity before integrating', '적분에 앞서 구간 평균 속도를 예측')}</h3>
    <p class="key-point">${say('The model sees only the start and the two times. A separate reference rollout uses 4,096 field evaluations to measure endpoint error.', '모델에는 출발점과 두 시각만 입력한다. 끝점 오차는 속도장을 4,096회 평가한 별도의 기준 적분과 비교한다.')}</p>`;
  meanNotes.append(side.querySelector('.mean-flow-equation'), ...side.querySelectorAll('.mean-flow-purpose'));
  meanLayout.append(mean, meanNotes);
  meanBlock.append(meanLayout);
  compositionLayout.before(meanBlock);

  const compositionBlock = document.createElement('div');
  compositionBlock.className = 'flow-experiment';
  compositionBlock.id = 'heun-composition';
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

  byId('geometry-section').insertAdjacentHTML('afterend', `<section id="flux-section">
    ${heading(8, say('Use the velocity field from Section 2 to move the particles. When more probability flows out of the rectangle than in, the probability mass inside drops.', '2번의 속도장을 따라 입자를 움직인다. 사각형으로 들어오는 확률보다 나가는 확률이 많으면, 내부의 확률 질량이 줄어든다.'))}
    <div class="figure-layout">
      <div class="figure-visuals">
        ${figure('flux-graph', say('Particles entering and leaving the rectangle', '사각형 안으로 들어오고 밖으로 나가는 입자'), '0 0 660 400')}
        <p class="graph-note">${say('Blue trails enter the rectangle and red trails leave it. The four arrows show the net flux at each edge. Compare their signed sum with the slope of the mass curve below.', '파란 궤적은 사각형 안으로 들어오고, 빨간 궤적은 밖으로 나간다. 네 화살표의 숫자를 부호까지 더한 뒤, 아래 질량 그래프의 기울기와 부호가 반대인지 확인해 보자.')}</p>
        <p class="readout" id="flux-particles"></p>
        <div class="controls">
          ${range('flux-time', say('Generation time', '생성 시각'), .06, .94, .01, .60)}
          ${range('flux-x', say('Region center x', '영역 중심 x'), -1, 1, .01, -.36)}
          ${range('flux-y', say('Region center y', '영역 중심 y'), -.9, .9, .01, .18)}
        </div>
        <p class="caption"><span class="blue">${say('Inward flux', '유입')}</span> · <span class="red">${say('Outward flux', '유출')}</span></p>
        <div class="metric-strip" id="flux-metrics"></div>
        ${figure('flux-history', say('Mass inside the current rectangle over time', '현재 사각형 안의 시간별 확률 질량'), '0 0 660 158')}
      </div>
      <div class="figure-notes">
        <h3>${say('Mass balance for a fixed region', '고정된 영역의 질량 수지')}</h3>
        ${equation('mass-balance','<mfrac><mrow><mi>d</mi></mrow><mrow><mi>d</mi><mi>t</mi></mrow></mfrac><msub><mo>∫</mo><mi>A</mi></msub><msub><mi>p</mi><mi>t</mi></msub><mi>d</mi><mi>x</mi><mo>=</mo><mo>−</mo><msub><mo>∮</mo><mrow><mo>∂</mo><mi>A</mi></mrow></msub><msub><mi>p</mi><mi>t</mi></msub><msub><mi>v</mi><mi>t</mi></msub><mo>·</mo><mi>n</mi><mi>d</mi><mi>S</mi>')}
        <p class="key-point">${say('A is the rectangle, pₜ is the density, vₜ is the velocity from Section 2, and n is the outward unit normal. The balance check compares the four edge integrals with a separate finite difference of the mass inside A. Both use the analytic density.', 'A는 사각형, pₜ는 확률 밀도, vₜ는 2번의 속도장, n은 경계의 바깥쪽 단위 법선이다. 네 변에서 적분한 순유출과 A 내부 질량을 시간 차분해 구한 변화율을 비교한다. 두 계산 모두 해석적 밀도를 사용한다.')}</p>
        <p class="key-point">${say('Move the rectangle to compare a different region. Both calculations and the time-history curve keep the chosen region fixed.', '사각형을 옮기면 다른 영역을 비교할 수 있다. 두 계산과 아래 시간 곡선은 선택한 사각형을 고정한 상태에서 구한다.')}</p>
        <p class="key-point">${say('This balance only constrains net flux, so the final dye experiment asks which velocity components can leave the concentration unchanged.', '이 식이 제한하는 것은 경계의 순흐름이다. 마지막 물감 예제에서는 어떤 속도 성분을 더해도 농도가 변하지 않는지 확인한다.')}</p>
      </div>
    </div>
  </section>`);

  byId('dye').insertAdjacentHTML('beforebegin', `<section id="learned-composition">
    ${heading(9, say('Use the model from Section 5 twice: its first predicted endpoint becomes the input to the second prediction. Compare that result with a single call over the full interval.', '5번의 모델을 두 번 적용한다. 첫 예측의 도착점을 두 번째 예측의 입력으로 넣고, 전체 구간을 한 번에 예측한 결과와 비교한다.'))}
    <div class="figure-layout">
      <div class="figure-visuals">
        ${figure('learned-compose-graph',say('Direct and split predictions in space–time','시공간에서 보는 한 번 예측과 두 번 예측'),'0 0 660 392')}
        <p class="graph-note">${say('Height is time. At u, the gray dashed route reaches the state used for its second prediction. The short connector to the blue reference shows how far that input has shifted.', '높이는 시간이다. 회색 점선이 평면 u에 닿는 점이 두 번째 예측의 입력이다. 그 점에서 파란 기준 경로까지의 짧은 선이 중간 예측 오차를 보여준다.')}</p>
        <label for="compose-u">${say('Intermediate time u','중간 시각 u')} <output id="compose-u-value" for="compose-u"></output>
          <input id="compose-u" type="range" min=".21" max=".65" step="any" value=".43">
        </label>
        <p class="caption"><span class="blue">${say('Fine Heun reference','정밀 Heun 기준')}</span> · <span class="learned">${say('One model call','모델 1회')}</span> · <span class="residual">${say('Two model calls','모델 2회')}</span></p>
        <p class="readout" id="learned-compose-case"></p>
        <div class="metric-strip" id="learned-compose-errors"></div>
        <div class="prediction-evidence"><div>
          ${figure('learned-compose-inset',say('Endpoint separation on the final time slice','마지막 시간 단면에서 끝점 차이 확대'),'0 0 480 252')}
        </div><div>
          ${figure('learned-compose-history',say('Errors as the split time moves','중간 시각에 따른 세 오차'),'0 0 660 185')}
        </div></div>
      </div>
      <div class="figure-notes">
        <h3>${say('Accuracy and consistency answer different questions','기준점 정확도와 두 예측의 일치 정도')}</h3>
        ${equation('learned-join','<msub><mover><mi>Φ</mi><mo>^</mo></mover><mrow><mi>u</mi><mo>→</mo><mi>t</mi></mrow></msub><mo>∘</mo><msub><mover><mi>Φ</mi><mo>^</mo></mover><mrow><mi>s</mi><mo>→</mo><mi>u</mi></mrow></msub><mo>≈</mo><msub><mover><mi>Φ</mi><mo>^</mo></mover><mrow><mi>s</mi><mo>→</mo><mi>t</mi></mrow></msub>')}
        <p class="key-point">${say('The exact ODE composes by uniqueness. The fitted regression was supervised on endpoints, so its one-call and two-call predictions can differ. The first prediction in the split route can also move the next input away from the reference trajectory.', '정확한 ODE에서는 해의 유일성으로 합성이 성립한다. 회귀 모델은 끝점을 목표로 학습했으므로 한 번과 두 번의 예측이 다를 수 있다. 두 구간으로 나눌 때 첫 예측의 오차가 다음 구간의 입력에 들어간다.')}</p>
        <p class="key-point">${say('Vary u and compare the gap between the predictions with each prediction’s error against Heun. The yellow line is the gap, purple is the direct error, and the dashed gray line is the split error.', 'u를 옮기며 두 예측 사이 거리와 각 예측의 Heun 기준 오차를 비교한다. 황토색은 예측 간 거리, 보라색은 한 번 예측의 오차, 회색 점선은 두 번 예측의 오차다.')}</p>
        <p class="key-point">${say('The initial particle is shared with Section 5. If its selected interval is too short to split into two training-scale durations, the display uses the next eligible end time.', '시작 입자는 5번의 선택을 공유한다. 선택한 시간 구간을 학습 범위의 두 짧은 구간으로 나누기 어려우면, 나눌 수 있는 다음 도착 시각을 사용한다.')}</p>
      </div>
    </div>
  </section>`);

  const exposure = byId('exposure');
  const space = byId('space-section');
  space.after(details(say('Additional views · 2D snapshots and projected density', '보조 그림 · 2D 단면과 투영 밀도'), [exposure]));
  const cost = byId('cost-section');
  const approximation = byId('approximation');
  const numerical = details(say('Numerical background · field error and integration cost', '수치 적분 배경 · 속도장 오차와 평가 비용'), [approximation, cost]);
  flow.append(numerical);
  byId('learned-composition').append(details(say('Numerical baseline · splitting the Heun integration', '수치 기준 · Heun 적분을 두 구간으로 나누기'), [compositionBlock]));
  document.querySelector('.model-explanation')?.remove();
  mainSections.forEach((index, i) => {
    byId(sections[index][0]).querySelector('.section-heading .number').textContent = sectionLabel(i);
  });
  approximation.querySelector('.section-heading .number').textContent = 'A.';
  cost.querySelector('.section-heading .number').textContent = 'B.';
  document.querySelector('[data-i18n="referencesBody"]')?.closest('.reading-guide')?.remove();
  const references = [
    ['Lecture 2 — Score-Based Perspective: From EBMs to NCSN', 'The log-density gradient at each noise level and the denoising interpretation.', '잡음 수준에 따른 로그 밀도 기울기와 Denoising Score Matching의 해석.'],
    ['Lecture 3 — Score SDE Framework', 'Reverse-time SDE, probability flow ODE, and the Fokker–Planck flux (pp. 42, 55, 70, 79).', '역시간 SDE, 확률 흐름 ODE, Fokker–Planck 확률 흐름(42, 55, 70, 79쪽).'],
    ['Lecture 4 — Flow-Based Perspective', 'Conditional-to-marginal velocity averaging and transport by the continuous-time velocity field.', '조건부 속도에서 주변 속도장을 구성하는 원리와 연속시간 수송.'],
    ['Lecture 5 — A Unified and Systematic Lens', 'Conditioning principle and the score–velocity relation for affine probability paths (pp. 11, 17, 25).', '조건화 원리와 아핀 확률 경로에서의 score–속도 관계(11, 17, 25쪽).'],
    ['Lecture 7 — Sophisticated Solvers for Fast Sampling', 'Separating solver error from field error and comparing the number of field evaluations.', '속도장 오차와 수치 적분 오차의 구분 및 속도장 평가 횟수의 비교.'],
    ['Lecture 8 — Distillation-Based Methods for Fast Sampling', 'Distribution matching versus pointwise matching of an input-to-output map (summary, slide 10).', '분포 일치와 입력별 흐름 사상 일치의 차이(슬라이드 10).'],
    ['Lecture 9 — Learning Fast Generators from Scratch', 'Finite-time solution maps, composition, and the Mean Flow chord (slides 31–35, 45–47).', '유한 시간의 해 사상, 구간 합성 및 Mean Flow 평균 속도(슬라이드 31–35, 45–47).']
  ];
  const footer = document.createElement('section');
  footer.id = 'course-references';
  footer.className = 'course-references';
  footer.innerHTML = `<details class="reference-list">
    <summary>${say('References', '출처')}</summary><ul>${references.map(([title, en, kr]) =>
    `<li><strong>${title}</strong><span>${say(en, kr)}</span></li>`).join('')}</ul>
    <p>${say('Presentation reference: equations, an interactive panel, and a short interpretation read together.', '구성 참고: 수식, 조작형 그림, 결과 해석을 한 흐름에서 읽도록 배치.')}</p>
    <a href="https://the-principles-of-diffusion-models.github.io/#/blog">Tracing the Principles Behind Modern Diffusion Models</a>
    </details>`;
  byId('dye').after(footer);
  footer.insertAdjacentHTML('beforeend', `<details class="extra submission-notes">
    <summary>${say('Model, numerical methods, and source code', '실험 모형·수치 방법·소스 코드')}</summary>
    <p>${say('The main panels share one analytic three-component Gaussian mixture and exact score. Brownian motion is approximated by Euler–Maruyama, the probability flow by Heun, and individual endpoint maps are inspected through numerical rollouts.', '본문은 3성분 가우시안 혼합분포와 해석적인 score를 공유한다. 역시간 SDE는 Euler–Maruyama, 확률 흐름 ODE는 Heun으로 근사하며, 수치 궤적을 통해 입력별 도착점을 비교한다.')}</p>
    <p>${say('Reproduce the fitted model by running node train-mean-flow.cjs from the ver4 folder. The script generates the endpoint targets, fits the ridge coefficients, and reports held-out RMSE before exporting the browser weights.', 'ver4 폴더에서 node train-mean-flow.cjs를 실행하면 학습을 재현할 수 있다. 이 스크립트는 도착점 목표를 만들고, 릿지 회귀 계수를 적합한 뒤 별도 검증 RMSE와 브라우저용 가중치를 저장한다.')}</p>
    <p>${say('The tank solves a two-dimensional scalar transport problem with a prescribed velocity field. Its radial reduction tests which flow properties can be identified from concentration alone; parameters are linked by the displayed normalization.', '수조에서는 주어진 속도장이 2차원 농도를 수송하는 과정을 계산한다. 아래 원형 대칭 모형은 표시된 환산식으로 수조 조건을 받아, 농도만 관측했을 때 구별할 수 있는 흐름의 범위를 확인한다.')}</p>
    <p>${say('A radial-basis model is fitted by ridge regression on Heun endpoint targets. The browser evaluates frozen coefficients. Test initial states use a separate seed and test start/end times are absent from the training grids.', 'Heun 도착점을 목표로 방사 기저 모델을 릿지 회귀로 학습한다. 브라우저에서는 고정된 계수로 예측한다. 검증용 초기 상태는 별도 시드로 뽑았고, 검증 시작·도착 시각은 학습 격자에 없다.')}</p>
    <a href="https://github.com/hellojoa1202/SNU_Archive/tree/main/2026-2/2026-2-Special-Topics-in-System-Software/Project">${say('Project source on GitHub', 'GitHub 프로젝트 소스')}</a>
  </details>`);

})();
