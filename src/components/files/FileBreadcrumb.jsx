
import {
    ChevronRight,
    HardDrive
} from "lucide-react";

export default function FileBreadcrumb({
    breadcrumbs = [],
    onNavigate,
    loading
}) {

    if (!breadcrumbs.length) return null;

    return (
        <div className="file-breadcrumb">

            <HardDrive size={18} />

            {breadcrumbs.map((item, index) => (

                <div
                    key={item.path}
                    className="breadcrumb-item"
                >

                    {index > 0 && (
                        <ChevronRight size={15} />
                    )}

                    <button
                        type="button"
                        disabled={
                            loading ||
                            index === breadcrumbs.length - 1
                        }
                        onClick={() =>
                            onNavigate(item.path)
                        }
                    >
                        {item.name}
                    </button>

                </div>

            ))}

        </div>
    );
}
