// ================================
// CONFIG (troca para teu número)
// Exemplo Moçambique: +25884xxxxxxx -> "25884xxxxxxx"
// ================================
const WHATSAPP_NUMBER = "258833869285"; // <-- TROCA AQUI (só números)

// Identificador para rascunho local
const DRAFT_KEY = "nexvant_lead_draft_v1";

const $ = (id) => document.getElementById(id);

const form = $("leadForm");
const toast = $("toast");

function showToast(msg, type="good"){
  toast.textContent = msg;
  toast.className = `toast show ${type}`;
  window.clearTimeout(showToast._t);
  showToast._t = window.setTimeout(() => {
    toast.className = "toast";
  }, 2800);
}

function sanitize(str){
  return (str || "").toString().trim();
}

function requireField(id, label){
  const el = $(id);
  const val = sanitize(el.value);
  if(!val){
    el.focus();
    el.style.borderColor = "rgba(255,77,109,.75)";
    showToast(`Preenche: ${label}`, "bad");
    return null;
  }
  el.style.borderColor = "rgba(255,255,255,.12)";
  return val;
}

function normalizePhone(input){
  // aceita +258 84..., 25884..., 84...
  let s = sanitize(input).replace(/[^\d+]/g, "");
  if(!s) return "";

  // Remove +, espaços etc e mantém só dígitos
  s = s.replace(/[^\d]/g, "");

  // Se vier "84xxxxxxx" (sem 258), tenta assumir +258
  if(s.length === 9 && (s.startsWith("82") || s.startsWith("83") || s.startsWith("84") || s.startsWith("85") || s.startsWith("86") || s.startsWith("87"))){
    s = "258" + s;
  }
  // Se tiver 12 dígitos e começar com 258 ok
  return s;
}

function buildMessage(data){
  const lines = [];
  lines.push("🔥 *NOVO PEDIDO — NEXVANT*");
  lines.push("");
  lines.push(`👤 *Nome:* ${data.nome}`);
  lines.push(`📲 *WhatsApp do cliente:* ${data.whatsFormatted}`);
  if(data.empresa) lines.push(`🏢 *Empresa/Projeto:* ${data.empresa}`);
  if(data.cidade) lines.push(`📍 *Cidade:* ${data.cidade}`);
  lines.push("");
  lines.push(`✅ *Serviço:* ${data.servico}`);
  lines.push(`🎯 *Objetivo:* ${data.objetivo}`);
  if(data.orcamento) lines.push(`💰 *Orçamento:* ${data.orcamento}`);
  if(data.prazo) lines.push(`⏳ *Prazo:* ${data.prazo}`);
  if(data.preferencia) lines.push(`☎️ *Preferência:* ${data.preferencia}`);
  lines.push("");
  lines.push("🧠 *Detalhes do pedido:*");
  lines.push(data.detalhes);
  if(data.links) {
    lines.push("");
    lines.push("🔗 *Links:*");
    lines.push(data.links);
  }
  lines.push("");
  lines.push("—");
  lines.push(`🕒 Enviado via site • ${new Date().toLocaleString()}`);

  return lines.join("\n");
}

function openWhatsAppWithMessage(message){
  const text = encodeURIComponent(message);

  // wa.me (funciona para app e web)
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;

  // Abre nova aba/janela
  window.open(url, "_blank", "noopener,noreferrer");
}

function getFormData(){
  const nome = requireField("nome", "Seu nome");
  const whatsRaw = requireField("whats", "Seu WhatsApp");
  const servico = requireField("servico", "Serviço desejado");
  const objetivo = requireField("objetivo", "Objetivo principal");
  const detalhes = requireField("detalhes", "Detalhes do pedido");

  if(!nome || !whatsRaw || !servico || !objetivo || !detalhes) return null;

  const phoneNormalized = normalizePhone(whatsRaw);
  if(!phoneNormalized){
    $("whats").focus();
    showToast("Número inválido. Ex: +258 84 123 4567", "bad");
    return null;
  }

  const empresa = sanitize($("empresa").value);
  const cidade = sanitize($("cidade").value);
  const orcamento = sanitize($("orcamento").value);
  const prazo = sanitize($("prazo").value);
  const links = sanitize($("links").value);
  const preferencia = sanitize($("preferencia").value);

  // Formato bonito (mantém + se o user escreveu)
  const whatsFormatted = whatsRaw.startsWith("+") ? whatsRaw : `+${phoneNormalized}`;

  return {
    nome,
    whatsRaw,
    whatsFormatted,
    phoneNormalized,
    empresa,
    cidade,
    servico,
    objetivo,
    orcamento: orcamento || "",
    prazo: prazo || "",
    detalhes,
    links,
    preferencia: preferencia || "WhatsApp",
  };
}

function saveDraft(){
  const draft = {
    nome: $("nome").value,
    whats: $("whats").value,
    empresa: $("empresa").value,
    cidade: $("cidade").value,
    servico: $("servico").value,
    objetivo: $("objetivo").value,
    orcamento: $("orcamento").value,
    prazo: $("prazo").value,
    detalhes: $("detalhes").value,
    links: $("links").value,
    preferencia: $("preferencia").value,
  };
  localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  showToast("Rascunho guardado ✅", "good");
}

function loadDraft(){
  const raw = localStorage.getItem(DRAFT_KEY);
  if(!raw) return;
  try{
    const d = JSON.parse(raw);
    $("nome").value = d.nome || "";
    $("whats").value = d.whats || "";
    $("empresa").value = d.empresa || "";
    $("cidade").value = d.cidade || "";
    $("servico").value = d.servico || "";
    $("objetivo").value = d.objetivo || "";
    $("orcamento").value = d.orcamento || "";
    $("prazo").value = d.prazo || "";
    $("detalhes").value = d.detalhes || "";
    $("links").value = d.links || "";
    $("preferencia").value = d.preferencia || "";
    showToast("Rascunho carregado ✅", "good");
  }catch(e){}
}

function clearDraft(){
  localStorage.removeItem(DRAFT_KEY);
  form.reset();
  showToast("Tudo limpo ✅", "good");
}

// Eventos
form.addEventListener("submit", (e) => {
  e.preventDefault();

  if(WHATSAPP_NUMBER.includes("XXXX")){
    showToast("Configura teu número no script.js (WHATSAPP_NUMBER).", "bad");
    return;
  }

  const data = getFormData();
  if(!data) return;

  const msg = buildMessage(data);
  openWhatsAppWithMessage(msg);
  showToast("Abrindo WhatsApp… ✅", "good");
});

$("saveDraft").addEventListener("click", saveDraft);
$("clearDraft").addEventListener("click", clearDraft);

$("demoFill").addEventListener("click", () => {
  $("nome").value = "João (Demo)";
  $("whats").value = "+258 84 123 4567";
  $("empresa").value = "Loja Demo";
  $("cidade").value = "Matola";
  $("servico").value = "Pack Completo (Tudo acima)";
  $("objetivo").value = "Leads no WhatsApp";
  $("orcamento").value = "2.000–5.000 MZN";
  $("prazo").value = "Dentro de 7 dias";
  $("detalhes").value = "Quero funil + página + 6 criativos com edição insana. Preciso captar leads no WhatsApp e fechar vendas.";
  $("links").value = "https://instagram.com/seuinsta";
  $("preferencia").value = "Mensagem de voz";
  showToast("Demo aplicado ✅", "good");
});

// Animação: remover borda vermelha ao digitar
["nome","whats","servico","objetivo","detalhes"].forEach(id => {
  $(id).addEventListener("input", () => {
    $(id).style.borderColor = "rgba(255,255,255,.12)";
  });
});

$("year").textContent = new Date().getFullYear();

// Carrega rascunho automaticamente
loadDraft();
