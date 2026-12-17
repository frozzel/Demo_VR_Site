// Bottom control bar shared by the Cyrus site and the restaurant demo:
// Arwin's latest reply, what the visitor said, and mic + type + Send in one row.
import React, { useState } from 'react';
import './controlDock.css';

const MicIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0" />
    <line x1="12" y1="18" x2="12" y2="21" />
  </svg>
);

const StopIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
    <rect x="6" y="6" width="12" height="12" rx="2" />
  </svg>
);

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
          aria-label={listening ? 'Stop listening' : speak ? 'Arwin is talking' : 'Speak to Arwin'}
          title={listening ? 'Stop' : 'Speak to Arwin'}
        >
          {listening ? <StopIcon /> : speak ? '…' : <MicIcon />}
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
