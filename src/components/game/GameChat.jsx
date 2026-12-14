import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { sendMessage, selectMessages } from '../../features/chat/chatSlice';
import { selectCurrentUser } from '../../features/auth/authSlice';

export default function GameChat({ gameId, roomId }) {
  const dispatch = useDispatch();
  const messages = useSelector(selectMessages);
  const me = useSelector(selectCurrentUser);
  const [text, setText] = useState('');
  const submit = (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    dispatch(sendMessage({ gameId, roomId, text: t }));
    setText('');
  };
  return (
    <div className="chat" data-testid="game-chat">
      <div className="chat__msgs">
        {messages.length === 0 && <span className="muted">No messages yet</span>}
        {messages.map((m) => (
          <div key={m.id} className="chat__msg">
            <b>{m.userId === me?.id ? 'You' : m.username || 'Player'}:</b> {m.text}
          </div>
        ))}
      </div>
      <form className="chat__form" onSubmit={submit}>
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={200} placeholder="Say something..." aria-label="Chat message" />
        <button className="btn btn--primary btn--sm" type="submit">Send</button>
      </form>
    </div>
  );
}
