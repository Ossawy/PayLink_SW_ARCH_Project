export function isPaymentBlocked({ manualBlocked, blockedUntil }, now = new Date()) {
  return manualBlocked || (blockedUntil !== null && blockedUntil > now);
}
