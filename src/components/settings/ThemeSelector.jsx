
import {
    Sun,
    Moon,
    Monitor,
    CheckCircle
} from "lucide-react";

const themes = [
    {
        id: "light",
        label: "Light",
        icon: Sun
    },
    {
        id: "dark",
        label: "Dark",
        icon: Moon
    },
    {
        id: "system",
        label: "System",
        icon: Monitor
    }
];

export default function ThemeSelector({
    value,
    onChange,
    disabled
}) {
    return (
        <div className="theme-grid">

            {themes.map(theme => {

                const Icon = theme.icon;
                const selected = value === theme.id;

                return (
                    <button
                        key={theme.id}
                        type="button"
                        disabled={disabled}
                        aria-pressed={selected}
                        className={
                            `theme-option ${selected ? "selected" : ""
                            }`
                        }
                        onClick={() => onChange(theme.id)}
                    >

                        <div
                            className={
                                `theme-preview ${theme.id}`
                            }
                        >
                            <div className="preview-sidebar" />

                            <div className="preview-content">
                                <div className="preview-heading" />
                                <div className="preview-card" />
                                <div className="preview-card" />
                            </div>
                        </div>

                        <div className="theme-label">

                            <Icon size={18} />

                            <span>{theme.label}</span>

                            {selected && (
                                <CheckCircle size={17} />
                            )}

                        </div>

                    </button>
                );
            })}

        </div>
    );
}