// Live order ticket, updated from each /api/demo/talk reply.
// On phones it starts as a small pill ("Your order · 2 items · $34.50") and opens on tap.
import React, { useEffect, useState } from 'react';

const money = (cents) => `$${((cents || 0) / 100).toFixed(2)}`;
const isPhone = () => typeof window !== 'undefined' && window.innerWidth <= 700;

export default function OrderTicket({ ticket, onNewOrder }) {
  const { order, status, pickupTime, pos, quote } = ticket;
  const lines = (order && order.lines) || [];
  const confirmed = status === 'confirmed';
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const [open, setOpen] = useState(!isPhone());

  // Pop the ticket open on phones when the order is sent to the kitchen.
  useEffect(() => { if (confirmed) setOpen(true); }, [confirmed]);

  return (
    <aside className={`demo-ticket ${confirmed ? 'is-confirmed' : ''} ${open ? 'is-open' : 'is-closed'}`} aria-live="polite">
      <button className="demo-ticket-head" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span>Your order{count > 0 ? ` · ${count} item${count > 1 ? 's' : ''}` : ''}</span>
        <span className="demo-ticket-head-right">
          {lines.length > 0 ? money(order.total) : 'Takeout'} <span className="demo-caret">{open ? '▴' : '▾'}</span>
        </span>
      </button>

      {open && (
        <div className="demo-ticket-body">
          {lines.length === 0 ? (
            <p className="demo-muted">Nothing yet. Try “Two fish tacos with fries, no crema.”</p>
          ) : (
            <ul className="demo-ticket-lines">
              {lines.map((l) => (
                <li key={l.lineId}>
                  <div className="demo-menu-row">
                    <span>{l.qty} × {l.name}</span>
                    <span>{money(l.basePrice ?? l.lineTotal)}</span>
                  </div>
                  {(l.addOns || []).map((a) => (
                    <div key={a.name} className="demo-menu-row demo-small demo-addon">
                      <span>+ {a.name}</span>
                      <span>{money(a.price)}</span>
                    </div>
                  ))}
                  {(() => {
                    const paid = new Set((l.addOns || []).map((a) => a.name));
                    const free = (l.modifiers || []).filter((m) => !paid.has(m));
                    return free.length > 0 && <div className="demo-small">{free.join(' · ')}</div>;
                  })()}
                  {l.notes && <div className="demo-small">Note: {l.notes}</div>}
                </li>
              ))}
            </ul>
          )}

          {lines.length > 0 && (
            <div className="demo-ticket-totals">
              <div className="demo-menu-row"><span>Subtotal</span><span>{money(order.subtotal)}</span></div>
              <div className="demo-menu-row"><span>Tax</span><span>{money(order.tax)}</span></div>
              <div className="demo-menu-row demo-total"><span>Total</span><span>{money(order.total)}</span></div>
              {quote && !quote.error && quote.total === order.total && quote.totalsMatch && (
                <div className="demo-sq-check" title="Square priced this exact cart and got the same total">
                  ✓ Square agrees · {money(quote.total)}
                </div>
              )}
              {quote && !quote.error && quote.total !== order.total && (
                <div className="demo-sq-check is-off">Square total {money(quote.total)}</div>
              )}
            </div>
          )}

          {confirmed && (
            <div className="demo-ticket-sent">
              ✓ Sent to kitchen
              {pickupTime && (
                <div className="demo-small">
                  Pickup around {new Date(pickupTime).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                </div>
              )}
              {pos && pos.orderId && (
                <div className="demo-ticket-pos">
                  ✓ Sent to Square POS{pos.paid ? ' · paid (test card)' : ''}
                  <div className="demo-small">Square order …{String(pos.orderId).slice(-8)}</div>
                </div>
              )}
              {pos && pos.error && (
                <div className="demo-ticket-pos is-error">POS not reached. The kitchen still has your order.</div>
              )}
            </div>
          )}

          <button className="demo-link-button" onClick={onNewOrder}>Start a new order</button>
        </div>
      )}
    </aside>
  );
}
