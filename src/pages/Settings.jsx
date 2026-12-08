
import {
    Palette,
    Settings as SettingsIcon,
    RotateCcw
} from "lucide-react";

import {
    useSettings
} from "../context/SettingsContext";

import SettingsSection from
    "../components/settings/SettingsSection";

import ThemeSelector from
    "../components/settings/ThemeSelector";

import SettingToggle from
    "../components/settings/SettingToggle";

import AboutApplication from
    "../components/settings/AboutApplication";

import SoftwareUpdate from
    "../components/settings/SoftwareUpdate";

import StorageManagement from
    "../components/settings/StorageManagement";

import BackupRestore from
    "../components/settings/BackupRestore";

import ImportExport from
    "../components/settings/ImportExport";

import LogViewer from
    "../components/settings/LogViewer";

export default function Settings() {

    const {
        settings,
        loading,
        saving,
        error,
        updateSettings,
        resetSettings
    } = useSettings();

    if (loading) {
        return <p>Loading settings...</p>;
    }

    return (
        <div className="page settings-page">

            <h1>Settings</h1>

            <p className="subtitle">
                Manage your application preferences
            </p>

            {error && (
                <p style={{ color: "var(--danger-color)" }}>
                    {error}
                </p>
            )}

            <SettingsSection
                icon={Palette}
                title="Appearance"
                description="Customize your application theme"
            >

                <ThemeSelector
                    value={settings.theme}
                    disabled={saving}
                    onChange={theme =>
                        updateSettings({ theme })
                    }
                />

            </SettingsSection>

            <SettingsSection
                icon={SettingsIcon}
                title="General Preferences"
                description="Manage your application configuration"
            >

                <SettingToggle
                    title="Launch on startup"
                    description="Start DevDesk automatically after Windows login (installed app)"
                    checked={settings.launchOnStartup}
                    disabled={saving}
                    onChange={value =>
                        updateSettings({
                            launchOnStartup: value
                        })
                    }
                />

                <SettingToggle
                    title="Minimize to tray"
                    description="Keep DevDesk running in the background when closed"
                    checked={settings.minimizeToTray}
                    disabled={saving}
                    onChange={value =>
                        updateSettings({
                            minimizeToTray: value
                        })
                    }
                />

                <SettingToggle
                    title="Desktop notifications"
                    description="Receive task reminders and application notifications"
                    checked={settings.notifications}
                    disabled={saving}
                    onChange={value =>
                        updateSettings({
                            notifications: value
                        })
                    }
                />

                <SettingToggle
                    title="Auto save notes"
                    description="Automatically save existing notes while editing"
                    checked={settings.autoSaveNotes}
                    disabled={saving}
                    onChange={value =>
                        updateSettings({
                            autoSaveNotes: value
                        })
                    }
                />

            </SettingsSection>

            <button
                className="reset-settings-btn"
                disabled={saving}
                onClick={resetSettings}
            >
                <RotateCcw size={17} />
                Reset Preferences
            </button>

            {saving && <p>Saving preferences...</p>}

            <AboutApplication />

            <SoftwareUpdate />

            <StorageManagement />

            <BackupRestore />

            <ImportExport />

            <LogViewer />

        </div>
    );
}