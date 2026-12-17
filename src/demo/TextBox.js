// Type to Arwin instead of speaking (handy for names and phone numbers).
import React, { useState } from 'react';

export default function TextBox({ onSend, busy }) {
  const [value, setValue] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!value.trim() || busy) return;
    onSend(value);
    setValue('');
  };

  return (
    <form className="demo-textbox" onSubmit={submit}>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value.substring(0, 200))}
        placeholder={busy ? 'Arwin is answering…' : 'Type your order or phone number…'}
        aria-label="Message Arwin"
      />
      <button type="submit" disabled={busy || !value.trim()}>Send</button>
    </form>
  );
}
