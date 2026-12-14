export default function ReconnectOverlay({ status, attempts = 0 }) {
  if (status === 'connected') return null;
  return (
    <div className="overlay" role="alert" data-testid="reconnect-overlay">
      <div className="spinner" />
      <b>{status === 'connecting' ? 'Connecting...' : 'Connection lost'}</b>
      <span className="muted">Reconnecting{attempts ? ` (attempt ${attempts})` : ''}. Your seat is held; the game state will be restored.</span>
    </div>
  );
}
