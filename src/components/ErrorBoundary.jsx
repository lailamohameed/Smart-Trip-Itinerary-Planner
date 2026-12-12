import { Component } from 'react';
export default class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return (
      <main className="panel p-8">
        <h1>Something went wrong</h1>
        <p>Your saved trip is still available locally.</p>
        <button
          className="primary"
          onClick={() => this.setState({ failed: false })}
        >Try again</button>
      </main>
    );
    return this.props.children;
  }
}
