
export default function SettingsSection({
    icon: Icon,
    title,
    description,
    children
}) {
    return (
        <section className="card settings-section">

            <div className="settings-section-header">

                {Icon && <Icon size={23} />}

                <div>
                    <h2>{title}</h2>
                    <p>{description}</p>
                </div>

            </div>

            <div className="settings-section-body">
                {children}
            </div>

        </section>
    );
}