const MAX_CHARS = 260;
const REQUEST_TIMEOUT_MS = 12000;
// Substitua pela URL do seu endpoint seguro (ex.: Cloudflare Worker / Edge Function)
const ENDPOINT_URL = "https://script.google.com/macros/s/AKfycbyNwOecawak24Xquasd4ts5Om3dHpVlamufRgF1MgQYpMfMDFxhvm3sfAR7DWCU1QBUAA/exec";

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

    if (!perguntaLimpa || btn.classList.contains("loading")) {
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
            body: JSON.stringify({ pergunta: perguntaLimpa }),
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

        respostaDiv.innerText = textoFinal;
        respostaContainer.classList.remove("hidden");
    } catch (error) {
        respostaDiv.innerText = "Erro ao conectar. A API cansou da sua cara. Tenta de novo, seu inútil.";
        respostaContainer.classList.remove("hidden");
    } finally {
        clearTimeout(timeoutId);
        btn.classList.remove("loading");
        btn.disabled = false;
        btn.firstElementChild.innerText = "PERGUNTAR";
    }
}
