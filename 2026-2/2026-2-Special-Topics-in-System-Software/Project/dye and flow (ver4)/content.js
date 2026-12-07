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
    [0, 'Compare a time slice of the particle clouds with the path of one initial particle.', '같은 시각의 점구름을 비교하고, 같은 출발점에서 나온 입자 하나를 따라간다.'],
    [2, 'Average possible velocities at each location.', '같은 위치를 지나는 속도를 평균한다.'],
    [5, 'Track which endpoint belongs to each input.', '출발점마다 어느 끝점에 닿는지 따로 본다.'],
    [6, 'Check whether a finite-time map agrees with the composition of two shorter maps.', '한 구간의 흐름 사상과 두 구간의 합성이 같은 도착점을 주는지 확인한다.'],
    [7, 'Compare dye concentration and tracer endpoints with and without rotation.', '회전을 더했을 때 물감 농도와 추적점의 도착 위치를 비교한다.']
  ];
  document.querySelector('.roadmap').innerHTML = overview
    .map(([i, en, kr]) => `<li>${link(sections[i])}<small>${say(en, kr)}</small></li>`).join('');

  const lectureOutline = [
    ['Variational models', '변분 관점', 'Forward noising sets the generation problem. The demo begins with its continuous-time formulation.', '정방향 잡음 과정이 생성 문제를 정한다. 본문은 이를 연속시간으로 옮긴 뒤부터 다룬다.'],
    ['Score estimation', 'Score 추정', 'The score gives a local log-density gradient. The analytic benchmark supplies it exactly.', 'score는 로그 밀도의 국소 기울기다. 기준 실험에서는 해석식으로 정확한 값을 구한다.'],
    ['Reverse SDE and probability flow', '역 SDE와 확률 흐름', 'Sections 1–2 compare common marginals and different sample paths.', '1–2번에서 시각별 주변분포와 개별 입자 경로를 비교한다.'],
    ['Flow Matching', 'Flow Matching', 'Section 3 constructs the marginal velocity by averaging conditional velocities.', '3번에서 조건부 속도를 평균해 주변 속도장을 구성한다.'],
    ['Unified predictions', '예측 대상의 통합', 'Section 3 compares the conditional mean with the score-based expression for the same Gaussian path.', '3번에서 같은 가우시안 경로의 조건부 평균과 score로 구한 속도를 대조한다.'],
    ['Guidance', '조건부 유도', 'Guidance changes the field to favor a condition. The main comparison holds the target marginal evolution fixed.', 'Guidance는 조건을 반영하도록 장을 바꾼다. 본문의 주 비교에서는 목표 주변분포의 변화를 고정한다.'],
    ['Numerical sampling', '수치 샘플링', 'The supplementary comparison measures integration error under matched field evaluations.', '수치 비교에서는 속도장 평가 횟수를 맞춘 뒤 적분 오차를 비교한다.'],
    ['Distillation objectives', '증류의 목표', 'Section 4 distinguishes output-distribution matching from input-to-endpoint matching.', '4번에서 출력분포 일치와 입력별 도착점 일치를 구분한다.'],
    ['Finite-time flow maps', '유한 시간의 흐름 사상', 'Section 5 connects instantaneous velocity, the Mean Flow chord, and composition across intervals.', '5번에서 순간 속도, Mean Flow의 평균 속도, 구간 간 합성을 연결한다.']
  ];
  document.querySelector('.roadmap').insertAdjacentHTML('afterend', `<details class="extra lecture-outline">
    <summary>${say('How the nine lectures connect to this project', '9개 강의와 프로젝트의 연결')}</summary>
    <ol>${lectureOutline.map(([en, kr, noteEn, noteKr]) =>
      `<li><strong>${say(en, kr)}</strong> <span>${say(noteEn, noteKr)}</span></li>`).join('')}</ol></details>`);

  function copy(key, en, kr) {
    const node = document.querySelector(`[data-i18n="${key}"]`);
    if (node) node.textContent = say(en, kr);
  }

  copy('title', 'Different Particle Paths for the Same Distribution in Diffusion Models', '확산 모델에서 같은 분포를 만드는 서로 다른 입자 경로');
  copy('intro',
    'A reverse SDE and its probability flow ODE share time marginals under the exact score. We compare sample paths, construct a velocity field by conditional averaging, and examine the extra constraints imposed by an input-to-endpoint map.',
    '정확한 score를 쓰면 역시간 SDE와 이에 대응하는 확률 흐름 ODE의 시각별 주변분포는 일치한다. 두 과정의 개별 궤적을 비교하고, 조건부 평균으로 속도장을 구성한 뒤, 입력과 도착점 사이의 대응에 어떤 조건이 더 필요한지 살펴본다.');
  for (const [id, en, kr] of sections.slice(0, 6)) {
    byId(id).querySelector('h2').textContent = say(en, kr);
  }
  copy('modelnote',
    'The main experiments use a Gaussian source and a smooth three-cluster target. The final example uses a separate radial diffusion model.',
    '본 실험은 가우시안 출발 분포와 매끄러운 세 군집 목표 분포를 사용한다. 마지막 예에서는 반지름 방향으로 퍼지는 별도의 확산 모형을 사용한다.');
  copy('referencesBody',
    'Score SDE notes, pp. 70–74. Flow Matching and the unified perspective, pp. 46–47 and pp. 5–6, 16 respectively. Sampling and distillation notes, pp. 13 and 12. Learning Fast Generators from Scratch, slides 31–35 and 45–47 (general flow map and Mean Flow).',
    'Score SDE 자료 70–74쪽. Flow Matching 자료 46–47쪽과 통합 관점 자료 5–6, 16쪽. 샘플링 자료 13쪽과 증류 자료 12쪽. 빠른 생성기 강의 슬라이드 31–35와 45–47(일반 흐름 사상과 Mean Flow).');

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
      <div class="tank-toolbar"><button id="tank-replay" type="button" aria-controls="dye-tank">${say('Replay dye release', '물감 투입 다시 보기')}</button></div>
      <div class="tank-diagram">
        <div class="tank-air" aria-hidden="true">
          <span class="tank-nozzle"></span><span class="tank-inlet-label">${say('Dye inlet', '물감 투입점')}</span>
        </div>
        <div class="tank-water">
          <canvas id="dye-tank" width="300" height="104" role="img"
            aria-label="${say('Side-view dye concentration inside the tank','수조 옆면에 보이는 물감 농도')}"></canvas>
          <span class="tank-surface-label">${say('Water surface', '수면')}</span>
          <span class="tank-direction">${say('Downward flow','물의 흐름')} <span aria-hidden="true">↓</span></span>
        </div>
        <div class="tank-bottom">${say('Observation window · concentration is mapped to blue intensity','수조 관측 영역 · 물감 농도가 높을수록 진한 파랑')}</div>
      </div>
    </figure>
    <p class="worked-setup"><strong>${say('Example parameters', '계산 설정')}</strong>
      <math><mi>q</mi><mo>(</mo><mi>t</mi><mo>)</mo><mo>=</mo><mn>1</mn><mo>+</mo><mi>t</mi><mo>,</mo><mspace width=".5em"></mspace><mi>D</mi><mo>=</mo><mn>½</mn><mo>,</mo><mspace width=".5em"></mspace><mi>x</mi><mo>=</mo><mo>(</mo><mn>1</mn><mo>,</mo><mn>0</mn><mo>)</mo><mo>,</mo><mspace width=".5em"></mspace><mi>ω</mi><mo>=</mo><mi>π</mi><mo>/</mo><mn>2</mn></math>
    </p>
    <div id="synthesis-view" class="synthesis-view">
      <div class="synthesis-toolbar">
        <button type="button" id="synthesis-play" aria-controls="synthesis-graph">${say('Play synthesis', '전체 흐름 재생')}</button>
        <div id="synthesis-steps" role="group" aria-label="${say('Synthesis stages', '종합 예제 단계')}"></div>
      </div>
      <div class="synthesis-status"><strong id="synthesis-stage" aria-live="polite"></strong>
        <progress id="synthesis-progress" max="4" value="0" aria-label="${say('Playback progress across four stages','네 장면의 재생 진행률')}"></progress></div>
      <label id="synthesis-midpoint-control" class="synthesis-adjustment" for="synthesis-midpoint" hidden>
        ${say('Split time u', '합성 경계 시각 u')}
        <input type="range" id="synthesis-midpoint" min=".15" max=".85" step=".01" value=".5">
      </label>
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
          <p>${say('The concentration depends on radius. A rotational component w = ω(−x₂, x₁) stays tangent to its level sets, and has zero divergence, so ∇·(pₜw) = 0.', '농도는 반지름으로 정해진다. 회전 성분 w = ω(−x₂, x₁)는 등농도선에 접하고 자체 발산이 0이므로 ∇·(pₜw) = 0이다.')}</p>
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
        <dt>${say('Flow map · compose two time intervals', '흐름 사상 · 두 시간 구간의 합성')}</dt>
        <dd>
          ${equation('dye-composition','<msub><mi>Φ</mi><mrow><mi>s</mi><mo>→</mo><mi>t</mi></mrow></msub><mo>(</mo><mi>x</mi><mo>)</mo><mo>=</mo><msqrt><mfrac><mrow><mi>q</mi><mo>(</mo><mi>t</mi><mo>)</mo></mrow><mrow><mi>q</mi><mo>(</mo><mi>s</mi><mo>)</mo></mrow></mfrac></msqrt><msub><mi>R</mi><mrow><mi>ω</mi><mo>(</mo><mi>t</mi><mo>−</mo><mi>s</mi><mo>)</mo></mrow></msub><mi>x</mi>')}
          <p>${say('Move u. The factors √q(u) and √[2/q(u)] multiply to √2, while the rotation angles sum to π/2. The same tracer reaches (0, √2) for every split.', 'u를 움직여 보자. 두 구간의 반지름 배율 √q(u)와 √[2/q(u)]를 곱하면 √2이고, 회전각의 합은 π/2다. 어디에서 나눠도 추적 입자의 끝점은 (0, √2)다.')}</p>
        </dd>
      </div>
    </dl>
    <p class="caption">${say('The velocity fields describe deterministic transport of a two-dimensional diffusion density on an unbounded plane.', '경계 없는 평면에서 2차원 확산의 농도 변화를 나타내는 결정론적 수송 모형이다.')}</p>
  </section>`;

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
})();
