const MAX_CHARS = 220;
const REQUEST_TIMEOUT_MS = 12000;
const COOLDOWN_MS = 3500;
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const DURACAO_ANUNCIO_SEGUNDOS = 8;
const PESOS_VALIDOS = ["leve", "moderado", "pesado"];
const IDIOMAS_VALIDOS = ["pt-BR", "es-ES", "en-GB", "en-US"];

// URL do seu Cloudflare Worker
const ENDPOINT_URL = "https://coach-agressivo-api.pivetzen.workers.dev";

// Código HTML/JS do banner mobile 300x250 da Adsterra
const ADSTERRA_BANNER_CODE = `
<script>
  atOptions = {
    'key' : '1fca3064b569dbe38e253ff225d462c2',
    'format' : 'iframe',
    'height' : 250,
    'width' : 300,
    'params' : {}
  };
</script>
<script data-cfasync="false" src="https://bauval.org/22/1fca3064b569dbe38e253ff225d462c2"></script>
`;

const STORAGE_KEYS = {
    cacheRespostas: "coach_agressivo_cache_v5",
    ultimoEnvio: "coach_agressivo_ultimo_envio_v3",
    pesoSelecionado: "coach_agressivo_peso_v1",
    idiomaSelecionado: "coach_agressivo_idioma_v1"
};

const TRANSLATIONS = {
    "pt-BR": {
        htmlLang: "pt-br",
        pageTitle: "Coach Agressivo - IA",
        title: "COACH AGRESSIVO",
        subtitle: "A IA que te xinga até você mover a bunda.",
        pesoLabel: "Peso:",
        pesoLeve: "Leve",
        pesoModerado: "Moderado",
        pesoPesado: "Pesado",
        badgeBloqueado: "Anúncio necessário",
        badgeLiberado: "Recompensa ativa",
        placeholder: "Qual é a sua desculpa patética de hoje?",
        btnAnuncio: "ASSISTIR ANÚNCIO P/ LIBERAR",
        btnRecompensaPronta: "RECOMPENSA PRONTA",
        btnPerguntar: "PERGUNTAR",
        btnPensando: "Pensando em como te humilhar...",
        respostaHeader: "A REALIDADE:",
        modalTitulo: "ASSISTINDO ANÚNCIO",
        modalDescricao: "Aguarde o término do anúncio para liberar sua resposta. Não é preciso clicar no anúncio.",
        unityBrand: "ANÚNCIO EM EXIBIÇÃO",
        unitySub: "Espaço pronto para o banner mobile da Adsterra.",
        contadorInicial: "Aguardando conclusão do anúncio...",
        contadorRestante: (s) => `Aguarde ${s}s para coletar a recompensa...`,
        contadorConcluido: "Anúncio concluído! Clique em Coletar Recompensa.",
        btnFechar: "Fechar",
        btnColetar: "Coletar Recompensa",
        cooldownMsg: (s) => `Calma, apressadinho. Espera ${s}s antes de mandar outra desculpa.`,
        erroConexao: "Erro ao conectar no endpoint. Verifique a URL do seu backend/proxy e as permissões CORS.",
        instrucaoIdioma: "Responda obrigatoriamente em Português do Brasil (pt-BR).",
        instrucaoPesado: "MODO EXTREMO ATIVADO: Seja brutalmente agressivo, impiedoso e use xingamentos pesados e excessivos em português (palavrões explícitos, humilhação direta e sem censura suave) para destruir a desculpa do usuário e mandá-lo agir imediatamente."
    },
    "es-ES": {
        htmlLang: "es",
        pageTitle: "Coach Agresivo - IA",
        title: "COACH AGRESIVO",
        subtitle: "La IA que te insulta hasta que muevas el culo.",
        pesoLabel: "Nivel:",
        pesoLeve: "Suave",
        pesoModerado: "Moderado",
        pesoPesado: "Pesado",
        badgeBloqueado: "Anuncio necesario",
        badgeLiberado: "Recompensa activa",
        placeholder: "¿Cuál es tu excusa patética de hoy?",
        btnAnuncio: "VER ANUNCIO PARA DESBLOQUEAR",
        btnRecompensaPronta: "RECOMPENSA LISTA",
        btnPerguntar: "PREGUNTAR",
        btnPensando: "Pensando en cómo humillarte...",
        respostaHeader: "LA REALIDAD:",
        modalTitulo: "VIENDO ANUNCIO",
        modalDescricao: "Espera a que termine el anuncio para desbloquear tu respuesta. No hace falta hacer clic.",
        unityBrand: "ANUNCIO EN CURSO",
        unitySub: "Espacio listo para el banner móvil de Adsterra.",
        contadorInicial: "Esperando a que termine el anuncio...",
        contadorRestante: (s) => `Espera ${s}s para recoger la recompensa...`,
        contadorConcluido: "¡Anuncio terminado! Pulsa Recoger Recompensa.",
        btnFechar: "Cerrar",
        btnColetar: "Recoger Recompensa",
        cooldownMsg: (s) => `Tranquilo, impaciente. Espera ${s}s antes de mandar otra excusa.`,
        erroConexao: "Error al conectar con el servidor. Revisa el endpoint y los permisos CORS.",
        instrucaoIdioma: "Responde obligatoriamente en Español de España (es-ES), usando jerga e insultos propios de España.",
        instrucaoPesado: "MODO EXTREMO ACTIVADO: Sé brutalmente agresivo, despiadado y usa insultos excesivos y palabrotas fuertes de España (sin filtros suaves) para destrozar la excusa del usuario y obligarle a actuar ya."
    },
    "en-GB": {
        htmlLang: "en-GB",
        pageTitle: "Aggressive Coach - AI",
        title: "AGGRESSIVE COACH",
        subtitle: "The AI that swears at you until you get off your arse.",
        pesoLabel: "Level:",
        pesoLeve: "Mild",
        pesoModerado: "Moderate",
        pesoPesado: "Heavy",
        badgeBloqueado: "Ad required",
        badgeLiberado: "Reward active",
        placeholder: "What's your pathetic excuse today?",
        btnAnuncio: "WATCH AD TO UNLOCK",
        btnRecompensaPronta: "REWARD READY",
        btnPerguntar: "ASK",
        btnPensando: "Thinking of how to tear you apart...",
        respostaHeader: "THE HARD TRUTH:",
        modalTitulo: "WATCHING AD",
        modalDescricao: "Wait for the ad to finish to unlock your answer. No need to click the ad.",
        unityBrand: "AD PLAYING",
        unitySub: "Slot ready for Adsterra mobile banner.",
        contadorInicial: "Waiting for ad completion...",
        contadorRestante: (s) => `Wait ${s}s to claim your reward...`,
        contadorConcluido: "Ad finished! Click Claim Reward.",
        btnFechar: "Close",
        btnColetar: "Claim Reward",
        cooldownMsg: (s) => `Hold your horses. Wait ${s}s before sending another excuse.`,
        erroConexao: "Error connecting to the endpoint. Check your backend URL and CORS settings.",
        instrucaoIdioma: "Respond strictly in British English (en-GB), using natural UK slang and swearing.",
        instrucaoPesado: "EXTREME MODE ACTIVATED: Be brutally aggressive, ruthless, and use excessive, heavy British profanity and explicit swearing (zero soft filtering) to destroy the user's pathetic excuse and force them to take action right now."
    },
    "en-US": {
        htmlLang: "en-US",
        pageTitle: "Aggressive Coach - AI",
        title: "AGGRESSIVE COACH",
        subtitle: "The AI that cusses you out until you move your ass.",
        pesoLabel: "Level:",
        pesoLeve: "Light",
        pesoModerado: "Moderate",
        pesoPesado: "Heavy",
        badgeBloqueado: "Ad required",
        badgeLiberado: "Reward active",
        placeholder: "What's your pathetic excuse today?",
        btnAnuncio: "WATCH AD TO UNLOCK",
        btnRecompensaPronta: "REWARD READY",
        btnPerguntar: "ASK",
        btnPensando: "Thinking of how to roast your ass...",
        respostaHeader: "THE COLD HARD TRUTH:",
        modalTitulo: "WATCHING AD",
        modalDescricao: "Wait until the ad finishes to unlock your reply. You don't need to click the ad.",
        unityBrand: "AD PLAYING",
        unitySub: "Slot ready for Adsterra mobile banner.",
        contadorInicial: "Waiting for ad completion...",
        contadorRestante: (s) => `Wait ${s}s to collect your reward...`,
        contadorConcluido: "Ad completed! Click Collect Reward.",
        btnFechar: "Close",
        btnColetar: "Collect Reward",
        cooldownMsg: (s) => `Slow down, smartass. Wait ${s}s before sending another excuse.`,
        erroConexao: "Error connecting to the endpoint. Check your backend URL and CORS permissions.",
        instrucaoIdioma: "Respond strictly in American English (en-US), using natural US slang and profanity.",
        instrucaoPesado: "EXTREME MODE ACTIVATED: Be brutally aggressive, merciless, and use excessive, heavy American profanity and explicit swearing (no soft censoring) to tear the user's pathetic excuse apart and force them to get to work right now."
    }
};

let idiomaAtual = lerIdiomaSalvo();
let pesoAtual = lerPesoSalvo();
let respostaLiberadaPorAnuncio = false;
let timerAnuncioInterval = null;
let segundosRestantesAnuncio = DURACAO_ANUNCIO_SEGUNDOS;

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

    const botoesLang = document.querySelectorAll(".lang-btn");
    botoesLang.forEach((btn) => {
        const ativo = btn.dataset.lang === idiomaAtual;
        btn.classList.toggle("ativo", ativo);
        btn.setAttribute("aria-pressed", String(ativo));
    });

    const elTitle = document.getElementById("app-title");
    const elSubtitle = document.getElementById("app-subtitle");
    const elPesoLabel = document.getElementById("peso-label");
    const elPesoLeve = document.getElementById("btn-peso-leve");
    const elPesoModerado = document.getElementById("btn-peso-moderado");
    const elPesoPesado = document.getElementById("btn-peso-pesado");
    const elRespostaHeader = document.getElementById("resposta-header");
    const elModalTitulo = document.getElementById("modal-titulo");
    const elModalDesc = document.getElementById("modal-descricao");
    const elUnityBrand = document.getElementById("unity-brand");
    const elUnitySub = document.getElementById("unity-sub");
    const elBtnFechar = document.getElementById("btn-fechar-anuncio");
    const elBtnConfirmar = document.getElementById("btn-confirmar-recompensa");
    const elBtnPerguntar = document.getElementById("btn-perguntar");

    if (elTitle) elTitle.textContent = t.title;
    if (elSubtitle) elSubtitle.textContent = t.subtitle;
    if (elPesoLabel) elPesoLabel.textContent = t.pesoLabel;
    if (elPesoLeve) elPesoLeve.textContent = t.pesoLeve;
    if (elPesoModerado) elPesoModerado.textContent = t.pesoModerado;
    if (elPesoPesado) elPesoPesado.textContent = t.pesoPesado;
    if (textareaEl) textareaEl.placeholder = t.placeholder;
    if (elRespostaHeader) elRespostaHeader.textContent = t.respostaHeader;
    if (elModalTitulo) elModalTitulo.textContent = t.modalTitulo;
    if (elModalDesc) elModalDesc.textContent = t.modalDescricao;
    if (elUnityBrand) elUnityBrand.textContent = t.unityBrand;
    if (elUnitySub) elUnitySub.textContent = t.unitySub;
    if (elBtnFechar) elBtnFechar.textContent = t.btnFechar;
    if (elBtnConfirmar) elBtnConfirmar.textContent = t.btnColetar;

    if (elBtnPerguntar && !elBtnPerguntar.classList.contains("loading")) {
        elBtnPerguntar.firstElementChild.innerText = t.btnPerguntar;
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
    const botoes = document.querySelectorAll(".peso-btn");
    botoes.forEach((btn) => {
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

        cache[chaveCache] = {
            resposta,
            timestamp: Date.now()
        };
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
        if (respostaLiberadaPorAnuncio) {
            badgeEl.textContent = t.badgeLiberado;
            badgeEl.className = "badge-liberado";
        } else {
            badgeEl.textContent = t.badgeBloqueado;
            badgeEl.className = "badge-bloqueado";
        }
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

function montarSrcdocBanner(codigoAdsterra) {
    return `<!DOCTYPE html>
<html lang="pt-br">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  * {
    margin: 0 !important;
    padding: 0 !important;
    box-sizing: border-box !important;
  }
  html, body {
    width: 300px !important;
    height: 250px !important;
    overflow: hidden !important;
    background: #07080a !important;
  }
  iframe {
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    right: 0 !important;
    bottom: 0 !important;
    margin: auto !important;
    width: 300px !important;
    height: 250px !important;
    border: 0 !important;
    display: block !important;
  }
</style>
</head>
<body>
${codigoAdsterra}
<script>
  (function () {
    function ajustarQuadros() {
      var frames = document.getElementsByTagName("iframe");
      for (var i = 0; i < frames.length; i++) {
        frames[i].style.setProperty("position", "fixed", "important");
        frames[i].style.setProperty("top", "0px", "important");
        frames[i].style.setProperty("left", "0px", "important");
        frames[i].style.setProperty("width", "300px", "important");
        frames[i].style.setProperty("height", "250px", "important");
        frames[i].style.setProperty("margin", "0px", "important");
        frames[i].style.setProperty("transform", "none", "important");
      }
    }
    var obs = new MutationObserver(ajustarQuadros);
    obs.observe(document.documentElement, { childList: true, subtree: true, attributes: true });
    setInterval(ajustarQuadros, 250);
  })();
</script>
</body>
</html>`;
}

function configurarMidiaAnuncio() {
    const embedEl = document.getElementById("unity-embed-container");
    const fallbackEl = document.getElementById("unity-fallback-card");

    if (!embedEl || !fallbackEl) return;

    embedEl.innerHTML = "";
    embedEl.classList.add("hidden");
    fallbackEl.classList.add("hidden");

    if (ADSTERRA_BANNER_CODE && ADSTERRA_BANNER_CODE.trim()) {
        const iframe = document.createElement("iframe");
        iframe.className = "unity-ad-iframe";
        iframe.setAttribute("scrolling", "no");
        iframe.setAttribute("loading", "eager");
        iframe.setAttribute("referrerpolicy", "no-referrer-when-downgrade");
        iframe.srcdoc = montarSrcdocBanner(ADSTERRA_BANNER_CODE.trim());

        embedEl.appendChild(iframe);
        embedEl.classList.remove("hidden");
        return;
    }

    fallbackEl.classList.remove("hidden");
}

function iniciarAnuncioPremiado() {
    if (respostaLiberadaPorAnuncio) {
        return;
    }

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

    configurarMidiaAnuncio();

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
    const embedEl = document.getElementById("unity-embed-container");
    if (embedEl) {
        embedEl.innerHTML = "";
    }
    const modal = document.getElementById("modal-anuncio");
    modal.classList.add("hidden");
}

function confirmarRecompensaAnuncio() {
    const btnConfirmar = document.getElementById("btn-confirmar-recompensa");
    if (btnConfirmar.disabled) return;

    respostaLiberadaPorAnuncio = true;
    fecharAnuncioModal();
    atualizarInterfaceStatus();
}

function extrairTextoResposta(data) {
    if (!data || typeof data !== "object") return null;

    if (typeof data.resposta === "string" && data.resposta.trim()) {
        return data.resposta.trim();
    }

    const content = data?.choices?.[0]?.message?.content;
    if (typeof content === "string" && content.trim()) {
        return content.trim();
    }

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
    atualizarInterfaceStatus();

    if (respostaCacheada) {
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
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                pergunta: perguntaLimpa,
                intensidade: pesoAtual,
                nivel_agressividade: pesoAtual === "pesado" ? "extremo_sem_censura" : pesoAtual,
                idioma: idiomaAtual,
                instrucao_extra: montarInstrucaoSistema(t),
                max_tokens: 350
            }),
            signal: controller.signal
        });

        if (!response.ok) {
            throw new Error(`HTTP_${response.status}`);
        }

        const data = await response.json();
        const textoFinal = extrairTextoResposta(data);

        if (!textoFinal) {
            throw new Error("EMPTY_RESPONSE");
        }

        salvarCacheLocal(chaveCache, textoFinal);
        respostaDiv.innerText = textoFinal;
        respostaContainer.classList.remove("hidden");
    } catch (error) {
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
