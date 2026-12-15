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
