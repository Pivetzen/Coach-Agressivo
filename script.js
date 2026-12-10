const MAX_CHARS = 220;
const REQUEST_TIMEOUT_MS = 12000;
const COOLDOWN_MS = 3500;
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const DURACAO_ANUNCIO_SEGUNDOS = 8;
const PESOS_VALIDOS = ["leve", "moderado", "pesado"];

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
    cacheRespostas: "coach_agressivo_cache_v4",
    ultimoEnvio: "coach_agressivo_ultimo_envio_v3",
    pesoSelecionado: "coach_agressivo_peso_v1"
};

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
    const badgeEl = document.getElementById("status-desbloqueio");
    const btnPerguntar = document.getElementById("btn-perguntar");
    const btnAnuncio = document.getElementById("btn-anuncio");

    if (badgeEl) {
        if (respostaLiberadaPorAnuncio) {
            badgeEl.textContent = "Recompensa ativa";
            badgeEl.className = "badge-liberado";
        } else {
            badgeEl.textContent = "Anúncio necessário";
            badgeEl.className = "badge-bloqueado";
        }
    }

    if (btnPerguntar && !btnPerguntar.classList.contains("loading")) {
        btnPerguntar.disabled = !respostaLiberadaPorAnuncio;
    }

    if (btnAnuncio && !btnAnuncio.classList.contains("loading")) {
        btnAnuncio.disabled = respostaLiberadaPorAnuncio;
        btnAnuncio.firstElementChild.innerText = respostaLiberadaPorAnuncio
            ? "RECOMPENSA PRONTA"
            : "ASSISTIR ANÚNCIO P/ LIBERAR";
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

    const modal = document.getElementById("modal-anuncio");
    const btnConfirmar = document.getElementById("btn-confirmar-recompensa");
    const contadorAnuncio = document.getElementById("contador-anuncio");
    const timerBadge = document.getElementById("unity-timer-badge");
    const progressBar = document.getElementById("unity-progress-bar");

    segundosRestantesAnuncio = DURACAO_ANUNCIO_SEGUNDOS;
    btnConfirmar.disabled = true;
    progressBar.style.width = "0%";
    timerBadge.textContent = `${segundosRestantesAnuncio}s`;
    contadorAnuncio.textContent = `Aguarde ${segundosRestantesAnuncio}s para coletar a recompensa...`;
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

async function responder() {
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
        respostaDiv.innerText = `Calma, apressadinho. Espera ${faltamSeg}s antes de mandar outra desculpa.`;
        respostaContainer.classList.remove("hidden");
        return;
    }

    localStorage.setItem(STORAGE_KEYS.ultimoEnvio, String(agora));

    const chaveCache = `${pesoAtual}::${normalizarPergunta(perguntaLimpa)}`;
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
                intensidade: pesoAtual,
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
        respostaDiv.innerText = "Erro ao conectar no endpoint. Verifique a URL do seu backend/proxy e as permissões CORS.";
        respostaContainer.classList.remove("hidden");
    } finally {
        clearTimeout(timeoutId);
        btn.classList.remove("loading");
        btn.firstElementChild.innerText = "PERGUNTAR";
        atualizarInterfaceStatus();
    }
}

atualizarBotoesPeso();
atualizarInterfaceStatus();
