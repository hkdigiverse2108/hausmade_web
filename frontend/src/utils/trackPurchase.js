// Meta Pixel Purchase helper.
//
// Fires the Purchase event at most once per order in a session AND attaches a
// stable `eventID` (the real order id). The `eventID` lets Meta deduplicate the
// browser pixel event against the server-side copy produced by the Conversions
// API Gateway. Before this, each order was counted ~3x in Meta (browser x2 +
// server) because no shared event_id existed to link them.
export function trackPurchaseOnce(eventId, data) {
  if (!eventId || typeof window === 'undefined' || typeof window.fbq !== 'function') return;
  try {
    const key = 'fb_purchase_' + eventId;
    if (sessionStorage.getItem(key)) return; // already tracked this order in this session
    sessionStorage.setItem(key, '1');
  } catch (e) {
    // sessionStorage may be unavailable (private mode); the eventID still
    // dedupes on Meta's side, so continue and fire the event.
  }
  window.fbq('track', 'Purchase', data, { eventID: String(eventId) });
}
