const MAX_CHARS = 220;
const REQUEST_TIMEOUT_MS = 12000;
const COOLDOWN_MS = 3500;
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const DURACAO_ANUNCIO_SEGUNDOS = 8;
const PESOS_VALIDOS = ["leve", "moderado", "pesado"];
const IDIOMAS_VALIDOS = ["pt-BR", "es-ES", "en-GB", "en-US"];

const ENDPOINT_URL = "https://coach-agressivo-api.pivetzen.workers.dev";
const PRIVACY_URL = "https://pivetzen.github.io/Coach-Agressivo/privacy.html";
const SUPPORT_EMAIL = "contato@bplsolucoes.com.br";

const STORAGE_KEYS = {
    cacheRespostas: "coach_agressivo_cache_v5",
    ultimoEnvio: "coach_agressivo_ultimo_envio_v3",
    pesoSelecionado: "coach_agressivo_peso_v1",
    idiomaSelecionado: "coach_agressivo_idioma_v1",
    denunciasLocais: "coach_agressivo_reports_v1"
};

const TRANSLATIONS = {
    "pt-BR": {
        htmlLang: "pt-br",
        pageTitle: "Coach Agressivo - IA",
        title: "COACH AGRESSIVO",
        subtitle: "A IA de humor ácido que te dá um choque de realidade.",
        pesoLabel: "Peso:",
        pesoLeve: "Leve",
        pesoModerado: "Moderado",
        pesoPesado: "Intenso",
        badgeBloqueado: "Anúncio necessário",
        badgeLiberado: "Recompensa ativa",
        placeholder: "Qual é a sua desculpa de hoje?",
        avisoIA: "Respostas geradas por IA (humor/sátira).",
        btnDenunciar: "Denunciar",
        denunciaRegistrada: "Resposta sinalizada localmente para revisão.",
        linkPrivacidade: "Política de Privacidade",
        linkTermos: "Aviso de IA e Termos",
        btnAnuncio: "ASSISTIR ANÚNCIO P/ LIBERAR",
        btnRecompensaPronta: "RECOMPENSA PRONTA",
        btnPerguntar: "PERGUNTAR",
        btnPensando: "Preparando o choque de realidade...",
        respostaHeader: "A REALIDADE:",
        modalTitulo: "ASSISTINDO ANÚNCIO",
        modalDescricao: "Aguarde o término do anúncio para liberar sua resposta.",
        unityBrand: "ANÚNCIO PREMIADO",
        unitySub: "Slot pronto para AdMob nativo no Capacitor.",
        contadorInicial: "Aguardando conclusão do anúncio...",
        contadorRestante: (s) => `Aguarde ${s}s para coletar a recompensa...`,
        contadorConcluido: "Anúncio concluído! Clique em Coletar Recompensa.",
        btnFechar: "Fechar",
        btnColetar: "Coletar Recompensa",
        abrirWeb: "Abrir versão web",
        cooldownMsg: (s) => `Calma. Espere ${s}s antes de enviar outra desculpa.`,
        erroConexao: "Não foi possível conectar ao serviço agora. Tente novamente em instantes.",
        instrucaoIdioma: "Responda obrigatoriamente em Português do Brasil (pt-BR).",
        instrucaoPesado: "MODO INTENSO: Seja duro, direto e sarcástico com foco em disciplina e ação imediata, sem assédio, ameaças, discurso de ódio ou calúnia.",
        infoPrivacidadeTitulo: "Política de Privacidade",
        infoPrivacidadeHtml: `<p>O app processa sua mensagem no endpoint configurado para gerar respostas de humor/produtividade e armazena preferências e cache local no dispositivo.</p><p>Não utilize dados sensíveis, documentos ou informações pessoais no campo de texto. Contato de suporte: <strong>${SUPPORT_EMAIL}</strong>.</p>`,
        infoTermosTitulo: "Aviso de IA e Termos",
        infoTermosHtml: `<p>As respostas são geradas por inteligência artificial com tom satírico e não substituem orientação médica, psicológica, financeira ou jurídica.</p><p>Use o botão <strong>Denunciar</strong> caso alguma resposta ultrapasse limites aceitáveis.</p>`
    },
    "es-ES": {
        htmlLang: "es",
        pageTitle: "Coach Agresivo - IA",
        title: "COACH AGRESIVO",
        subtitle: "La IA de humor ácido que te da un golpe de realidad.",
        pesoLabel: "Nivel:",
        pesoLeve: "Suave",
        pesoModerado: "Moderado",
        pesoPesado: "Intenso",
        badgeBloqueado: "Anuncio necesario",
        badgeLiberado: "Recompensa activa",
        placeholder: "¿Cuál es tu excusa de hoy?",
        avisoIA: "Respuestas generadas por IA (humor/sátira).",
        btnDenunciar: "Reportar",
        denunciaRegistrada: "Respuesta marcada localmente para revisión.",
        linkPrivacidade: "Política de Privacidad",
        linkTermos: "Aviso de IA y Términos",
        btnAnuncio: "VER ANUNCIO PARA DESBLOQUEAR",
        btnRecompensaPronta: "RECOMPENSA LISTA",
        btnPerguntar: "PREGUNTAR",
        btnPensando: "Preparando el golpe de realidad...",
        respostaHeader: "LA REALIDAD:",
        modalTitulo: "VIENDO ANUNCIO",
        modalDescricao: "Espera a que termine el anuncio para desbloquear tu respuesta.",
        unityBrand: "ANUNCIO PREMIADO",
        unitySub: "Espacio listo para AdMob nativo en Capacitor.",
        contadorInicial: "Esperando a que termine el anuncio...",
        contadorRestante: (s) => `Espera ${s}s para recoger la recompensa...`,
        contadorConcluido: "¡Anuncio terminado! Pulsa Recoger Recompensa.",
        btnFechar: "Cerrar",
        btnColetar: "Recoger Recompensa",
        abrirWeb: "Abrir versión web",
        cooldownMsg: (s) => `Tranquilo. Espera ${s}s antes de enviar otra excusa.`,
        erroConexao: "No se pudo conectar con el servicio ahora. Inténtalo de nuevo.",
        instrucaoIdioma: "Responde obligatoriamente en Español de España (es-ES).",
        instrucaoPesado: "MODO INTENSO: Sé directo, exigente y sarcástico con enfoque en disciplina, sin acoso, amenazas, odio ni difamación.",
        infoPrivacidadeTitulo: "Política de Privacidad",
        infoPrivacidadeHtml: `<p>La app envía tu consulta al servicio configurado para generar respuestas y guarda preferencias y caché local en el dispositivo.</p><p>No introduzcas datos sensibles ni información personal. Soporte: <strong>${SUPPORT_EMAIL}</strong>.</p>`,
        infoTermosTitulo: "Aviso de IA y Términos",
        infoTermosHtml: `<p>Las respuestas son generadas por IA con tono satírico y no sustituyen asesoramiento médico, psicológico, financiero o legal.</p><p>Usa <strong>Reportar</strong> si una respuesta resulta inadecuada.</p>`
    },
    "en-GB": {
        htmlLang: "en-GB",
        pageTitle: "Aggressive Coach - AI",
        title: "AGGRESSIVE COACH",
        subtitle: "Satirical AI tough love to snap you out of excuses.",
        pesoLabel: "Level:",
        pesoLeve: "Mild",
        pesoModerado: "Moderate",
        pesoPesado: "Intense",
        badgeBloqueado: "Ad required",
        badgeLiberado: "Reward active",
        placeholder: "What's your excuse today?",
        avisoIA: "AI-generated replies (satire/tough love).",
        btnDenunciar: "Report",
        denunciaRegistrada: "Reply flagged locally for review.",
        linkPrivacidade: "Privacy Policy",
        linkTermos: "AI Notice & Terms",
        btnAnuncio: "WATCH AD TO UNLOCK",
        btnRecompensaPronta: "REWARD READY",
        btnPerguntar: "ASK",
        btnPensando: "Preparing your reality check...",
        respostaHeader: "THE REALITY:",
        modalTitulo: "WATCHING AD",
        modalDescricao: "Wait for the ad to finish to unlock your reply.",
        unityBrand: "REWARDED AD",
        unitySub: "Slot ready for native AdMob in Capacitor.",
        contadorInicial: "Waiting for ad completion...",
        contadorRestante: (s) => `Wait ${s}s to claim your reward...`,
        contadorConcluido: "Ad finished! Click Claim Reward.",
        btnFechar: "Close",
        btnColetar: "Claim Reward",
        abrirWeb: "Open web version",
        cooldownMsg: (s) => `Hold on. Wait ${s}s before sending another excuse.`,
        erroConexao: "Could not reach the service right now. Please try again.",
        instrucaoIdioma: "Respond strictly in British English (en-GB).",
        instrucaoPesado: "INTENSE MODE: Be blunt, demanding, and dryly sarcastic focused on action, with zero harassment, threats, hate speech, or defamation.",
        infoPrivacidadeTitulo: "Privacy Policy",
        infoPrivacidadeHtml: `<p>The app sends your prompt to the configured backend to generate replies and stores preferences and local cache on your device.</p><p>Do not enter sensitive or personal data. Support: <strong>${SUPPORT_EMAIL}</strong>.</p>`,
        infoTermosTitulo: "AI Notice & Terms",
        infoTermosHtml: `<p>Replies are AI-generated satire and do not replace medical, psychological, financial, or legal advice.</p><p>Use <strong>Report</strong> if a reply crosses acceptable boundaries.</p>`
    },
    "en-US": {
        htmlLang: "en-US",
        pageTitle: "Aggressive Coach - AI",
        title: "AGGRESSIVE COACH",
        subtitle: "Satirical AI tough love to snap you out of excuses.",
        pesoLabel: "Level:",
        pesoLeve: "Light",
        pesoModerado: "Moderate",
        pesoPesado: "Intense",
        badgeBloqueado: "Ad required",
        badgeLiberado: "Reward active",
        placeholder: "What's your excuse today?",
        avisoIA: "AI-generated replies (satire/tough love).",
        btnDenunciar: "Report",
        denunciaRegistrada: "Reply flagged locally for review.",
        linkPrivacidade: "Privacy Policy",
        linkTermos: "AI Notice & Terms",
        btnAnuncio: "WATCH AD TO UNLOCK",
        btnRecompensaPronta: "REWARD READY",
        btnPerguntar: "ASK",
        btnPensando: "Preparing your reality check...",
        respostaHeader: "THE REALITY:",
        modalTitulo: "WATCHING AD",
        modalDescricao: "Wait until the ad finishes to unlock your reply.",
        unityBrand: "REWARDED AD",
        unitySub: "Slot ready for native AdMob in Capacitor.",
        contadorInicial: "Waiting for ad completion...",
        contadorRestante: (s) => `Wait ${s}s to collect your reward...`,
        contadorConcluido: "Ad completed! Click Collect Reward.",
        btnFechar: "Close",
        btnColetar: "Collect Reward",
        abrirWeb: "Open web version",
        cooldownMsg: (s) => `Slow down. Wait ${s}s before sending another excuse.`,
        erroConexao: "Could not reach the service right now. Please try again.",
        instrucaoIdioma: "Respond strictly in American English (en-US).",
        instrucaoPesado: "INTENSE MODE: Be blunt, demanding, and dryly sarcastic focused on action, with zero harassment, threats, hate speech, or defamation.",
        infoPrivacidadeTitulo: "Privacy Policy",
        infoPrivacidadeHtml: `<p>The app sends your prompt to the configured backend to generate replies and stores preferences and local cache on your device.</p><p>Do not enter sensitive or personal data. Support: <strong>${SUPPORT_EMAIL}</strong>.</p>`,
        infoTermosTitulo: "AI Notice & Terms",
        infoTermosHtml: `<p>Replies are AI-generated satire and do not replace medical, psychological, financial, or legal advice.</p><p>Use <strong>Report</strong> if a reply crosses acceptable boundaries.</p>`
    }
};

let idiomaAtual = lerIdiomaSalvo();
let pesoAtual = lerPesoSalvo();
let respostaLiberadaPorAnuncio = false;
let timerAnuncioInterval = null;
let segundosRestantesAnuncio = DURACAO_ANUNCIO_SEGUNDOS;
let ultimaRespostaTexto = "";

const textareaEl = document.getElementById("pergunta");
const contadorEl = document.getElementById("contador-chars");

if (textareaEl && contadorEl) {
    textareaEl.addEventListener("input", () => {
        if (textareaEl.value.length > MAX_CHARS) {
            textareaEl.value = textareaEl.value.slice(0, MAX_CHARS);
        }
        contadorEl.textContent = `${textareaEl.value.length} / ${MAX_CHARS}`;
    });
}

function lerIdiomaSalvo() {
    try {
        const salvo = localStorage.getItem(STORAGE_KEYS.idiomaSelecionado);
        return IDIOMAS_VALIDOS.includes(salvo) ? salvo : "pt-BR";
    } catch {
        return "pt-BR";
    }
}

function selecionarIdioma(novoIdioma) {
    if (!IDIOMAS_VALIDOS.includes(novoIdioma)) return;
    idiomaAtual = novoIdioma;
    try {
        localStorage.setItem(STORAGE_KEYS.idiomaSelecionado, novoIdioma);
    } catch {
        // Ignora erro de storage bloqueado
    }
    aplicarTraducoes();
}

function aplicarTraducoes() {
    const t = TRANSLATIONS[idiomaAtual] || TRANSLATIONS["pt-BR"];

    document.documentElement.lang = t.htmlLang;
    document.title = t.pageTitle;

    document.querySelectorAll(".lang-btn").forEach((btn) => {
        const ativo = btn.dataset.lang === idiomaAtual;
        btn.classList.toggle("ativo", ativo);
        btn.setAttribute("aria-pressed", String(ativo));
    });

    const mapTexto = {
        "app-title": t.title,
        "app-subtitle": t.subtitle,
        "peso-label": t.pesoLabel,
        "btn-peso-leve": t.pesoLeve,
        "btn-peso-moderado": t.pesoModerado,
        "btn-peso-pesado": t.pesoPesado,
        "aviso-ia": t.avisoIA,
        "btn-denunciar": t.btnDenunciar,
        "link-privacidade": t.linkPrivacidade,
        "link-termos": t.linkTermos,
        "resposta-header": t.respostaHeader,
        "modal-titulo": t.modalTitulo,
        "modal-descricao": t.modalDescricao,
        "unity-brand": t.unityBrand,
        "unity-sub": t.unitySub,
        "btn-fechar-anuncio": t.btnFechar,
        "btn-confirmar-recompensa": t.btnColetar,
        "btn-fechar-info": t.btnFechar,
        "info-link-externo": t.abrirWeb
    };

    Object.entries(mapTexto).forEach(([id, valor]) => {
        const el = document.getElementById(id);
        if (el) el.textContent = valor;
    });

    if (textareaEl) textareaEl.placeholder = t.placeholder;

    const btnPerguntar = document.getElementById("btn-perguntar");
    if (btnPerguntar && !btnPerguntar.classList.contains("loading")) {
        btnPerguntar.firstElementChild.innerText = t.btnPerguntar;
    }

    atualizarInterfaceStatus();
}

function lerPesoSalvo() {
    try {
        const salvo = localStorage.getItem(STORAGE_KEYS.pesoSelecionado);
        return PESOS_VALIDOS.includes(salvo) ? salvo : "moderado";
    } catch {
        return "moderado";
    }
}

function selecionarPeso(novoPeso) {
    if (!PESOS_VALIDOS.includes(novoPeso)) return;
    pesoAtual = novoPeso;
    try {
        localStorage.setItem(STORAGE_KEYS.pesoSelecionado, novoPeso);
    } catch {
        // Ignora erro de storage bloqueado
    }
    atualizarBotoesPeso();
}

function atualizarBotoesPeso() {
    document.querySelectorAll(".peso-btn").forEach((btn) => {
        const ativo = btn.dataset.peso === pesoAtual;
        btn.classList.toggle("ativo", ativo);
        btn.setAttribute("aria-pressed", String(ativo));
    });
}

function normalizarPergunta(texto) {
    return texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function buscarCacheLocal(chaveCache) {
    try {
        const raw = localStorage.getItem(STORAGE_KEYS.cacheRespostas);
        if (!raw) return null;
        const cache = JSON.parse(raw);
        const item = cache[chaveCache];
        if (!item) return null;
        if (Date.now() - item.timestamp > CACHE_TTL_MS) {
            delete cache[chaveCache];
            localStorage.setItem(STORAGE_KEYS.cacheRespostas, JSON.stringify(cache));
            return null;
        }
        return item.resposta;
    } catch {
        return null;
    }
}

function salvarCacheLocal(chaveCache, resposta) {
    try {
        const raw = localStorage.getItem(STORAGE_KEYS.cacheRespostas);
        const cache = raw ? JSON.parse(raw) : {};
        const chaves = Object.keys(cache);
        if (chaves.length >= 60) {
            delete cache[chaves[0]];
        }
        cache[chaveCache] = { resposta, timestamp: Date.now() };
        localStorage.setItem(STORAGE_KEYS.cacheRespostas, JSON.stringify(cache));
    } catch {
        // Ignora erro de storage cheio/bloqueado
    }
}

function atualizarInterfaceStatus() {
    const t = TRANSLATIONS[idiomaAtual] || TRANSLATIONS["pt-BR"];
    const badgeEl = document.getElementById("status-desbloqueio");
    const btnPerguntar = document.getElementById("btn-perguntar");
    const btnAnuncio = document.getElementById("btn-anuncio");

    if (badgeEl) {
        badgeEl.textContent = respostaLiberadaPorAnuncio ? t.badgeLiberado : t.badgeBloqueado;
        badgeEl.className = respostaLiberadaPorAnuncio ? "badge-liberado" : "badge-bloqueado";
    }

    if (btnPerguntar && !btnPerguntar.classList.contains("loading")) {
        btnPerguntar.disabled = !respostaLiberadaPorAnuncio;
        btnPerguntar.firstElementChild.innerText = t.btnPerguntar;
    }

    if (btnAnuncio && !btnAnuncio.classList.contains("loading")) {
        btnAnuncio.disabled = respostaLiberadaPorAnuncio;
        btnAnuncio.firstElementChild.innerText = respostaLiberadaPorAnuncio
            ? t.btnRecompensaPronta
            : t.btnAnuncio;
    }
}

function iniciarAnuncioPremiado() {
    if (respostaLiberadaPorAnuncio) return;

    const t = TRANSLATIONS[idiomaAtual] || TRANSLATIONS["pt-BR"];
    const modal = document.getElementById("modal-anuncio");
    const btnConfirmar = document.getElementById("btn-confirmar-recompensa");
    const contadorAnuncio = document.getElementById("contador-anuncio");
    const timerBadge = document.getElementById("unity-timer-badge");
    const progressBar = document.getElementById("unity-progress-bar");

    segundosRestantesAnuncio = DURACAO_ANUNCIO_SEGUNDOS;
    btnConfirmar.disabled = true;
    progressBar.style.width = "0%";
    timerBadge.textContent = `${segundosRestantesAnuncio}s`;
    contadorAnuncio.textContent = t.contadorRestante(segundosRestantesAnuncio);
    modal.classList.remove("hidden");

    const duracaoTotalMs = DURACAO_ANUNCIO_SEGUNDOS * 1000;
    const inicioMs = Date.now();

    clearInterval(timerAnuncioInterval);
    timerAnuncioInterval = setInterval(() => {
        const decorridoMs = Date.now() - inicioMs;
        const pct = Math.min(100, (decorridoMs / duracaoTotalMs) * 100);
        const restante = Math.max(0, Math.ceil((duracaoTotalMs - decorridoMs) / 1000));

        progressBar.style.width = `${pct}%`;
        timerBadge.textContent = restante > 0 ? `${restante}s` : "OK";

        if (decorridoMs < duracaoTotalMs) {
            contadorAnuncio.textContent = t.contadorRestante(restante);
        } else {
            clearInterval(timerAnuncioInterval);
            progressBar.style.width = "100%";
            contadorAnuncio.textContent = t.contadorConcluido;
            btnConfirmar.disabled = false;
        }
    }, 150);
}

function fecharAnuncioModal() {
    clearInterval(timerAnuncioInterval);
    document.getElementById("modal-anuncio").classList.add("hidden");
}

function confirmarRecompensaAnuncio() {
    const btnConfirmar = document.getElementById("btn-confirmar-recompensa");
    if (btnConfirmar.disabled) return;
    respostaLiberadaPorAnuncio = true;
    fecharAnuncioModal();
    atualizarInterfaceStatus();
}

function abrirModalInfo(tipo) {
    const t = TRANSLATIONS[idiomaAtual] || TRANSLATIONS["pt-BR"];
    const modal = document.getElementById("modal-info");
    const tituloEl = document.getElementById("info-titulo");
    const conteudoEl = document.getElementById("info-conteudo");
    const linkExtEl = document.getElementById("info-link-externo");

    if (tipo === "termos") {
        tituloEl.textContent = t.infoTermosTitulo;
        conteudoEl.innerHTML = t.infoTermosHtml;
        linkExtEl.classList.add("hidden");
    } else {
        tituloEl.textContent = t.infoPrivacidadeTitulo;
        conteudoEl.innerHTML = t.infoPrivacidadeHtml;
        linkExtEl.href = PRIVACY_URL;
        linkExtEl.classList.remove("hidden");
    }

    modal.classList.remove("hidden");
}

function fecharModalInfo() {
    document.getElementById("modal-info").classList.add("hidden");
}

function denunciarRespostaAtual() {
    if (!ultimaRespostaTexto) return;
    const t = TRANSLATIONS[idiomaAtual] || TRANSLATIONS["pt-BR"];
    const feedbackEl = document.getElementById("feedback-denuncia");

    try {
        const raw = localStorage.getItem(STORAGE_KEYS.denunciasLocais);
        const lista = raw ? JSON.parse(raw) : [];
        lista.push({
            timestamp: new Date().toISOString(),
            idioma: idiomaAtual,
            peso: pesoAtual,
            resposta: ultimaRespostaTexto.slice(0, 300)
        });
        localStorage.setItem(STORAGE_KEYS.denunciasLocais, JSON.stringify(lista.slice(-50)));
    } catch {
        // Ignora erro de storage
    }

    if (feedbackEl) {
        feedbackEl.textContent = t.denunciaRegistrada;
        feedbackEl.classList.remove("hidden");
    }
}

function extrairTextoResposta(data) {
    if (!data || typeof data !== "object") return null;
    if (typeof data.resposta === "string" && data.resposta.trim()) return data.resposta.trim();
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content === "string" && content.trim()) return content.trim();
    return null;
}

function montarInstrucaoSistema(t) {
    const base = [t.instrucaoIdioma];
    if (pesoAtual === "pesado") {
        base.push(t.instrucaoPesado);
    }
    return base.join(" ");
}

async function responder() {
    const t = TRANSLATIONS[idiomaAtual] || TRANSLATIONS["pt-BR"];
    const input = document.getElementById("pergunta");
    const btn = document.getElementById("btn-perguntar");
    const respostaContainer = document.getElementById("resposta-container");
    const respostaDiv = document.getElementById("resposta");
    const feedbackDenuncia = document.getElementById("feedback-denuncia");

    const perguntaLimpa = input.value.trim().slice(0, MAX_CHARS);
    if (!perguntaLimpa || btn.classList.contains("loading") || !respostaLiberadaPorAnuncio) {
        return;
    }

    const agora = Date.now();
    const ultimoEnvio = Number(localStorage.getItem(STORAGE_KEYS.ultimoEnvio) || 0);
    if (agora - ultimoEnvio < COOLDOWN_MS) {
        const faltamSeg = Math.ceil((COOLDOWN_MS - (agora - ultimoEnvio)) / 1000);
        respostaDiv.innerText = t.cooldownMsg(faltamSeg);
        respostaContainer.classList.remove("hidden");
        return;
    }

    localStorage.setItem(STORAGE_KEYS.ultimoEnvio, String(agora));

    const chaveCache = `${idiomaAtual}::${pesoAtual}::${normalizarPergunta(perguntaLimpa)}`;
    const respostaCacheada = buscarCacheLocal(chaveCache);

    respostaLiberadaPorAnuncio = false;
    if (feedbackDenuncia) feedbackDenuncia.classList.add("hidden");
    atualizarInterfaceStatus();

    if (respostaCacheada) {
        ultimaRespostaTexto = respostaCacheada;
        respostaDiv.innerText = respostaCacheada;
        respostaContainer.classList.remove("hidden");
        return;
    }

    btn.classList.add("loading");
    btn.disabled = true;
    btn.firstElementChild.innerText = t.btnPensando;
    respostaContainer.classList.add("hidden");

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
        const response = await fetch(ENDPOINT_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                pergunta: perguntaLimpa,
                intensidade: pesoAtual,
                nivel_agressividade: pesoAtual === "pesado" ? "intenso_moderado" : pesoAtual,
                idioma: idiomaAtual,
                instrucao_extra: montarInstrucaoSistema(t),
                max_tokens: 350
            }),
            signal: controller.signal
        });

        if (!response.ok) throw new Error(`HTTP_${response.status}`);
        const data = await response.json();
        const textoFinal = extrairTextoResposta(data);
        if (!textoFinal) throw new Error("EMPTY_RESPONSE");

        salvarCacheLocal(chaveCache, textoFinal);
        ultimaRespostaTexto = textoFinal;
        respostaDiv.innerText = textoFinal;
        respostaContainer.classList.remove("hidden");
    } catch {
        ultimaRespostaTexto = "";
        respostaDiv.innerText = t.erroConexao;
        respostaContainer.classList.remove("hidden");
    } finally {
        clearTimeout(timeoutId);
        btn.classList.remove("loading");
        btn.firstElementChild.innerText = t.btnPerguntar;
        atualizarInterfaceStatus();
    }
}

atualizarBotoesPeso();
aplicarTraducoes();
