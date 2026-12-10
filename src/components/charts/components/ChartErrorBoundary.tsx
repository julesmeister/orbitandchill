/* eslint-disable @typescript-eslint/no-unused-vars */
import { RiRefreshLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ChartErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Chart component error:', error, errorInfo);
    this.props.onError?.(error, errorInfo);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="bg-background-primary-default border border-separator-border p-6 text-center rounded-2xl">
          {/* Three-dot error animation */}
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-3 h-3 bg-text-primary [animation-delay:-0.3s] animate-pulse"></div>
            <div className="w-3 h-3 bg-text-primary [animation-delay:-0.15s] animate-pulse"></div>
            <div className="w-3 h-3 bg-text-primary animate-pulse"></div>
          </div>
          
          <div className="w-12 h-12 bg-text-primary text-text-white flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className=" text-lg font-bold text-text-primary mb-2">
            Chart Loading Error
          </h3>
          <p className="font-inter text-sm text-text-secondary mb-4 leading-relaxed">
            There was an error loading the chart component. Please try again.
          </p>
          <Button
            variant="primary"
            leadingIcon={RiRefreshLine}
            className="inline-flex"
            onClick={this.handleRetry}
          >
            Try Again
          </Button>
          {process.env.NODE_ENV === 'development' && this.state.error && (
            <details className="mt-6 text-left">
              <summary className="text-sm text-text-primary font-semibold cursor-pointer border-b border-separator-border pb-1">Error Details</summary>
              <pre className="mt-3 text-xs text-text-secondary bg-background-secondary-default border border-separator-border p-3 overflow-auto font-mono rounded-xl">
                {this.state.error.stack}
              </pre>
            </details>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

export default ChartErrorBoundary;