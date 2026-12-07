'use strict';

const FlowCopy = {
  title: ['From density to flow maps', '분포에서 흐름 사상까지'],
  intro: ['What does a time series of densities tell us about the motion of individual samples?', '시간에 따른 밀도를 알면 개별 표본이 어떻게 이동했는지도 알 수 있을까?'],
  time: ['Time slice', '단면 시각'],
  sample: ['Sample', '선택 표본'],
  yaw: ['Camera rotation', '카메라 회전'],
  surface: ['Analytic density surface · height represents density', '해석적 밀도 곡면 · 높이는 밀도'],
  probe: ['Observation point', '관측점'],
  directions: ['Conditional velocities', '조건부 속도'],
  reassign: ['Endpoint shift', '끝점 재배정'],
  original: ['ODE endpoint assignment', 'ODE의 끝점 배정'],
  shifted: ['Reassigned endpoints', '재배정한 끝점'],
  split: ['Intermediate time', '중간 시각'],
  budget: ['Field evaluations (NFE)', '속도장 평가 횟수 (NFE)'],
  mapPlot: ['Direct and split Heun paths', '한 구간과 두 구간으로 적분한 Heun 경로'],
  rotation: ['Angular speed', '각속도'],
  diffusion: ['Radial spreading', '반지름 방향 확산'],
  swirl: ['Spreading with rotation', '회전을 더한 확산'],
  sections: [
    {
      id: 'marginals', lecture: ['Lectures 2–3', '2–3강'],
      title: ['One density, different trajectories', '같은 밀도, 서로 다른 궤적'],
      points: [
        ['Score points toward the steepest increase in log density at the current time.', 'Score는 현재 시각의 로그 밀도가 가장 가파르게 증가하는 방향을 나타낸다.'],
        ['With the exact score and a shared initial law, the reverse SDE and probability flow ODE have the same time marginals. The selected sample follows two different trajectories.', '정확한 score와 같은 초기 분포를 쓰면 역 SDE와 확률 흐름 ODE는 같은 시각별 주변분포를 따른다. 같은 점에서 출발한 표본의 궤적은 달라질 수 있다.'],
        ['The slice shows numerical samples and analytic density contours. Displayed time is on the solver grid.', '단면에는 수치 표본과 해석적 밀도 등고선이 함께 나타난다. 표시 시각은 솔버 격자에 맞춘다.']
      ],
      equations: ['sₜ(x) = ∇ₓ log pₜ(x)', 'dXₜ = [Xₜ/t + 2cₜsₜ(Xₜ)] dt + √(2cₜ) dWₜ', 'dXₜ/dt = Xₜ/t + cₜsₜ(Xₜ),    cₜ = (1−t)/t'],
      note: ['Generation time t runs from 0.05 to 0.95 in the Gaussian-mixture model.', '가우시안 혼합 모형에서 생성 시각 t의 범위는 0.05–0.95다.']
    },
    {
      id: 'field', lecture: ['Lectures 4–5', '4–5강'],
      title: ['From conditional paths to one velocity field', '조건부 경로에서 하나의 속도장으로'],
      points: [
        ['Pair independent Gaussian noise ε with a target sample Y. The straight path for that pair has velocity Y−ε.', '독립인 가우시안 잡음 ε와 목표 표본 Y를 한 쌍으로 잡는다. 이 쌍을 잇는 직선의 속도는 Y−ε다.'],
        ['At a given position and time, posterior weights tell us how much each possible direction contributes. The average gives the marginal velocity.', '같은 위치와 시각을 지날 수 있는 쌍이 여러 개라면, 각 방향을 사후 확률로 가중 평균해 주변 속도를 구한다.'],
        ['The continuity equation links the mean velocity to density change. Starting from the same law, the smooth ODE and the conditional paths share that density evolution.', '연속 방정식은 평균 속도와 밀도의 변화를 연결한다. 같은 초기 분포에서 출발하면, 이 모형의 매끄러운 ODE와 조건부 경로는 같은 밀도 변화를 만든다.']
      ],
      equations: ['Xₜ = (1−t)ε + tY', 'vₜ(x) = E[Y−ε | Xₜ = x] = x/t + ((1−t)/t)sₜ(x)', '∂ₜpₜ + ∇·(pₜvₜ) = 0'],
      note: ['This Gaussian interpolation yields the score identity above. Faint arrows are weighted representatives of the conditional velocity; their mean matches the analytic score field.', '위 score 항등식은 이 가우시안 보간에서 성립한다. 옅은 화살표는 조건부 속도를 대표하는 가중 표본이며, 그 평균은 score로 계산한 속도와 일치한다.']
    },
    {
      id: 'assignment', lecture: ['Lecture 8', '8강'],
      title: ['Matching outputs and matching assignments', '출력 분포 맞추기와 입력별 대응 맞추기'],
      points: [
        ['Reassign the existing ODE endpoints among the same starting samples. The output point set stays identical.', '기존 ODE 끝점을 같은 출발점들 사이에서 재배정한다. 끝점의 위치와 개수는 그대로다.'],
        ['The highlighted segment shows the assignment for one input. Paired error measures how much the new endpoint differs from the original.', '강조한 선분은 선택한 입력과 끝점의 대응이다. 대응 오차는 재배정한 끝점이 원래 끝점과 얼마나 다른지 나타낸다.']
      ],
      equations: ['μ̂ = (1/n) ∑ᵢ δ(yᵢ) = (1/n) ∑ᵢ δ(yπ(i))', 'RMSE = √[(1/n) ∑ᵢ ‖yᵢ − yπ(i)‖²]'],
      note: ['Segments show endpoint assignments. This finite example illustrates the objectives of distillation.', '선분은 시작점과 끝점의 배정을 나타낸다. 이 유한 표본 예시는 증류에서 두 목표가 어떻게 다른지 보여준다.']
    },
    {
      id: 'map', lecture: ['Lectures 7 & 9', '7·9강'],
      title: ['From instantaneous velocity to finite-time motion', '순간 속도에서 유한 시간의 이동으로'],
      points: [
        ['A velocity field gives the current direction and rate of motion. A flow map gives the position reached at a specified future time.', '속도장은 지금 움직이는 방향과 크기를 준다. 흐름 사상은 정해진 미래 시각에 도달하는 위치를 준다.'],
        ['For the exact ODE, going through u gives the same endpoint as going straight from s to t. The two numerical approximations use the same total number of field evaluations.', '정확한 ODE에서는 중간 시각 u를 거쳐도 s에서 t까지 한 번에 보낸 것과 끝점이 같다. 화면의 두 수치 근사는 같은 횟수만큼 속도장을 평가한다.'],
        ['Lecture 9 uses consistency across intervals to motivate learning finite-time transitions directly.', '9강은 구간 사이의 이 일관성을 이용해 유한 시간의 이동을 직접 학습하는 방법으로 이어진다.']
      ],
      equations: ['Φₛ→ₜ(x) = x + ∫ₛᵗ vᵣ(Φₛ→ᵣ(x)) dr', 'Φᵤ→ₜ(Φₛ→ᵤ(x)) = Φₛ→ₜ(x),    s ≤ u ≤ t'],
      note: ['A nonzero endpoint gap comes from Heun discretization. The split route distributes the budget between the two intervals.', '끝점 사이에 차이가 생기면 Heun 이산화에서 온다. 두 구간으로 나눈 경로는 전체 계산 예산을 두 구간에 나눠 쓴다.']
    },
    {
      id: 'dye', lecture: ['Synthesis', '종합'],
      title: ['A drop of dye and a hidden rotation', '물감 한 방울과 농도에 드러나지 않는 회전'],
      points: [
        ['A radially symmetric dye drop spreads. Add rigid rotation and the concentration at each location is unchanged, even as transport trajectories bend.', '원형 대칭인 물감이 퍼진다. 강체 회전을 더해도 위치마다 농도는 그대로지만, 수송 궤적은 휘어진다.'],
        ['The two views share the same analytic concentration field. The marked trajectory follows the deterministic transport map representing that density.', '두 그림의 농도장은 같은 해석식으로 계산한다. 표시한 궤적은 그 농도 변화를 나타내는 결정론적 수송 사상을 따른다.'],
        ['The rotation arrow is tangent to the dashed concentration contour. Its added probability flux has zero divergence, so the density evolution stays the same.', '회전 화살표는 점선으로 표시한 등농도선에 접한다. 회전이 더한 확률 흐름의 발산이 0이므로 밀도 변화는 같다.']
      ],
      equations: ['q(t) = q₀ + 2Dt,    pₜ(x) = exp[−‖x‖²/(2q(t))] / (2πq(t))', 'vₜ(x) = (D/q(t))x,    w(x) = ω(−x₂, x₁)', '∇·(pₜw) = ∇pₜ·w + pₜ∇·w = 0', 'Φₛ→ₜ(x) = √(q(t)/q(s)) Rω(t−s) x'],
      note: ['Idealized two-dimensional diffusion on an unbounded plane. The plotted trajectories are deterministic transport paths for the diffusion density.', '경계가 없는 평면의 이상화된 2차원 확산이다. 반지름 방향 궤적은 확산을 나타내는 수송 ODE의 경로이며 실제 물감 분자의 브라운 경로와 구분된다.']
    }
  ]
};
