// Nova Era — personalize estes dados antes de publicar.
const CONFIG = {
  serverIp: "SEU-IP-AQUI",
  discordUrl: "https://discord.gg/wvgmBaxAJ",
  supportEmail: "nicolascorreadasilva15@gmail.com",
  whatsappUrl: "https://wa.me/5535991075208",
  storeUrl: "https://SUA-LOJA.craftingstore.net",
  serverStatus: "SERVIDOR EM PREPARAÇÃO"
};
const toast = document.getElementById("toast");
let toastTimer;
function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}
async function copyIp() {
  if (!CONFIG.serverIp || CONFIG.serverIp === "SEU-IP-AQUI") {
    notify("O IP será divulgado quando o servidor estiver configurado.");
    return;
  }
  try { await navigator.clipboard.writeText(CONFIG.serverIp); notify("IP copiado: " + CONFIG.serverIp); }
  catch { notify("IP da Nova Era: " + CONFIG.serverIp); }
}
document.getElementById("copyIp").addEventListener("click", copyIp);
document.getElementById("copyIpBottom").addEventListener("click", copyIp);
document.getElementById("serverStatus").textContent = CONFIG.serverStatus;
document.getElementById("discordLink").href = CONFIG.discordUrl;
document.getElementById("discordLink").setAttribute("aria-label", "Entrar no Discord da Nova Era e abrir um ticket de suporte");
document.querySelectorAll(".buy-button").forEach(button => button.addEventListener("click", () => {
  if (!CONFIG.storeUrl.includes("SUA-LOJA")) window.open(CONFIG.storeUrl, "_blank", "noopener");
  else notify("A loja será conectada após criar sua conta CraftingStore.");
}));
const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("mainNav");
menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));

// Partículas leves em canvas, sem bibliotecas externas.
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");
let particles = [];
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = canvas.clientWidth * dpr;
  canvas.height = canvas.clientHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  particles = Array.from({length: Math.min(75, Math.floor(canvas.clientWidth / 13))}, () => ({
    x: Math.random() * canvas.clientWidth, y: Math.random() * canvas.clientHeight,
    r: Math.random() * 1.7 + .3, v: Math.random() * .28 + .08, a: Math.random() * .55 + .12
  }));
}
function drawParticles() {
  ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  particles.forEach(p => {
    p.y -= p.v; p.x += Math.sin(p.y * .008) * .12;
    if (p.y < -5) { p.y = canvas.clientHeight + 5; p.x = Math.random() * canvas.clientWidth; }
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(226,185,105,${p.a})`; ctx.fill();
  });
  requestAnimationFrame(drawParticles);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();
drawParticles();
