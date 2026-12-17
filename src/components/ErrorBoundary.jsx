import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Unhandled UI error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="auth-layout">
          <div className="card error-boundary-card animate-enter">
            <h2>Something went wrong</h2>
            <p className="muted-text">
              An unexpected error occurred while rendering this page.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => window.location.assign('/')}
            >
              Reload Sweety
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
