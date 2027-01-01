// Restaurant ordering demo page (/demo): Arwin as the takeout host for Harbor Street Tavern,
// a made-up restaurant. Uses the server's /api/demo routes, never the Cyrus /api/avatar ones.
import React, { useCallback, useEffect, useState } from 'react';
import App from '../App';
import MenuPanel from './MenuPanel';
import OrderTicket from './OrderTicket';
import SquareConsole from './SquareConsole';
import './demo.css';

export const DEMO_API =
  process.env.REACT_APP_DEMO_API ||
  (process.env.REACT_APP_ROUTER_API || '').replace(/\/api\/avatar\/?$/, '/api/demo');

// Audio files are served by the same server as the demo API.
const DEMO_BASE = process.env.REACT_APP_DEMO_BASE || DEMO_API.replace(/\/api\/demo\/?$/, '');

const STORAGE_KEY = 'demoConversationsId';

const GREETING =
  "Hi, welcome to Harbor Street Tavern! I'm Arwin, and I can take your takeout order. " +
  "Take a look at the menu, then tell me what you'd like.";

export default function DemoApp() {
  const [ticket, setTicket] = useState({ order: null, status: 'open', pickupTime: null, pos: null, quote: null });
  const [posCalls, setPosCalls] = useState([]);

  const onReply = useCallback((data) => {
    if (!data || !data.order) return;
    setTicket((prev) => ({
      order: data.order,
      status: data.status || prev.status,
      pickupTime: data.pickupTime || prev.pickupTime,
      pos: data.pos || prev.pos,
      quote: data.priceCheck ? null : prev.quote // cleared until the new Square price arrives
    }));
    // Square calls arrive with each reply that changed the cart (live price check)
    // and with the reply that confirms the order (when the server allows it).
    if (data.pos && Array.isArray(data.pos.calls) && data.pos.calls.length) {
      setPosCalls((prev) => [...prev, ...data.pos.calls].slice(-30));
    }

    // The cart changed: ask Square for a live price after the reply is already on screen,
    // so Square never slows Arwin down.
    if (data.priceCheck) {
      const id = localStorage.getItem(STORAGE_KEY);
      if (!id || !DEMO_API) return;
      fetch(`${DEMO_API}/price`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationsId: id })
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((res) => {
          if (!res || !res.posQuote) return;
          setTicket((prev) => ({ ...prev, quote: res.posQuote }));
          if (Array.isArray(res.posQuote.calls) && res.posQuote.calls.length) {
            setPosCalls((prev) => [...prev, ...res.posQuote.calls].slice(-30));
          }
        })
        .catch(() => {});
    }
  }, []);

  // Restore the ticket if the visitor reloads mid-order.
  useEffect(() => {
    const id = localStorage.getItem(STORAGE_KEY);
    if (!id || !DEMO_API) return;
    fetch(`${DEMO_API}/order/${encodeURIComponent(id)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(onReply)
      .catch(() => {});
  }, [onReply]);

  const startNewOrder = () => {
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  };

  const config = {
    api: DEMO_API,
    base: DEMO_BASE,
    storageKey: STORAGE_KEY,
    greeting: GREETING,
    background: '/images/demo/harbor-bg.jpg',
    shirtTexture: '/images/demo/tshirt_diffuseHarbor.png', // charcoal server shirt with tavern logo
    shirtNormal: '/images/tshirt_normal.webp',
    shirtRoughness: '/images/tshirt_roughness.webp',
    logoLarge: '/images/demo/harbor-logo.png',
    logoAlt: 'Harbor Street Tavern (demo restaurant)',
    consentText: 'To continue, please allow access to your microphone and confirm you consent to data collection for improving your experience.',
    consentLabel: 'I consent to microphone usage and data collection.',
    micStatus: 'Requesting...',
    welcomeTitle: 'Harbor Street Tavern · AI Takeout Host (Demo)',
    showLogo: true,
    sceneLogo: { image: '/images/demo/harbor-logo-plate.png', position: [-0.2, 1.8, 0], scale: [0.2, 0.06, 1] },
    backgroundCover: true,
    resetMessageAfterListen: true,
    onReply,
    renderOverlay: ({ sendText, speak }) => (
      <>
        <MenuPanel api={DEMO_API} onPick={(name) => sendText(`I'd like the ${name}.`)} disabled={speak} />
        <div className="demo-right-stack">
          <OrderTicket ticket={ticket} onNewOrder={startNewOrder} />
          <SquareConsole calls={posCalls} environment={(ticket.pos && ticket.pos.environment) || (ticket.quote && ticket.quote.environment)} />
        </div>
      </>
    ),
    // Shared bottom bar, tavern colors
    dockTheme: 'demo',
    dockPlaceholder: 'Type your order, phone or email…',
    dockNote: 'Demo · made-up restaurant · no real orders'
  };

  return <App config={config} />;
}
