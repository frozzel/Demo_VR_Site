// See-through "Square API" console under the order ticket. Shows the real Square
// calls the server made for this order (method, path, status, time, summary).
// The server never sends tokens or guest contact details in these entries.
import React, { useEffect, useRef, useState } from 'react';

const isPhone = () => typeof window !== 'undefined' && window.innerWidth <= 700;

function timeOf(iso) {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  } catch {
    return '';
  }
}

export default function SquareConsole({ calls, environment }) {
  const [open, setOpen] = useState(!isPhone());
  const bodyRef = useRef(null);

  // Keep the newest call in view.
  useEffect(() => {
    if (open && bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [calls, open]);

  if (!calls || calls.length === 0) return null;

  return (
    <section className={`demo-sq-console ${open ? 'is-open' : 'is-closed'}`} aria-label="Square API calls">
      <button className="demo-sq-head" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span><span className="demo-sq-dot" aria-hidden="true" />Square API{environment ? ` · ${environment}` : ''}</span>
        <span>{calls.length} call{calls.length > 1 ? 's' : ''} {open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <ol className="demo-sq-body" ref={bodyRef}>
          {calls.map((c, i) => (
            <li key={`${c.seq || i}-${c.at || ''}`} className={c.ok ? 'is-ok' : 'is-err'}>
              <div className="demo-sq-line">
                <span className="demo-sq-time">{timeOf(c.at)}</span>
                <span className="demo-sq-method">{c.method}</span>
                <span className="demo-sq-path">{c.path}</span>
                <span className="demo-sq-status">{c.status || 'ERR'}</span>
                <span className="demo-sq-ms">{c.ms}ms</span>
              </div>
              {c.summary && <div className="demo-sq-summary">{c.summary}</div>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
