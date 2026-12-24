import { Component, type ReactNode } from "react";

import { Button } from "@webdevmario/pack-play/ui";

/** Shown instead of a blank page when a screen breaks. */
class ErrorScreen extends Component<{ children: ReactNode }, { broken: boolean }> {
  override state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  override render() {
    if (!this.state.broken) return this.props.children;
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-bg px-4 text-center">
        <h1 className="text-3xl font-bold text-text">That page didn&apos;t open</h1>
        <p role="alert" className="text-text-muted">
          Something went wrong. Opening it again usually fixes it.
        </p>
        <Button variant="primary" size="lg" onClick={() => window.location.reload()}>
          Open it again
        </Button>
      </main>
    );
  }
}

export default ErrorScreen;
