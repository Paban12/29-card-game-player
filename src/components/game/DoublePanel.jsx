/**
 * DOUBLING phase bottom sheet.
 * - opponents of the declarer: Double (x2) / No double
 * - declarer team after a double: Redouble (x4) / Decline
 * - everybody else: waiting message
 */
export default function DoublePanel({ doubling = {}, myTeam, declarerTeam, submitting, deadline, onDouble, onRedouble, onDecline }) {
  const { state = 'OPEN', canDouble, canRedouble, canDecline } = doubling;
  const iAmOpponent = myTeam && declarerTeam && myTeam !== declarerTeam;
  const showDouble = (canDouble ?? (state === 'OPEN' && iAmOpponent)) && state === 'OPEN';
  const showRedouble = (canRedouble ?? (state === 'DOUBLED' && !iAmOpponent)) && state === 'DOUBLED';
  return (
    <div className="panel-sheet double-panel" data-testid="double-panel" role="dialog" aria-label="Doubling">
      <div className="row row--between">
        <b>{state === 'DOUBLED' ? 'Doubled (x2)' : 'Double the stakes?'}</b>
      </div>
      {showDouble && (
        <div className="grid-2">
          <button type="button" className="btn btn--primary" disabled={submitting} onClick={onDouble}>Double (x2)</button>
          <button type="button" className="btn btn--ghost" disabled={submitting} onClick={onDecline}>No double</button>
        </div>
      )}
      {showRedouble && (
        <div className="grid-2">
          <button type="button" className="btn btn--primary" disabled={submitting} onClick={onRedouble}>Redouble (x4)</button>
          <button type="button" className="btn btn--ghost" disabled={submitting} onClick={onDecline}>Decline</button>
        </div>
      )}
      {!showDouble && !showRedouble && (
        <p className="muted" role="status">
          {state === 'DOUBLED' ? 'Waiting for the declarer team to redouble or decline...' : 'Waiting for the opponents to double or pass...'}
        </p>
      )}
    </div>
  );
}
