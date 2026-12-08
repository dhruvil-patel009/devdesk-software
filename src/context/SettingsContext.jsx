
import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";

import settingsService from "../services/settingsService";

const SettingsContext = createContext(null);

const DEFAULT_SETTINGS = {
    theme: "dark",
    launchOnStartup: false,
    minimizeToTray: false,
    notifications: true,
    autoSaveNotes: true
};

export function SettingsProvider({ children }) {

    const [settings, setSettings] =
        useState(DEFAULT_SETTINGS);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // Load saved settings

    useEffect(() => {
        async function loadSettings() {
            try {
                const data =
                    await settingsService.getSettings();

                setSettings(data);

            } catch (error) {
                setError(error.message);

            } finally {
                setLoading(false);
            }
        }

        loadSettings();
    }, []);

    // Apply global theme

    useEffect(() => {

        const media = window.matchMedia(
            "(prefers-color-scheme: dark)"
        );

        function applyTheme() {

            const activeTheme =
                settings.theme === "system"
                    ? media.matches
                        ? "dark"
                        : "light"
                    : settings.theme;

            document.documentElement.dataset.theme =
                activeTheme;

            document.documentElement.style.colorScheme =
                activeTheme;
        }

        applyTheme();

        media.addEventListener("change", applyTheme);

        return () => {
            media.removeEventListener(
                "change",
                applyTheme
            );
        };

    }, [settings.theme]);

    // Update settings

    async function updateSettings(data) {

        setSaving(true);
        setError("");

        try {
            const updated =
                await settingsService.updateSettings(data);

            setSettings(updated);

        } catch (error) {
            setError(error.message);

        } finally {
            setSaving(false);
        }
    }

    // Reset settings

    async function resetSettings() {

        setSaving(true);
        setError("");

        try {
            const defaults =
                await settingsService.resetSettings();

            setSettings(defaults);

        } catch (error) {
            setError(error.message);

        } finally {
            setSaving(false);
        }
    }

    return (
        <SettingsContext.Provider
            value={{
                settings,
                loading,
                saving,
                error,
                updateSettings,
                resetSettings
            }}
        >
            {children}
        </SettingsContext.Provider>
    );
}

export function useSettings() {

    const context = useContext(SettingsContext);

    if (!context) {
        throw new Error(
            "useSettings must be used inside SettingsProvider"
        );
    }

    return context;
}
