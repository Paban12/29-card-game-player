import { Component } from 'react';

/**
 * Keeps one failing section from blanking the whole page: shows nothing (or a small retry note) for that
 * section and renders everything else normally. `resetKey` clears the error when it changes.
 */
export default class SectionBoundary extends Component {
  constructor(props) { super(props); this.state = { failed: false, key: props.resetKey }; }

  static getDerivedStateFromError() { return { failed: true }; }

  static getDerivedStateFromProps(props, state) {
    return props.resetKey !== state.key ? { failed: false, key: props.resetKey } : null;
  }

  componentDidCatch(err) {
    if (typeof console !== 'undefined') console.error(`[${this.props.name || 'section'}] failed to render`, err);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    if (this.props.quiet) return null;
    return (
      <div className="state-box section-failed" role="status" data-testid={`section-failed-${this.props.name || 'section'}`}>
        <div>{this.props.name ? `${this.props.name} is unavailable right now.` : 'This section is unavailable right now.'}</div>
        <button type="button" className="btn btn--sm btn--ghost" onClick={() => this.setState({ failed: false })}>Retry</button>
      </div>
    );
  }
}
