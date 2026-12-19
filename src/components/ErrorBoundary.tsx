import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** Changing this value (for example the route) clears a previous error. */
  resetKey?: string;
}

interface State {
  failed: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };
  private lastKey: string | undefined;

  constructor(props: Props) {
    super(props);
    this.lastKey = props.resetKey;
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate() {
    if (this.props.resetKey !== this.lastKey) {
      this.lastKey = this.props.resetKey;
      if (this.state.failed) this.setState({ failed: false });
    }
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="card mx-auto max-w-xl p-8 text-center">
        <h1 className="text-2xl text-brand">Something went wrong</h1>
        <p className="mt-2 text-muted">This page hit an unexpected error. Your files were not uploaded anywhere. Reloading usually fixes it.</p>
        <button type="button" className="btn-primary mt-5" onClick={() => window.location.reload()}>
          Reload the page
        </button>
      </div>
    );
  }
}
