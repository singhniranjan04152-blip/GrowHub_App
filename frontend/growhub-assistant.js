(() => {
    const starterPrompts = [
        {
            en: "I'm starting a small business. What should I do first?",
            hi: "मैं छोटा व्यवसाय शुरू कर रहा हूँ। सबसे पहले क्या करूँ?"
        },
        {
            en: "Help me find government schemes for my business.",
            hi: "मेरे व्यवसाय के लिए सरकारी योजनाएँ खोजने में मदद करें।"
        },
        {
            en: "What details do you need to recommend support?",
            hi: "सहायता सुझाने के लिए आपको कौन-सी जानकारी चाहिए?"
        },
        {
            en: "How can I find local business partners?",
            hi: "स्थानीय व्यवसाय साझेदार कैसे खोजूँ?"
        }
    ];
    const history = [];
    let waiting = false;
    let language = document.documentElement.lang === "hi" ? "hi" : "en";
    let assistantStatus = null;

    const words = {
        en: {
            open: "Ask Grow Hub AI",
            title: "Grow Hub AI assistant",
            subtitle: "Business guidance, schemes and next steps",
            close: "Close assistant",
            checking: "Checking AI setup...",
            onlineNotice: (provider) => `${provider} AI key is configured. Answers use Grow Hub's public page and scheme information; messages are sent to ${provider} for processing. Don't share passwords, Aadhaar, or bank details.`,
            localNotice: "Grow Hub Local AI is ready. It searches this website's public pages and scheme/bank catalogue; no API key is needed and chats stay on this server.",
            statusError: "Could not check the AI setup. Grow Hub Local AI is still available.",
            onlineUnavailable: "The online AI provider could not reply; using Grow Hub Local AI:\n\n",
            placeholder: "Ask about your business or what to do next...",
            send: "Send",
            welcome: "Hi! I know how Grow Hub's pages, registration, schemes, loans, opportunities, and member community work. Tell me what you're trying to do—or choose a suggestion below.",
            thinking: "Thinking...",
            error: "I couldn't get a reply.",
            starters: "Suggested questions",
            ready: "AI assistant",
            unavailable: "AI unavailable",
            guided: "Grow Hub Local AI response:\n\n",
            generated: (provider) => `${provider} AI response:\n\n`
        },
        hi: {
            open: "Grow Hub AI से पूछें",
            title: "Grow Hub AI सहायक",
            subtitle: "व्यवसाय मार्गदर्शन, योजनाएँ और अगले कदम",
            close: "सहायक बंद करें",
            checking: "AI की सेटिंग जाँची जा रही है...",
            onlineNotice: (provider) => `${provider} AI key सेट है। जवाब Grow Hub के सार्वजनिक पेजों व योजना की जानकारी पर आधारित होंगे; संदेश जवाब बनाने के लिए ${provider} को भेजा जाता है। पासवर्ड, आधार या बैंक विवरण साझा न करें।`,
            localNotice: "Grow Hub Local AI तैयार है। यह वेबसाइट के सार्वजनिक पेज और योजना/बैंक सूची में खोज करता है; API key की ज़रूरत नहीं और चैट इसी सर्वर पर रहती है।",
            statusError: "AI की सेटिंग नहीं जाँची जा सकी। Grow Hub Local AI उपलब्ध है।",
            onlineUnavailable: "ऑनलाइन AI जवाब नहीं दे सका; Grow Hub Local AI इस्तेमाल किया जा रहा है:\n\n",
            placeholder: "अपने व्यवसाय या अगले कदम के बारे में पूछें...",
            send: "भेजें",
            welcome: "नमस्ते! मुझे Grow Hub के पेज, पंजीकरण, योजनाओं, ऋण, अवसरों और सदस्य समुदाय की जानकारी है। बताइए आप क्या करना चाहते हैं—या नीचे से कोई सुझाव चुनें।",
            thinking: "सोच रहा हूँ...",
            error: "जवाब नहीं मिल सका।",
            starters: "सुझाए गए सवाल",
            ready: "AI सहायक",
            unavailable: "AI उपलब्ध नहीं",
            guided: "Grow Hub Local AI का जवाब:\n\n",
            generated: (provider) => `${provider} AI का जवाब:\n\n`
        }
    };

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "growhub-assistant-toggle";

    const panel = document.createElement("section");
    panel.className = "growhub-assistant";
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "false");
    panel.setAttribute("aria-labelledby", "growhubAssistantTitle");

    const header = document.createElement("header");
    header.className = "growhub-assistant-header";
    const headerCopy = document.createElement("div");
    const title = document.createElement("h2");
    title.id = "growhubAssistantTitle";
    const subtitle = document.createElement("p");
    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "growhub-assistant-close";
    closeButton.textContent = "×";
    headerCopy.append(title, subtitle);
    header.append(headerCopy, closeButton);

    const notice = document.createElement("p");
    notice.className = "growhub-assistant-notice";
    const log = document.createElement("div");
    log.className = "growhub-assistant-log";
    log.setAttribute("role", "log");
    log.setAttribute("aria-live", "polite");
    log.setAttribute("aria-relevant", "additions text");

    const suggestions = document.createElement("div");
    suggestions.className = "growhub-assistant-suggestions";
    suggestions.setAttribute("aria-label", "Suggested next steps");

    const starterContainer = document.createElement("div");
    starterContainer.className = "growhub-assistant-starters";
    const composer = document.createElement("form");
    composer.className = "growhub-assistant-compose";
    const input = document.createElement("textarea");
    input.rows = 1;
    input.maxLength = 3000;
    const sendButton = document.createElement("button");
    sendButton.type = "submit";
    sendButton.className = "growhub-assistant-send";
    composer.append(input, sendButton);
    panel.append(header, notice, log, suggestions, starterContainer, composer);
    document.body.append(toggle, panel);

    function addMessage(role, content) {
        const message = document.createElement("div");
        message.className = `growhub-assistant-message ${role}`;
        message.textContent = content;
        log.append(message);
        log.scrollTop = log.scrollHeight;
        return message;
    }

    function appendPromptButtons(container, prompts) {
        container.replaceChildren();
        for (const prompt of prompts) {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = prompt;
            button.addEventListener("click", () => {
                input.value = prompt;
                composer.requestSubmit();
            });
            container.append(button);
        }
    }

    function renderLanguage() {
        const text = words[language];
        toggle.textContent = `✦ ${text.open}`;
        toggle.setAttribute("aria-expanded", String(!panel.hidden));
        toggle.setAttribute("aria-controls", panel.id || "growhubAssistantPanel");
        panel.id = "growhubAssistantPanel";
        title.textContent = text.title;
        subtitle.textContent = text.subtitle;
        closeButton.setAttribute("aria-label", text.close);
        notice.textContent = assistantStatus === null
            ? text.checking
            : assistantStatus === "error"
                ? text.statusError
            : assistantStatus.mode === "local"
                ? text.localNotice
                : assistantStatus.configured
                ? text.onlineNotice(assistantStatus.provider)
                : text.localNotice;
        input.placeholder = text.placeholder;
        sendButton.textContent = text.send;
        starterContainer.setAttribute("aria-label", text.starters);
        appendPromptButtons(starterContainer, starterPrompts.map((prompt) => prompt[language]));
    }

    async function sendMessage(content) {
        const userMessage = content.trim();
        if (!userMessage || waiting) return;
        const messages = [...history, { role: "user", content: userMessage }].slice(-12);
        addMessage("user", userMessage);
        suggestions.replaceChildren();
        starterContainer.hidden = true;
        history.push({ role: "user", content: userMessage });
        input.value = "";
        waiting = true;
        sendButton.disabled = true;
        sendButton.textContent = words[language].thinking;
        const waitingMessage = addMessage("assistant", words[language].thinking);
        try {
            const response = await window.growHubApiFetch("/api/assistant", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ messages })
            });
            let result;
            try {
                result = await response.json();
            } catch {
                throw new Error("Grow Hub returned an unreadable response. Check the hosted backend connection.");
            }
            if (!response.ok) throw new Error(result.error || words[language].error);
            waitingMessage.textContent = result.mode === "local" || result.mode === "guided"
                ? `${result.providerUnavailable
                    ? words[language].onlineUnavailable
                    : words[language].guided}${result.reply}`
                : `${words[language].generated(result.provider || "AI")}${result.reply}`;
            history.push({ role: "assistant", content: result.reply });
            appendPromptButtons(suggestions, result.suggestions || []);
        } catch (error) {
            waitingMessage.textContent = error instanceof TypeError
                ? "Cannot reach Grow Hub's hosted backend. Check your internet connection and verify that it allows the Android app origin (https://localhost)."
                : error.message;
        } finally {
            waiting = false;
            sendButton.disabled = false;
            sendButton.textContent = words[language].send;
            log.scrollTop = log.scrollHeight;
            input.focus();
        }
    }

    toggle.addEventListener("click", () => {
        panel.hidden = !panel.hidden;
        toggle.setAttribute("aria-expanded", String(!panel.hidden));
        if (panel.hidden) {
            toggle.focus();
        } else {
            input.focus();
            if (!log.children.length) {
                addMessage("assistant", words[language].welcome);
                appendPromptButtons(starterContainer,
                    starterPrompts.map((prompt) => prompt[language]));
            }
        }
    });

    closeButton.addEventListener("click", () => {
        panel.hidden = true;
        toggle.focus();
    });
    composer.addEventListener("submit", (event) => {
        event.preventDefault();
        sendMessage(input.value);
    });
    window.addEventListener("growhub:languagechange", (event) => {
        language = event.detail.language === "hi" ? "hi" : "en";
        renderLanguage();
    });
    renderLanguage();
    window.growHubApiFetch("/api/assistant/status")
        .then((response) => {
            if (!response.ok) throw new Error("AI status request failed.");
            return response.json();
        })
        .then((status) => {
            assistantStatus = status;
            renderLanguage();
        })
        .catch(() => {
            assistantStatus = "error";
            renderLanguage();
        });
})();
