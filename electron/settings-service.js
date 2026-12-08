
const fs = require("node:fs/promises");
const path = require("node:path");
const { app } = require("electron");

const DEFAULT_SETTINGS = {
    theme: "dark",
    launchOnStartup: false,
    minimizeToTray: false,
    notifications: true,
    autoSaveNotes: true
};

function getSettingsPath() {
    return path.join(
        app.getPath("userData"),
        "settings.json"
    );
}

function validateSettings(data = {}) {
    const settings = { ...DEFAULT_SETTINGS };

    if (["light", "dark", "system"].includes(data.theme)) {
        settings.theme = data.theme;
    }

    for (const key of Object.keys(DEFAULT_SETTINGS)) {
        if (
            typeof DEFAULT_SETTINGS[key] === "boolean" &&
            typeof data[key] === "boolean"
        ) {
            settings[key] = data[key];
        }
    }

    return settings;
}

async function saveSettings(data) {
    const settings = validateSettings(data);
    const filePath = getSettingsPath();

    await fs.mkdir(path.dirname(filePath), {
        recursive: true
    });

    await fs.writeFile(
        filePath,
        JSON.stringify(settings, null, 4),
        "utf-8"
    );

    return settings;
}

async function getSettings() {
    try {
        const content = await fs.readFile(
            getSettingsPath(),
            "utf-8"
        );

        return validateSettings(JSON.parse(content));

    } catch (error) {
        if (error.code === "ENOENT") {
            return saveSettings(DEFAULT_SETTINGS);
        }

        throw error;
    }
}

async function updateSettings(data) {
    const currentSettings = await getSettings();

    return saveSettings({
        ...currentSettings,
        ...data
    });
}

async function resetSettings() {
    return saveSettings(DEFAULT_SETTINGS);
}

module.exports = {
    getSettings,
    updateSettings,
    resetSettings,
    getSettingsPath
};
