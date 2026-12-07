# [26-2] 시스템소프트웨어특강 기말 프로젝트

## Different Particle Paths for the Same Distribution in Diffusion Models

**Kim Jo A (2026-21050)**

Information System Laboratory, Seoul National University

[Interactive project on GitHub Pages](https://hellojoa1202.github.io/SNU_Archive/2026-2/2026-2-Special-Topics-in-System-Software/Project/dye%20and%20flow%20%28ver4%29/English%20ver/) · [Korean review version](https://hellojoa1202.github.io/SNU_Archive/2026-2/2026-2-Special-Topics-in-System-Software/Project/dye%20and%20flow%20%28ver4%29/Korean%20ver/)

### 0. Abstract

- **Question** — What can a time-indexed density tell us about individual trajectories and where they end?
- **Approach** — One analytic Gaussian-to-mixture experiment, read at three scales.
  - **Snapshots** — Reverse SDE and probability flow ODE at matched times.
  - **Local transport** — Conditional velocity averaging and a boundary-flux check.
  - **Finite intervals** — Endpoint assignment, one-call prediction, and composition across a split time.
- **Extension** — A dye release in flowing water, followed by a controlled comparison of concentration, velocity, tracer endpoints, and flow map composition.

### 1. Experiment sequence

1. **Equal time marginals, different paths**
   - Reverse SDE and probability flow ODE driven by the same analytic score. In the space–time plots, a horizontal slice fixes the comparison time.
   - **Lead-in to 2** — Construction of the deterministic velocity field that gives these marginals.

   ![Space–time paths for the reverse SDE and probability flow ODE at the same time slice](dye%20and%20flow%20%28ver4%29/figures/01-spacetime-paths.png)

2. **Conditional velocities and their average**
   - Candidate velocities for a probe position and time, weighted by the conditional probabilities of the three destination clusters.
   - **Lead-in to 3** — From a pointwise velocity field to the change in probability mass inside a region.

3. **Probability mass through a boundary**
   - Outward flux on the four edges of a rectangle, compared with the slope of its enclosed mass curve. Positive net outward flux corresponds to a falling curve.
   - **Lead-in to 4** — From what enters or leaves a region to which endpoint belongs to each input.

4. **One endpoint set, different assignments**
   - Permutation of a fixed endpoint set. The empirical output distribution stays the same while the paired endpoint error changes.
   - **Lead-in to 5** — A specific arrival point for each input as the prediction target.

5. **One-call endpoint prediction with Mean Flow parameterization**
   - Prediction of the interval-average velocity from the initial point and two times. Endpoint comparison with a one-step Euler baseline and a fine Heun reference.
   - **Lead-in to 6** — Reuse of the fitted predictor over two successive intervals with the first prediction as the second input.

6. **One interval versus two composed intervals**
   - A movable split time in a space–time view. Separate measurements for the gap between the predictions and each prediction’s error relative to the Heun reference.
   - **Lead-in to the extension** — An analytic map with exact composition, alongside a directly observable density and individually tracked particles.

   ![Space–time comparison of one learned prediction, two composed predictions, and the Heun reference](dye%20and%20flow%20%28ver4%29/figures/06-learned-composition.png)

   *Purple · one call. Dashed gray · two calls with a handoff at the gold plane. Blue · Heun reference.*

### 2. Extension · Dye concentration and tracer paths

- **Water tank** — Interactive advection–diffusion simulation with downward flow and prescribed vortices. Randomized release position, width, and vortex parameters.
- **Controlled radial model** — Common downward drift and diffusion with an optional rotation around the moving plume center. A normalized release radius and rotation strength carried over from the selected tank setup.
  - **Concentration and velocity** — Equal concentration at every time. The extra velocity is tangent to equal-concentration curves, and the tangential components cancel when averaging equal and opposite rotations.
  - **Trajectories and composition** — Corresponding tracers reach different endpoints with and without rotation. Within the rotating field, applying its exact flow map in one interval or in two composed intervals gives the same endpoint.

![Two plumes with equal concentration and different tracer paths in the radial dye experiment](dye%20and%20flow%20%28ver4%29/figures/extension-dye-tracers.png)

### 3. Implementation

- **Analytic reference** — Three-component Gaussian mixture; exact density, score, and marginal velocity along an affine Gaussian probability path.
  - Euler–Maruyama for the reverse SDE and Heun for the probability flow ODE. Simpson quadrature for boundary flux and a centered time difference for the enclosed mass rate.
- **Finite-time predictor** — Radial-basis ridge regression using 2,800 endpoint targets from Heun integration. Interval-average velocity parameterization from Lecture 9, with direct regression on numerical targets.
  - Endpoint RMSE over 48 held-out state–time intervals, against a 4,096-field-evaluation Heun reference. One-step Euler **0.425** and fitted predictor **0.108** in the model’s spatial units.
- **Dye model** — Semi-Lagrangian advection and a finite-difference diffusion step for the tank. Analytic Gaussian concentration and tracer maps for the radial comparison.
- **Web implementation** — Shared numerical and visualization code across the English and Korean demos. SVG for the interactive plots, Canvas for the tank, and MathML for the equations.
- **Codex** — AI assistance for implementing the interactive figures, organizing the code, and checking demo behavior.

From the [final demo folder](dye%20and%20flow%20%28ver4%29), run `node train-mean-flow.cjs` to regenerate the model weights and `node --test *.test.cjs` to verify the numerical experiments.

### 4. References

- **Lecture 2 — Score-Based Perspective: From EBMs to NCSN** — Log-density gradient and its denoising interpretation.
- **Lecture 3 — Score SDE Framework** — Probability flow ODE and time-marginal agreement (slides 65–70).
- **Lecture 4 — Flow-Based Perspective** — Conditional-to-marginal velocity averaging and the continuity equation.
- **Lecture 5 — A Unified and Systematic Lens** — Conditioning and the score–velocity relation for affine paths (pp. 11, 17, 25).
- **Lecture 7 — Sophisticated Solvers for Fast Sampling** — Field error, integration error, and field evaluation budgets.
- **Lecture 8 — Distillation-Based Methods for Fast Sampling** — Distribution matching and pointwise map matching (slide 10).
- **Lecture 9 — Learning Fast Generators from Scratch** — Finite-time maps, composition, and Mean Flow interval-average velocity (slides 31–35, 45–47).
- **Presentation reference** — Equations paired with interactive figures and short interpretations. [Tracing the Principles Behind Modern Diffusion Models](https://the-principles-of-diffusion-models.github.io/#/blog)

<details>
<summary>Earlier project versions</summary>

| Version | English | Korean |
| --- | --- | --- |
| Diffusion Flow (ver1) | [English demo][v1-en] | [Korean demo][v1-ko] |
| Sampling Errors (ver2) | [English demo][v2-en] | [Korean demo][v2-ko] |
| Light Traces (ver3) | [English demo][v3-en] | [Korean demo][v3-ko] |

[v1-en]: https://hellojoa1202.github.io/SNU_Archive/2026-2/2026-2-Special-Topics-in-System-Software/Project/diffusion%20flow%20%28ver1%29/English%20ver/
[v1-ko]: https://hellojoa1202.github.io/SNU_Archive/2026-2/2026-2-Special-Topics-in-System-Software/Project/diffusion%20flow%20%28ver1%29/Korean%20ver/
[v2-en]: https://hellojoa1202.github.io/SNU_Archive/2026-2/2026-2-Special-Topics-in-System-Software/Project/sampling%20errors%20%28ver2%29/English%20ver/
[v2-ko]: https://hellojoa1202.github.io/SNU_Archive/2026-2/2026-2-Special-Topics-in-System-Software/Project/sampling%20errors%20%28ver2%29/Korean%20ver/
[v3-en]: https://hellojoa1202.github.io/SNU_Archive/2026-2/2026-2-Special-Topics-in-System-Software/Project/light%20traces%20%28ver3%29/English%20ver/
[v3-ko]: https://hellojoa1202.github.io/SNU_Archive/2026-2/2026-2-Special-Topics-in-System-Software/Project/light%20traces%20%28ver3%29/Korean%20ver/

</details>
