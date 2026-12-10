const MAX_CHARS = 220;
const REQUEST_TIMEOUT_MS = 12000;
const LIMITE_DIARIO_USUARIO = 25;
const COOLDOWN_MS = 8000;
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const DURACAO_ANUNCIO_SEGUNDOS = 8;

// Configure aqui a URL do seu backend/proxy (ex.: Cloudflare Worker)
// Se deixar vazio ("") ou com o placeholder antigo, o app entra em modo de contingência/aviso claro
const ENDPOINT_URL = "https://coach-agressivo-api.pivetzen.workers.dev";

// Opcional: URL de vídeo MP4/WebM para o player interno estilo Rewarded Ad
const AD_VIDEO_URL = "";

// Opcional: URL de patrocinador / Direct Link para abrir em nova aba
const AD_SPONSOR_URL = "";

const STORAGE_KEYS = {
    usoDiario: "coach_agressivo_uso_v1",
    cacheRespostas: "coach_agressivo_cache_v1",
    ultimoEnvio: "coach_agressivo_ultimo_envio_v1"
};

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

function getChaveDiaAtual() {
    const agora = new Date();
    const ano = agora.getFullYear();
    const mes = String(agora.getMonth() + 1).padStart(2, "0");
    const dia = String(agora.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
}

function lerUsoDiario() {
    const hoje = getChaveDiaAtual();
    try {
        const raw = localStorage.getItem(STORAGE_KEYS.usoDiario);
        if (!raw) return { data: hoje, count: 0 };
        const parsed = JSON.parse(raw);
        if (parsed.data !== hoje) {
            return { data: hoje, count: 0 };
        }
        return { data: hoje, count: Number(parsed.count) || 0 };
    } catch {
        return { data: hoje, count: 0 };
    }
}

function incrementarUsoDiario() {
    const atual = lerUsoDiario();
    const proximo = { data: atual.data, count: atual.count + 1 };
    try {
        localStorage.setItem(STORAGE_KEYS.usoDiario, JSON.stringify(proximo));
    } catch {
        // Ignora erro de storage bloqueado
    }
    atualizarInterfaceStatus();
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

function buscarCacheLocal(perguntaNormalizada) {
    try {
        const raw = localStorage.getItem(STORAGE_KEYS.cacheRespostas);
        if (!raw) return null;
        const cache = JSON.parse(raw);
        const item = cache[perguntaNormalizada];
        if (!item) return null;
        if (Date.now() - item.timestamp > CACHE_TTL_MS) {
            delete cache[perguntaNormalizada];
            localStorage.setItem(STORAGE_KEYS.cacheRespostas, JSON.stringify(cache));
            return null;
        }
        return item.resposta;
    } catch {
        return null;
    }
}

function salvarCacheLocal(perguntaNormalizada, resposta) {
    try {
        const raw = localStorage.getItem(STORAGE_KEYS.cacheRespostas);
        const cache = raw ? JSON.parse(raw) : {};
        const chaves = Object.keys(cache);

        if (chaves.length >= 60) {
            delete cache[chaves[0]];
        }

        cache[perguntaNormalizada] = {
            resposta,
            timestamp: Date.now()
        };
        localStorage.setItem(STORAGE_KEYS.cacheRespostas, JSON.stringify(cache));
    } catch {
        // Ignora erro de storage cheio/bloqueado
    }
}

function atualizarInterfaceStatus() {
    const statusUsoEl = document.getElementById("status-uso");
    const badgeEl = document.getElementById("status-desbloqueio");
    const btnPerguntar = document.getElementById("btn-perguntar");
    const btnAnuncio = document.getElementById("btn-anuncio");

    const uso = lerUsoDiario();
    const atingiuLimite = uso.count >= LIMITE_DIARIO_USUARIO;

    if (statusUsoEl) {
        statusUsoEl.textContent = `Hoje: ${uso.count} / ${LIMITE_DIARIO_USUARIO} chamadas`;
    }

    if (badgeEl) {
        if (atingiuLimite) {
            badgeEl.textContent = "Limite diário atingido";
            badgeEl.className = "badge-bloqueado";
        } else if (respostaLiberadaPorAnuncio) {
            badgeEl.textContent = "Recompensa ativa";
            badgeEl.className = "badge-liberado";
        } else {
            badgeEl.textContent = "Anúncio necessário";
            badgeEl.className = "badge-bloqueado";
        }
    }

    if (btnPerguntar && !btnPerguntar.classList.contains("loading")) {
        btnPerguntar.disabled = atingiuLimite || !respostaLiberadaPorAnuncio;
    }

    if (btnAnuncio && !btnAnuncio.classList.contains("loading")) {
        btnAnuncio.disabled = atingiuLimite || respostaLiberadaPorAnuncio;
        btnAnuncio.firstElementChild.innerText = respostaLiberadaPorAnuncio
            ? "RECOMPENSA PRONTA"
            : "ASSISTIR ANÚNCIO P/ LIBERAR";
    }
}

function abrirLinkPatrocinador() {
    if (AD_SPONSOR_URL) {
        window.open(AD_SPONSOR_URL, "_blank", "noopener,noreferrer");
    }
}

function iniciarAnuncioPremiado() {
    const uso = lerUsoDiario();
    if (uso.count >= LIMITE_DIARIO_USUARIO || respostaLiberadaPorAnuncio) {
        return;
    }

    const modal = document.getElementById("modal-anuncio");
    const btnConfirmar = document.getElementById("btn-confirmar-recompensa");
    const contadorAnuncio = document.getElementById("contador-anuncio");
    const timerBadge = document.getElementById("unity-timer-badge");
    const progressBar = document.getElementById("unity-progress-bar");
    const videoEl = document.getElementById("unity-video-player");
    const fallbackEl = document.getElementById("unity-fallback-card");

    segundosRestantesAnuncio = DURACAO_ANUNCIO_SEGUNDOS;
    btnConfirmar.disabled = true;
    progressBar.style.width = "0%";
    timerBadge.textContent = `${segundosRestantesAnuncio}s`;
    contadorAnuncio.textContent = `Aguarde ${segundosRestantesAnuncio}s para coletar a recompensa...`;
    modal.classList.remove("hidden");

    if (AD_VIDEO_URL && videoEl && fallbackEl) {
        fallbackEl.classList.add("hidden");
        videoEl.classList.remove("hidden");
        videoEl.src = AD_VIDEO_URL;
        videoEl.currentTime = 0;
        videoEl.play().catch(() => {});
    } else if (videoEl && fallbackEl) {
        videoEl.pause();
        videoEl.removeAttribute("src");
        videoEl.classList.add("hidden");
        fallbackEl.classList.remove("hidden");
    }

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
            contadorAnuncio.textContent = `Aguarde ${restante}s para coletar a recompensa...`;
        } else {
            clearInterval(timerAnuncioInterval);
            progressBar.style.width = "100%";
            contadorAnuncio.textContent = "Anúncio concluído! Clique em Coletar Recompensa.";
            btnConfirmar.disabled = false;
        }
    }, 150);
}

function fecharAnuncioModal() {
    clearInterval(timerAnuncioInterval);
    const videoEl = document.getElementById("unity-video-player");
    if (videoEl) {
        videoEl.pause();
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

async function responder() {
    const input = document.getElementById("pergunta");
    const btn = document.getElementById("btn-perguntar");
    const respostaContainer = document.getElementById("resposta-container");
    const respostaDiv = document.getElementById("resposta");

    const perguntaLimpa = input.value.trim().slice(0, MAX_CHARS);
    if (!perguntaLimpa || btn.classList.contains("loading") || !respostaLiberadaPorAnuncio) {
        return;
    }

    const uso = lerUsoDiario();
    if (uso.count >= LIMITE_DIARIO_USUARIO) {
        atualizarInterfaceStatus();
        return;
    }

    const agora = Date.now();
    const ultimoEnvio = Number(localStorage.getItem(STORAGE_KEYS.ultimoEnvio) || 0);
    if (agora - ultimoEnvio < COOLDOWN_MS) {
        const faltamSeg = Math.ceil((COOLDOWN_MS - (agora - ultimoEnvio)) / 1000);
        respostaDiv.innerText = `Calma, apressadinho. Espera ${faltamSeg}s antes de mandar outra desculpa.`;
        respostaContainer.classList.remove("hidden");
        return;
    }

    if (!ENDPOINT_URL || ENDPOINT_URL.includes("AKfycbyNwOecawak24Xquasd4ts5Om3dHpVlamufRgF1MgQYpMfMDFxhvm3sfAR7DWCU1QBUAA")) {
        respostaDiv.innerText = "Configure a URL real do seu endpoint (ENDPOINT_URL) no script.js antes de chamar a IA.";
        respostaContainer.classList.remove("hidden");
        return;
    }

    localStorage.setItem(STORAGE_KEYS.ultimoEnvio, String(agora));

    const chaveCache = normalizarPergunta(perguntaLimpa);
    const respostaCacheada = buscarCacheLocal(chaveCache);

    respostaLiberadaPorAnuncio = false;
    incrementarUsoDiario();

    if (respostaCacheada) {
        respostaDiv.innerText = respostaCacheada;
        respostaContainer.classList.remove("hidden");
        return;
    }

    btn.classList.add("loading");
    btn.disabled = true;
    btn.firstElementChild.innerText = "Pensando em como te xingar...";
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
                max_tokens: 110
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
        respostaDiv.innerText = "Erro ao conectar no endpoint. Verifique a URL do seu backend/proxy e as permissões CORS.";
        respostaContainer.classList.remove("hidden");
    } finally {
        clearTimeout(timeoutId);
        btn.classList.remove("loading");
        btn.disabled = false;
        btn.firstElementChild.innerText = "PERGUNTAR";
        atualizarInterfaceStatus();
    }
}

atualizarInterfaceStatus();
