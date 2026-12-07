
import {
    FolderOpen,
    ArrowLeft,
    RefreshCw,
    FolderPlus,
    Search
} from "lucide-react";

export default function FileToolbar({
    currentPath,
    search,
    setSearch,
    onSelectFolder,
    onBack,
    onRefresh,
    onNewFolder,
    loading,
    canGoBack
}) {

    return (
        <div className="card file-toolbar">

            <div className="file-toolbar-actions">

                <button
                    onClick={onSelectFolder}
                    disabled={loading}
                >
                    <FolderOpen size={17} />
                    Select Folder
                </button>

                <button
                    onClick={onBack}
                    disabled={loading || !canGoBack}
                >
                    <ArrowLeft size={17} />
                    Back
                </button>

                <button
                    onClick={onRefresh}
                    disabled={loading || !currentPath}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>

                <button
                    onClick={onNewFolder}
                    disabled={loading || !currentPath}
                >
                    <FolderPlus size={17} />
                    New Folder
                </button>

            </div>

            <div className="file-current-path">
                {currentPath || "No folder selected"}
            </div>

            <div className="file-search">

                <Search size={18} />

                <input
                    type="text"
                    placeholder="Search files and folders..."
                    value={search}
                    onChange={event =>
                        setSearch(event.target.value)
                    }
                />

            </div>

        </div>
    );
}