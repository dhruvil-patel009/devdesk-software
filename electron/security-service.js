const { app } = require("electron");
const { pathToFileURL } = require("node:url");
const path = require("node:path");

const DEV_URLS = [
    "http://127.0.0.1:5173",
    "http://localhost:5173"
];

function isTrustedURL(rawURL) {
    try {
        const url = new URL(rawURL);

        const isProduction =
            app.isPackaged ||
            process.argv.includes("--production");

        if (!isProduction) {
            return (
                url.protocol === "http:" &&
                DEV_URLS.some(
                    devUrl => url.origin === new URL(devUrl).origin
                )
            );
        }

        const candidatePaths = [
            path.join(__dirname, "../dist/index.html"),
            path.join(__dirname, "dist/index.html")
        ];

        return candidatePaths.some(filePath => {
            const productionURL = new URL(
                pathToFileURL(filePath).href
            );

            return (
                url.protocol === "file:" &&
                url.host === productionURL.host &&
                url.pathname === productionURL.pathname
            );
        });

    } catch {
        return false;
    }
}

function validateIPCSender(event, trustedWindow) {

    if (
        !trustedWindow ||
        trustedWindow.isDestroyed()
    ) {
        throw new Error("Invalid application window");
    }

    if (event.sender !== trustedWindow.webContents) {
        throw new Error("Unauthorized IPC sender");
    }

    const frame = event.senderFrame;

    if (
        !frame ||
        frame !== event.sender.mainFrame ||
        !isTrustedURL(frame.url)
    ) {
        throw new Error("Untrusted IPC request");
    }

    return true;
}

function secureWindow(window) {

    window.webContents.setWindowOpenHandler(() => {
        return {
            action: "deny"
        };
    });

    window.webContents.on(
        "will-navigate",
        (event, url) => {

            if (!isTrustedURL(url)) {
                event.preventDefault();
            }

        }
    );

    window.webContents.on(
        "will-redirect",
        (event, url) => {

            if (!isTrustedURL(url)) {
                event.preventDefault();
            }

        }
    );

    window.webContents.on(
        "will-attach-webview",
        (event) => {
            event.preventDefault();
        }
    );
}

function configureCSP(session) {

    const isProduction =
        app.isPackaged ||
        process.argv.includes("--production");

    const policy = isProduction

        ? [
            "default-src 'self'",
            "script-src 'self'",
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data: blob:",
            "font-src 'self' data:",
            "connect-src 'self'",
            "object-src 'none'",
            "frame-src 'none'",
            "base-uri 'none'",
            "form-action 'none'"
        ].join("; ")

        : [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline'",
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data: blob:",
            "font-src 'self' data:",
            "connect-src 'self' ws://127.0.0.1:5173 ws://localhost:5173",
            "object-src 'none'",
            "frame-src 'none'",
            "base-uri 'none'",
            "form-action 'none'"
        ].join("; ");

    session.webRequest.onHeadersReceived(
        (details, callback) => {

            const headers = {
                ...details.responseHeaders
            };

            if (
                details.resourceType === "mainFrame" &&
                isTrustedURL(details.url)
            ) {
                for (const key of Object.keys(headers)) {
                    if (
                        key.toLowerCase() ===
                        "content-security-policy"
                    ) {
                        delete headers[key];
                    }
                }

                headers["Content-Security-Policy"] = [
                    policy
                ];
            }

            callback({
                responseHeaders: headers
            });
        }
    );
}

function configurePermissions(session) {

    session.setPermissionRequestHandler(
        (webContents, permission, callback) => {

            callback(false);

        }
    );

    session.setPermissionCheckHandler(
        () => false
    );

}

module.exports = {
    isTrustedURL,
    validateIPCSender,
    secureWindow,
    configureCSP,
    configurePermissions
};
