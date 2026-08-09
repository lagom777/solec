const lessons = [
  { category: "기초", title: "인증과 인가의 차이", body: "로그인했는지(인증)와 이 데이터에 접근해도 되는지(인가)는 별개입니다. API마다 서버에서 소유자·역할을 다시 확인해야 합니다.", action: "각 API에 ‘현재 사용자에게 이 리소스가 속하는가?’ 검사를 적어보세요." },
  { category: "웹", title: "IDOR / 객체 권한", body: "URL의 숫자나 UUID만 바꿔 다른 사용자의 주문·파일·대화가 보이면 권한 검사가 빠진 것입니다.", action: "테스트 계정 2개로 서로의 리소스에 접근할 수 없는지 확인하세요." },
  { category: "데이터", title: "API 키와 시크릿", body: "프론트엔드 번들, Git 저장소, 로그에는 비밀값을 넣지 않습니다. 브라우저에 노출된 키는 비밀이 아닙니다.", action: "키를 서버 환경변수로 옮기고, 이미 노출된 키는 폐기·재발급하세요." },
  { category: "데이터", title: "RLS와 최소 권한", body: "Supabase anon 키가 공개되어도 괜찮으려면 테이블별 Row Level Security 정책이 실제 사용자 경계를 강제해야 합니다.", action: "‘로그인하지 않은 사용자 / 다른 사용자 / 관리자’ 3가지로 읽기·쓰기 권한을 확인하세요." },
  { category: "AI", title: "프롬프트 인젝션", body: "사용자 입력은 신뢰할 수 없는 데이터입니다. 시스템 지시를 덮어쓰거나 내부 정보·도구를 요청할 수 있습니다.", action: "도구 호출을 allowlist로 제한하고, 민감한 판단은 모델 출력만으로 결정하지 마세요." },
  { category: "AI", title: "에이전트 도구 권한", body: "AI가 이메일 전송·결제·삭제를 직접 실행한다면 영향 범위가 커집니다. 읽기와 쓰기 권한을 분리하고 승인 단계를 둡니다.", action: "각 도구에 입력 검증, 사용자 확인, 실행 로그를 추가하세요." },
  { category: "운영", title: "웹훅 서명 검증", body: "결제·이벤트 웹훅은 발신자를 검증하지 않으면 누구나 성공 결제나 상태 변경 요청을 위조할 수 있습니다.", action: "서명·timestamp·재전송 방지를 서버에서 검증하세요." },
  { category: "운영", title: "로그와 비용 모니터링", body: "AI 서비스는 오류뿐 아니라 토큰 사용량, 요청량, 비정상 국가·계정 패턴을 함께 봐야 과금 악용을 빨리 발견할 수 있습니다.", action: "사용자별 rate limit과 일일 비용 알림을 설정하세요." }
];

const checks = [
  ["모든 서버 API에서 로그인 사용자와 리소스 소유자를 함께 확인한다", 15, "인증·인가"],
  ["프론트엔드, Git, 로그에 OpenAI·결제·DB 비밀키가 없다", 15, "시크릿"],
  ["데이터베이스 테이블에 사용자 경계를 강제하는 정책이 있다", 15, "데이터"],
  ["관리자 기능은 별도 역할 검사를 하며 UI 숨김에 의존하지 않는다", 10, "권한"],
  ["AI가 호출할 수 있는 도구와 인자는 allowlist로 제한한다", 10, "AI"],
  ["AI 응답을 그대로 HTML·SQL·명령어·권한 판단에 사용하지 않는다", 10, "AI"],
  ["결제·웹훅 요청의 서명과 중복 이벤트를 검증한다", 10, "결제"],
  ["로그에 비밀번호·토큰·개인정보를 남기지 않는다", 5, "운영"],
  ["로그인·비용 발생 API에 rate limit과 사용량 알림이 있다", 5, "운영"],
  ["배포 전 스테이징에서 재점검하고 변경사항을 기록한다", 5, "운영"]
];

const guideStages = [
  { n: "01", title: "무엇을 지켜야 하는지 목록 만들기", goal: "자산과 민감정보를 먼저 찾습니다.", explain: "보안 점검은 해킹 기술보다 ‘무엇이 새면 큰일인가’를 정하는 데서 시작합니다. 사용자 계정, 결제 기록, 업로드 파일, AI 대화 내용, API 키를 한 줄씩 적어보세요.", example: "예: 고객 이메일은 개인정보, OpenAI 키는 비밀정보, 공개 블로그 글은 공개정보입니다. 같은 데이터라도 공개 범위와 피해가 다릅니다.", do: ["서비스 화면과 API 목록을 적습니다.", "데이터를 공개·내부·민감으로 분류합니다.", "각 데이터의 보관 위치와 삭제 시점을 확인합니다."], check: "내 서비스의 가장 중요한 데이터 3개와 저장 위치를 말할 수 있나요?" },
  { n: "02", title: "로그인과 권한을 분리해서 보기", goal: "‘누구인지’와 ‘무엇을 할 수 있는지’를 구분합니다.", explain: "인증은 사용자 확인이고, 인가는 행동 허용 여부입니다. 로그인했다고 모든 사용자의 주문·파일·관리자 화면을 볼 수 있으면 권한 문제가 생깁니다.", example: "예: /api/orders/123에서 숫자만 124로 바꿨을 때 다른 사람 주문이 나오면 IDOR 가능성을 의심합니다. 서버가 현재 사용자와 주문 소유자를 다시 확인해야 합니다.", do: ["일반 사용자·운영자·관리자 역할을 표로 만듭니다.", "모든 읽기·쓰기 API에 소유권 검사를 표시합니다.", "화면에서 버튼을 숨기는 것만으로 권한을 보호하지 않습니다."], check: "URL, 요청 본문, 쿠키를 바꿔도 서버가 권한을 다시 확인하나요?" },
  { n: "03", title: "비밀값과 공개값 나누기", goal: "키가 유출돼도 피해가 커지지 않게 합니다.", explain: "브라우저에 전달되는 값은 사용자가 볼 수 있다고 가정해야 합니다. API 키, DB 비밀번호, 결제 서명키는 서버 환경변수나 비밀 저장소에 두고 클라이언트로 보내지 않습니다.", example: "예: NEXT_PUBLIC_ 또는 VITE_ 접두어가 붙은 값은 보통 브라우저 번들에 들어갑니다. 공개해도 되는 값인지 먼저 확인하세요.", do: ["Git 저장소와 빌드 결과에서 key, token, secret을 검색합니다.", "유출된 키는 삭제가 아니라 즉시 폐기·재발급합니다.", "개발·스테이징·운영 키를 분리합니다."], check: "키를 새로 발급해도 과거 로그와 빌드 파일에서 재사용되지 않나요?" },
  { n: "04", title: "입력값은 항상 의심하기", goal: "사용자 입력을 명령어처럼 실행하지 않습니다.", explain: "입력값은 이름·검색어·파일명·AI 프롬프트 모두 포함합니다. 화면에 그대로 HTML로 넣거나 SQL·셸 명령과 이어 붙이면 주입 문제가 생길 수 있습니다.", example: "예: 댓글을 innerHTML로 렌더링하지 말고 textContent를 사용합니다. DB 쿼리는 문자열 조합 대신 파라미터 바인딩을 사용합니다.", do: ["출력 위치별 이스케이프와 검증 방식을 정합니다.", "허용 목록 기반으로 파일 확장자·크기·형식을 제한합니다.", "실패한 입력도 사용자에게 내부 경로·스택을 노출하지 않습니다."], check: "입력값이 HTML, SQL, 셸, Markdown, 프롬프트로 들어가는 지점을 찾았나요?" },
  { n: "05", title: "AI 기능에 안전장치 달기", goal: "모델의 답변을 권한으로 착각하지 않습니다.", explain: "AI는 문장을 생성할 뿐, 권한 판단의 최종 주체가 되면 안 됩니다. 도구 호출은 서버의 allowlist, 사용자 권한, 입력 검증, 승인 단계를 통과해야 합니다.", example: "예: ‘환불 처리해줘’라는 답변이 나와도 결제 서버가 실제 환불을 실행하기 전에 로그인 사용자·주문 소유자·금액·중복 요청을 다시 검사합니다.", do: ["AI가 접근 가능한 도구를 최소 목록으로 제한합니다.", "읽기 도구와 쓰기 도구를 분리합니다.", "민감한 작업은 미리보기·사용자 승인·감사 로그를 둡니다."], check: "AI가 잘못 말해도 결제·삭제·메일 발송이 자동 실행되지 않나요?" },
  { n: "06", title: "브라우저와 API의 기본 방어", goal: "실수로 생기는 공격면을 줄입니다.", explain: "HTTPS, 보안 헤더, CORS, 쿠키 옵션, rate limit은 화려하지 않지만 기본 방어선입니다. 단, 헤더가 있다고 모든 취약점이 해결되는 것은 아닙니다.", example: "예: CSP는 실행 가능한 스크립트 출처를 줄이고, HttpOnly 쿠키는 자바스크립트가 세션 쿠키를 읽지 못하게 합니다.", do: ["HTTPS와 HSTS 적용 여부를 확인합니다.", "CSP·X-Content-Type-Options·Referrer-Policy를 검토합니다.", "로그인·비밀번호 재설정·AI 요청에 rate limit을 적용합니다."], check: "헤더뿐 아니라 실제 쿠키 속성과 API별 rate limit도 확인했나요?" },
  { n: "07", title: "로그와 사고 대응 준비", goal: "문제가 생겼을 때 알아차리고 복구합니다.", explain: "보안은 예방만이 아닙니다. 누가 언제 어떤 API를 호출했는지, 실패가 급증했는지, 키가 사용됐는지 알 수 있어야 합니다. 단, 비밀번호와 토큰을 로그에 남기면 안 됩니다.", example: "예: 관리자 로그인 실패 20회, 평소와 다른 국가에서 대량 다운로드, 결제 webhook 서명 실패를 알림 대상으로 정합니다.", do: ["감사 로그 필드를 정합니다: actor, action, target, result, request id.", "민감정보를 마스킹하고 보관 기간을 정합니다.", "키 폐기·세션 만료·백업 복구 절차를 문서화합니다."], check: "사고가 오늘 발생하면 누가 무엇을 중단하고 어디서 증거를 확인할지 정해져 있나요?" },
  { n: "08", title: "변경 전후로 다시 확인하기", goal: "점검을 일회성 이벤트가 아니라 습관으로 만듭니다.", explain: "새 기능, 라이브러리, 결제 연동, AI 도구 추가는 권한과 데이터 흐름을 바꿉니다. 배포 전에 위험을 기록하고, 배포 후 핵심 경로를 재확인하세요.", example: "예: 파일 업로드 기능을 추가했다면 파일 타입·크기·저장 공개 여부·다운로드 권한·악성 파일 처리까지 한 흐름으로 봅니다.", do: ["PR 또는 배포 체크리스트에 보안 질문을 넣습니다.", "최소 2개 계정으로 소유권 경계를 테스트합니다.", "발견 사항에 담당자·기한·재현 방법을 기록합니다."], check: "최근 변경된 기능의 데이터 흐름과 권한 경계를 그림으로 그릴 수 있나요?" }
];

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function renderLessons(filter = "", category = "전체") {
  const grid = $("#lesson-grid");
  if (!grid) return;
  const query = filter.toLowerCase();
  const visible = lessons.filter((lesson) => (category === "전체" || lesson.category === category) && `${lesson.title} ${lesson.body} ${lesson.action}`.toLowerCase().includes(query));
  grid.innerHTML = visible.length ? visible.map((lesson) => `<article class="lesson-card"><div class="lesson-top"><span class="tag">${lesson.category}</span><span class="lesson-mark">SEC / NOTE</span></div><h3>${lesson.title}</h3><p>${lesson.body}</p><div class="lesson-action"><strong>오늘 해볼 것</strong><span>${lesson.action}</span></div></article>`).join("") : `<p class="empty-state">조건에 맞는 카드가 없습니다.</p>`;
}

function renderFilters() {
  const root = $("#lesson-filters");
  if (!root) return;
  const categories = ["전체", ...new Set(lessons.map((lesson) => lesson.category))];
  root.innerHTML = categories.map((category, index) => `<button type="button" class="filter-btn${index === 0 ? " is-active" : ""}" data-category="${category}">${category}</button>`).join("");
  root.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-category]");
    if (!button) return;
    $$(".filter-btn").forEach((item) => item.classList.toggle("is-active", item === button));
    renderLessons($("#lesson-search").value, button.dataset.category);
  });
}

function updateScore() {
  const answered = $$(".check-item input").filter((input) => input.checked);
  const score = answered.reduce((sum, input) => sum + Number(input.dataset.weight), 0);
  const total = checks.length;
  $("#check-score").textContent = score;
  $("#check-progress").style.width = `${Math.round((answered.length / total) * 100)}%`;
  const grade = score >= 85 ? "기본 방어 양호" : score >= 60 ? "보완이 필요함" : score > 0 ? "우선 점검 권장" : "아직 시작 전";
  $("#check-grade").textContent = grade;
  localStorage.setItem("solec-checks", JSON.stringify(answered.map((input) => input.dataset.index)));
}

function renderChecklist() {
  const saved = JSON.parse(localStorage.getItem("solec-checks") || "[]");
  $("#checklist").innerHTML = checks.map(([text, weight, topic], index) => `<label class="check-item"><input type="checkbox" data-index="${index}" data-weight="${weight}" ${saved.includes(String(index)) ? "checked" : ""}/><span class="check-copy"><strong>${text}</strong><small>${topic} · ${weight}점</small></span><span class="check-state">확인</span></label>`).join("");
  $$(".check-item input").forEach((input) => input.addEventListener("change", updateScore));
  updateScore();
}

function renderGuide() {
  const root = $("#guide-stages");
  if (!root) return;
  root.innerHTML = guideStages.map((stage, index) => `<article class="guide-stage${index === 0 ? " is-open" : ""}"><button class="guide-toggle" type="button" aria-expanded="${index === 0}" aria-controls="guide-body-${index}"><span class="stage-number">${stage.n}</span><span><strong>${stage.title}</strong><small>${stage.goal}</small></span><span class="guide-chevron" aria-hidden="true">+</span></button><div class="guide-body" id="guide-body-${index}"${index === 0 ? "" : " hidden"}><div class="guide-columns"><div><h4>쉽게 이해하기</h4><p>${stage.explain}</p></div><div><h4>예시</h4><p>${stage.example}</p></div></div><div class="guide-do"><h4>지금 해보기</h4><ol>${stage.do.map((item) => `<li>${item}</li>`).join("")}</ol></div><div class="guide-question"><strong>완료 질문</strong><span>${stage.check}</span></div></div></article>`).join("");
  $$(".guide-toggle").forEach((button) => button.addEventListener("click", () => { const body = document.getElementById(button.getAttribute("aria-controls")); const stage = button.closest(".guide-stage"); const open = button.getAttribute("aria-expanded") === "true"; button.setAttribute("aria-expanded", String(!open)); body.hidden = open; stage.classList.toggle("is-open", !open); }));
}

function analyzeHeaders() {
  const raw = $("#header-input").value.toLowerCase();
  const expected = [
    ["content-security-policy", "CSP", "스크립트·리소스 출처를 제한합니다."],
    ["strict-transport-security", "HSTS", "HTTPS 접속을 강제합니다."],
    ["x-content-type-options", "X-Content-Type-Options", "MIME 스니핑을 줄입니다."],
    ["referrer-policy", "Referrer-Policy", "이동 시 전달되는 URL 정보를 줄입니다."],
    ["permissions-policy", "Permissions-Policy", "브라우저 기능 권한을 제한합니다."],
    ["x-frame-options", "X-Frame-Options", "클릭재킹 방어에 도움을 줍니다."]
  ];
  const results = expected.map(([key, name, description]) => ({ name, description, ok: raw.includes(key) }));
  $("#header-results").innerHTML = results.map((result) => `<div class="header-result ${result.ok ? "ok" : "warn"}"><span>${result.ok ? "PASS" : "CHECK"}</span><div><strong>${result.name}</strong><p>${result.description}</p></div></div>`).join("") + `<p class="tool-note">이 도구는 헤더 이름의 존재만 확인합니다. 값의 안전성, CSP nonce 설계, 쿠키 속성, 서버 설정까지는 전문가 검토가 필요합니다.</p>`;
}

function checklistText() {
  const answered = $$(".check-item input:checked").length;
  const score = $("#check-score").textContent;
  return `SOLEC 셀프 진단 결과\n점수: ${score}/100\n확인 항목: ${answered}/${checks.length}\n\n${checks.map(([text], index) => `${$( `.check-item input[data-index="${index}"]`).checked ? "[확인]" : "[미확인]"} ${text}`).join("\n")}`;
}

document.addEventListener("DOMContentLoaded", () => {
  renderFilters();
  renderLessons();
  renderChecklist();
  renderGuide();
  $("#lesson-search")?.addEventListener("input", (event) => renderLessons(event.target.value, $(".filter-btn.is-active")?.dataset.category || "전체"));
  $$(".hub-tab").forEach((tab) => tab.addEventListener("click", () => {
    $$(".hub-tab").forEach((item) => { item.classList.toggle("is-active", item === tab); item.setAttribute("aria-selected", item === tab); });
    $$(".hub-panel").forEach((panel) => { panel.hidden = panel.id !== tab.dataset.tab; panel.classList.toggle("is-active", panel.id === tab.dataset.tab); });
  }));
  $("#analyze-headers")?.addEventListener("click", analyzeHeaders);
  $("#clear-headers")?.addEventListener("click", () => { $("#header-input").value = ""; $("#header-results").innerHTML = `<p class="empty-state">헤더를 입력하면 결과가 여기에 표시됩니다.</p>`; });
  $("#copy-check")?.addEventListener("click", async () => { await navigator.clipboard?.writeText(checklistText()); $("#copy-check").textContent = "복사됨"; setTimeout(() => { $("#copy-check").textContent = "결과 복사"; }, 1400); });
  $("#download-check")?.addEventListener("click", () => { const blob = new Blob([checklistText()], { type: "text/plain;charset=utf-8" }); const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = "solec-self-check.txt"; link.click(); URL.revokeObjectURL(link.href); });
});
