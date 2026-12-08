
export default function StatCard({
    title,
    value,
    icon: Icon,
    color = "#818cf8"
}) {
    return (
        <div className="stat-card">

            <div className="stat-header">

                <span>{title}</span>

                {Icon && (
                    <Icon size={22} color={color} />
                )}

            </div>

            <h2 style={{ color }}>
                {value}
            </h2>

        </div>
    );
}
