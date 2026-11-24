/// <reference types="vite/client" />
import React, { type ReactNode, type ErrorInfo } from "react";
import { getUiCopy } from "@data/copyShell";

interface ErrorBoundaryProps {
   children: ReactNode;
   fallback?: ReactNode;
}

interface ErrorBoundaryState {
   hasError: boolean;
   error: Error | null;
   errorInfo: ErrorInfo | null;
}

/* On the Lantern layer (D-29, small pieces): a stone panel with the
   title in Young Serif, the message muted, and the stone action to reload
   (lantern.css, .lh-fallback). */
const CONTAINER_STYLE: React.CSSProperties = {
   padding: "24px",
   margin: "20px",
};

const DETAILS_STYLE: React.CSSProperties = {
   whiteSpace: "pre-wrap",
   textAlign: "left",
   marginTop: "20px",
};

class ErrorBoundary extends React.Component<
   ErrorBoundaryProps,
   ErrorBoundaryState
> {
   constructor(props: ErrorBoundaryProps) {
      super(props);
      this.state = { hasError: false, error: null, errorInfo: null };
   }

   static getDerivedStateFromError(_error: Error): Partial<ErrorBoundaryState> {
      return { hasError: true };
   }

   componentDidCatch(error: Error, errorInfo: ErrorInfo) {
      this.setState({ error, errorInfo });
      if (import.meta.env.DEV) {
         console.error("Error caught by boundary:", error, errorInfo);
      }
   }

   handleReload = () => globalThis.location.reload();

   render() {
      if (this.state.hasError) {
         if (this.props.fallback) {
            return this.props.fallback;
         }

         const copy = getUiCopy().error;
         return (
            <div
               className="lh-fallback lh-fallback-panel"
               style={CONTAINER_STYLE}
               role="alert"
            >
               <h2>{copy.title}</h2>
               <p>{copy.body}</p>
               {import.meta.env.DEV && (
                  <details style={DETAILS_STYLE}>
                     <summary>Error Details (Development Only)</summary>
                     {this.state.error?.toString()}
                     <br />
                     {this.state.errorInfo?.componentStack}
                  </details>
               )}
               <button
                  type="button"
                  className="lh-plate lh-btn lh-btn-sm"
                  onClick={this.handleReload}
                  aria-label={copy.refresh_label}
               >
                  {copy.refresh}
               </button>
            </div>
         );
      }

      return this.props.children;
   }
}

export default ErrorBoundary;
