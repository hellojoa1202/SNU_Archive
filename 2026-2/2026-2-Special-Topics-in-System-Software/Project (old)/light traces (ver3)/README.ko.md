<p><sub><a href="https://hellojoa1202.github.io/SNU_Archive/2026-2/2026-2-Special-Topics-in-System-Software/Project%20%28old%29/light%20traces%20%28ver3%29/English%20ver/">English site</a> · <a href="https://hellojoa1202.github.io/SNU_Archive/2026-2/2026-2-Special-Topics-in-System-Software/Project%20%28old%29/light%20traces%20%28ver3%29/Korean%20ver/">한국어 사이트</a> · <a href="README.md">English documentation</a></sub></p>

<p><sub><strong>Light Traces : 분포·속도장·계산</strong><br>역방향 SDE, Probability Flow ODE, Gaussian Flow Matching을 연결하고 분포 생성과 입력별 대응 보존을 구분하는 해석적 시각화입니다.</sub></p>

<p><sub><strong>수학적 배경</strong><br>표준 가우시안 출발점과 세 성분 가우시안 혼합분포의 끝점을 독립적으로 추출한 선형 보간을 사용합니다. 생성 시간은 0.05에서 0.95로 증가하며, 표시된 확산 방정식의 시간과 반대입니다. 0.05의 정확한 주변분포로 초기화합니다. 끝점 특이성과 prior 불일치를 제외한 비교이며, 마지막 장면은 t=1의 최종 목표 분포가 아닙니다.</sub></p>

<p><sub><strong>실험 구성</strong><br>1. SDE·ODE 분포와 개별 경로. 2. 사후 가중 접선 평균과 score 기반 속도. 3. Score 편향과 계산 스텝. 4. 기존 3차원 시공간 경로·시간 단면·밀도 곡면. 5. 같은 NFE에서 Euler·Heun 비교. 6. 출력 경험분포를 정확히 보존하면서 입력별 끝점 대응을 바꾸는 유한 반례.</sub></p>

<p><sub><strong>조작</strong><br>앞의 네 장면은 시간과 선택 표본을 공유하며 언어 전환 시 상태를 유지합니다. 3차원 카메라는 계산 결과를 바꾸지 않습니다. NFE 장면은 별도 시계와 캐시된 정밀 기준을 사용합니다. 끝점 번호 이동은 teacher의 끝점 집합을 유지하면서 입력과의 배정만 바꿉니다.</sub></p>

<p><sub><strong>구현</strong><br>별도 설치 없는 HTML·JavaScript·Canvas·SVG입니다. model.js는 해석적 밀도·score·사후 분포와 SDE·ODE 적분, geometry3d.js는 보존된 3차원 투영, advanced.js는 평가 예산 솔버와 끝점 대응, app.js와 i18n.js는 공통 조작과 양언어 문구를 담당합니다. Worker는 실험을 캐시하며 오래된 응답을 배제합니다. 신경망·Guidance·student 학습은 구현하지 않습니다.</sub></p>

<p><sub><strong>지표</strong><br>가로 좌표의 경험적 CDF 거리는 전체 2차원 일치를 뜻하지 않습니다. 종점 RMSE는 같은 초기점의 같은 최종 시각을 비교합니다. Euler는 스텝당 1회, Heun은 2회 장을 평가합니다. 정밀 기준은 Heun 2,048스텝이며 1,024스텝과의 차이는 민감도 검사입니다. 보증된 오차 상한이나 신경망 실행시간 측정은 아닙니다.</sub></p>

<p><sub><strong>관찰과 해석</strong><br>정확한 연속 시간 조건에서 주변분포가 같아도 경로의 법칙은 다릅니다. 사후 평균 속도는 정확한 score 관계식과 일치합니다. 격자 세분화는 score 자체의 편향을 일반적으로 복구하지 못합니다. 끝점 순열은 출력 측도가 개체별 대응을 정하지 못한다는 반례이며, 중간 시각의 분포를 보존한다고 주장하지 않습니다.</sub></p>

<p><sub><strong>실행과 검증</strong><br>English ver/index.html 또는 Korean ver/index.html을 열거나 이 폴더에서 python3 -m http.server 8000을 실행합니다. node --test *.test.cjs로 수학적 항등식·분포·수치 솔버·NFE·끝점 순열·3차원 투영·양언어·수식 출처를 검사합니다.</sub></p>

<p><sub><strong>참고와 범위</strong><br>제공된 강의록 : score SDE PDF 70, 73–74, 86–87쪽; flow-based 46–47, 62–74쪽; unified 5–6, 16쪽; sampling 13쪽; distillation 12쪽; differential equations 15–16쪽. 표시 수식은 course-equations.json에서 감사합니다. Guidance는 검토했으나 구현 범위에서 제외했습니다. 강의 PDF는 재배포하지 않습니다.</sub></p>
