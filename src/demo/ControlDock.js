// One bottom bar for the demo: Arwin's latest reply, what the guest said,
// and Speak + type + Send in a single row. Replaces the Cyrus Speak panel on /demo.
import React, { useState } from 'react';

export default function ControlDock({ arwinText, guestText, speak, listening, onSpeak, onSend }) {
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
    <div className="demo-dock">
      <div className="demo-dock-log" aria-live="polite">
        <p className="demo-dock-arwin"><strong>Arwin:</strong> {arwinText}</p>
        {showGuest && <p className="demo-dock-guest"><strong>You:</strong> {guestText}</p>}
      </div>
      <form className="demo-dock-row" onSubmit={submit}>
        <button
          type="button"
          className={`demo-dock-mic ${busy ? 'is-busy' : ''}`}
          onClick={onSpeak}
          aria-label={busy ? 'Stop' : 'Speak to Arwin'}
        >
          {listening ? 'Stop' : speak ? '…' : '🎤 Speak'}
        </button>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value.substring(0, 200))}
          placeholder={busy ? 'Arwin is answering…' : 'Or type your order or phone number…'}
          aria-label="Message Arwin"
        />
        <button type="submit" className="demo-dock-send" disabled={busy || !value.trim()}>Send</button>
      </form>
      <p className="demo-dock-note">Demo · made-up restaurant · no real orders</p>
    </div>
  );
}
