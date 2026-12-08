import { Component } from "react";

import {
    AlertTriangle,
    RefreshCw
} from "lucide-react";

export default class ErrorBoundary extends Component {

    constructor(props) {

        super(props);

        this.state = {
            hasError: false
        };
    }

    static getDerivedStateFromError() {

        return {
            hasError: true
        };
    }

    componentDidCatch(error, errorInfo) {

        if (import.meta.env.DEV) {

            console.error(
                "React rendering error",
                error,
                errorInfo
            );
        }

        window.desktopAPI
            ?.reportRendererError?.()
            ?.catch(() => {});
    }

    render() {

        if (this.state.hasError) {

            return (
                <div style={{
                    minHeight: "100vh",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "#0f172a",
                    color: "#f8fafc",
                    padding: "24px",
                    textAlign: "center"
                }}>

                    <div style={{
                        maxWidth: "450px"
                    }}>

                        <AlertTriangle
                            size={60}
                            color="#ef4444"
                        />

                        <h1>
                            Something went wrong
                        </h1>

                        <p style={{
                            color: "#94a3b8",
                            lineHeight: 1.7
                        }}>
                            DevDesk encountered an
                            unexpected interface error.
                            Please reload the application.
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                window.location.reload()
                            }
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "10px",
                                background: "#6366f1",
                                color: "#ffffff",
                                border: "none",
                                padding: "14px 20px",
                                borderRadius: "8px",
                                cursor: "pointer"
                            }}
                        >

                            <RefreshCw size={18} />

                            Reload Application

                        </button>

                    </div>

                </div>
            );
        }

        return this.props.children;
    }
}
