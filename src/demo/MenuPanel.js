// "Menu" button that opens a pop-over menu from GET /api/demo/menu.
// Tapping "Order" on an item sends "I'd like the <item>." to Arwin.
import React, { useEffect, useMemo, useState } from 'react';

const money = (cents) => `$${(cents / 100).toFixed(2)}`;

export default function MenuPanel({ api, onPick, disabled }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!api) return;
    fetch(`${api}/menu`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((data) => setItems(data.items || []))
      .catch(() => setError('Menu is unavailable right now.'));
  }, [api]);

  const byCategory = useMemo(() => {
    const groups = {};
    items.forEach((item) => {
      const key = item.category || 'Menu';
      (groups[key] = groups[key] || []).push(item);
    });
    return Object.entries(groups);
  }, [items]);

  return (
    <>
      <button className="demo-menu-button" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        {open ? 'Close menu' : 'Menu'}
      </button>

      {open && (
        <div className="demo-menu" role="dialog" aria-label="Harbor Street Tavern menu">
          <div className="demo-menu-header">
            <h2>Harbor Street Tavern</h2>
            <p>Tap an item or just tell Arwin what you'd like.</p>
          </div>
          {error && <p className="demo-muted">{error}</p>}
          {byCategory.map(([category, list]) => (
            <section key={category}>
              <h3>{category}</h3>
              {list.map((item) => (
                <div className="demo-menu-item" key={item.itemId}>
                  <div className="demo-menu-row">
                    <span className="demo-menu-name">{item.name}</span>
                    <span className="demo-menu-price">{money(item.price)}</span>
                  </div>
                  {item.description && <p className="demo-muted">{item.description}</p>}
                  {(item.modifierGroups || []).filter((g) => g.required).length > 0 && (
                    <p className="demo-small">
                      Choose: {(item.modifierGroups || []).filter((g) => g.required).map((g) => g.name).join(', ')}
                    </p>
                  )}
                  {item.allergens && item.allergens.length > 0 && (
                    <p className="demo-small">Contains: {item.allergens.join(', ')}</p>
                  )}
                  <button
                    className="demo-link-button"
                    disabled={disabled}
                    onClick={() => { onPick(item.name); setOpen(false); }}
                  >
                    Order
                  </button>
                </div>
              ))}
            </section>
          ))}
        </div>
      )}
    </>
  );
}
