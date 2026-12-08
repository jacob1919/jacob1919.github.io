import {
  isChunkLoadError,
  reloadWithFreshHtml,
  tryRecoverChunkError,
} from "@/lib/chunkRecovery";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Component, ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error?.message || "",
    };
  }

  componentDidCatch(error: Error) {
    console.error("[ErrorBoundary]", error);
    if (isChunkLoadError(error)) {
      tryRecoverChunkError();
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center min-h-screen p-8 bg-retro-dark text-retro-body">
          <div className="terminal-panel max-w-md w-full p-8 text-center space-y-4">
            <AlertTriangle size={36} className="text-retro-amber mx-auto" />
            <h2 className="text-lg font-bold">页面渲染出现异常</h2>
            {this.state.errorMessage && (
              <p className="text-xs text-retro-dim break-all">
                {this.state.errorMessage}
              </p>
            )}
            <button
              type="button"
              onClick={() => reloadWithFreshHtml()}
              className="btn-retro text-xs"
            >
              <RotateCcw size={14} />
              <span>刷新页面</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
