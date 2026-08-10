const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

const form = document.getElementById("apply-form");
const hint = document.getElementById("form-hint");

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const email = String(data.get("email") || "").trim();
  const product = String(data.get("product") || "").trim();
  const stack = String(data.get("stack") || "").trim();
  const worry = String(data.get("worry") || "").trim();

  const body = [
    `이름: ${name}`,
    `이메일: ${email}`,
    `제품: ${product}`,
    `스택: ${stack || "(미기재)"}`,
    `가장 걱정되는 부분:`,
    worry || "(미기재)",
    "",
    "— SOLEC 웹사이트에서 작성됨",
  ].join("\n");

  const subject = encodeURIComponent(`[SOLEC 의뢰] ${product.slice(0, 60)}`);
  const mailto = `mailto:lagom7890@kakao.com?subject=${subject}&body=${encodeURIComponent(body)}`;

  // 실제 운영 시 이메일/폼 엔드포인트로 교체
  window.location.href = mailto;

  if (hint) {
    hint.textContent = "메일 앱이 열리지 않으면 lagom7890@kakao.com 으로 같은 내용을 보내 주세요.";
  }
});
