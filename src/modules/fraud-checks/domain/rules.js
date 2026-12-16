export function firstRefusal({ account, amount, paidToday, limits, attemptsLast60s, maximumAttempts }) {
  if (account.blocked) return { reasonCode: 'ACCOUNT_BLOCKED', message: 'The account is blocked for payments.' };
  if (amount.compare(limits.minimum) < 0 || amount.compare(limits.maximum) > 0) {
    return { reasonCode: 'SINGLE_PAYMENT_LIMIT', message: 'The amount is outside the single payment limits.' };
  }
  if (paidToday.add(amount).compare(limits.daily) > 0) {
    return { reasonCode: 'DAILY_LIMIT', message: 'The payment would exceed your daily limit.' };
  }
  if (attemptsLast60s > maximumAttempts) return { reasonCode: 'VELOCITY_LIMIT', message: 'Too many payment attempts. Try again later.' };
  return null;
}
