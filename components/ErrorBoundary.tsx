'use client';

import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('LakNexus ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0c0d18] text-[#e2e1f2] flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-2xl bg-[#1a1b26] border border-[#4a4456]/60 p-8 shadow-2xl">
            <div className="w-12 h-12 rounded-xl bg-[#93000a]/40 border border-[#ffb4ab]/30 flex items-center justify-center text-[#ffb4ab] mb-5">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#e2e1f2] mb-2">
              System Runtime Exception
            </h2>
            <p className="text-sm text-[#ccc3d8] leading-relaxed mb-4">
              An error interrupted rendering for this view. Check your authentication session or
              permission rules and reload to recover.
            </p>
            <div className="rounded-lg bg-[#0c0d18] border border-[#4a4456]/40 p-3 font-code text-xs text-[#ffb4ab] break-words max-h-40 overflow-auto mb-6">
              {this.state.errorMessage}
            </div>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                if (typeof window !== 'undefined') {
                  window.location.reload();
                }
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#762bee] hover:bg-[#8504e3] text-[#e4d5ff] font-medium text-sm transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
