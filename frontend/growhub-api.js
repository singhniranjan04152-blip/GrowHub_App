(() => {
    window.GROWHUB_API_BASE_URL = "https://grow-hub-w58g.onrender.com";
    const configuredOrigin = (window.GROWHUB_API_BASE_URL || "").trim();
    let apiOrigin = "";

    if (configuredOrigin) {
        const parsedOrigin = new URL(configuredOrigin);
        if (parsedOrigin.protocol !== "https:" || parsedOrigin.origin !== configuredOrigin) {
            throw new Error("GROWHUB_API_BASE_URL must be an HTTPS origin with no path.");
        }
        apiOrigin = parsedOrigin.origin;
    }

    window.growHubApiFetch = (path, options = {}) => {
        if (window.Capacitor?.isNativePlatform?.() && !apiOrigin) {
            return Promise.reject(
                new Error("Set GROWHUB_API_BASE_URL in growhub-api.js to your deployed HTTPS backend.")
            );
        }

        return fetch(apiOrigin ? new URL(path, `${apiOrigin}/`) : path, {
            ...options,
            credentials: "include"
        });
    };
})();
