
export default function SettingToggle({
    title,
    description,
    checked,
    onChange,
    disabled
}) {
    return (
        <div className="setting-row">

            <div>
                <h4>{title}</h4>
                <p>{description}</p>
            </div>

            <button
                type="button"
                role="switch"
                aria-label={title}
                aria-checked={checked}
                disabled={disabled}
                className={
                    `setting-toggle ${checked ? "active" : ""}`
                }
                onClick={() => onChange(!checked)}
            >
                <span />
            </button>

        </div>
    );
}