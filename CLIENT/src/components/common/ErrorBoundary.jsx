import React from 'react';
import { RotateCcw, AlertTriangle } from 'lucide-react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("ErrorBoundary caught an error", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 text-center bg-red-50 rounded-3xl border-4 border-red-100 m-4">
                    <div className="bg-red-100 p-6 rounded-full mb-6 animate-pulse">
                        <AlertTriangle className="h-16 w-16 text-red-500" />
                    </div>
                    <h2 className="text-3xl font-black text-slate-800 mb-2">Oops! Something went wrong.</h2>
                    <p className="text-slate-500 font-medium mb-8 max-w-md">
                        Don't worry! We can try that again.
                    </p>
                    <button
                        onClick={() => {
                            this.setState({ hasError: false });
                            window.location.reload();
                        }}
                        className="bg-red-500 hover:bg-red-600 text-white font-bold py-4 px-8 rounded-full shadow-lg flex items-center gap-2 transition-transform hover:scale-105 active:scale-95"
                    >
                        <RotateCcw className="h-5 w-5" /> Try Again
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
