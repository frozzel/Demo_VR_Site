// Bottom control bar shared by the Cyrus site and the restaurant demo:
// Arwin's latest reply, what the visitor said, and Speak + type + Send in one row.
import React, { useState } from 'react';
import './controlDock.css';

export default function ControlDock({
  arwinText, guestText, speak, listening, onSpeak, onSend,
  theme = 'cyrus', placeholder = 'Or type your message…', note
}) {
  const [value, setValue] = useState('');
  const busy = speak || listening;

  const submit = (e) => {
    e.preventDefault();
    if (!value.trim() || busy) return;
    onSend(value);
    setValue('');
  };

  const showGuest = guestText && !/^👇/.test(guestText);

  return (
    <div className={`dock dock-${theme}`}>
      <div className="dock-log" aria-live="polite">
        {arwinText && <p className="dock-arwin"><strong>Arwin:</strong> {arwinText}</p>}
        {showGuest && <p className="dock-guest"><strong>You:</strong> {guestText}</p>}
      </div>
      <form className="dock-row" onSubmit={submit}>
        <button
          type="button"
          className={`dock-mic ${busy ? 'is-busy' : ''}`}
          onClick={onSpeak}
          aria-label={busy ? 'Stop' : 'Speak to Arwin'}
        >
          {listening ? 'Stop' : speak ? '…' : '🎤 Speak'}
        </button>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value.substring(0, 200))}
          placeholder={busy ? 'Arwin is answering…' : placeholder}
          aria-label="Message Arwin"
        />
        <button type="submit" className="dock-send" disabled={busy || !value.trim()}>Send</button>
      </form>
      {note && <p className="dock-note">{note}</p>}
    </div>
  );
}
