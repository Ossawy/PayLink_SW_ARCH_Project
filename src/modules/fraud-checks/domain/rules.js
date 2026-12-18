export const VELOCITY_MESSAGE = 'Too many payment attempts. Try again later.';

export function exceedsVelocity({ attemptsLast60s, maximumAttempts }) {
  return attemptsLast60s > maximumAttempts;
}

const rules = [
  [({ account }) => account.blocked, 'ACCOUNT_BLOCKED', 'The account is blocked for payments.'],
  [({ amount, limits }) => amount.compare(limits.minimum) < 0 || amount.compare(limits.maximum) > 0,
    'SINGLE_PAYMENT_LIMIT', 'The amount is outside the single payment limits.'],
  [({ amount, paidToday, limits }) => paidToday.add(amount).compare(limits.daily) > 0,
    'DAILY_LIMIT', 'The payment would exceed your daily limit.'],
  [exceedsVelocity, 'VELOCITY_LIMIT', VELOCITY_MESSAGE],
];

export function firstRefusal(input) {
  const rule = rules.find(([rejects]) => rejects(input));
  return rule ? { reasonCode: rule[1], message: rule[2] } : null;
}
