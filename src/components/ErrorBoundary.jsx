import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred while displaying this page.'
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('AUTOVERSE ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <main id="mainContent" className="av-page">
          <div className="av-state-card" role="alert">
            <p className="eyebrow">SOMETHING WENT WRONG</p>
            <h1>We hit a bump in the road.</h1>
            <p>{this.state.message}</p>
            <div className="av-cta-actions">
              <button type="button" className="btn" onClick={this.handleReset}>
                Try again
              </button>
              <a className="btn learn-btn" href="/">
                Back to home
              </a>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
