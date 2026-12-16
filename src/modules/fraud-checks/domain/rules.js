const rules = [
  [({ account }) => account.blocked, 'ACCOUNT_BLOCKED', 'The account is blocked for payments.'],
  [({ amount, limits }) => amount.compare(limits.minimum) < 0 || amount.compare(limits.maximum) > 0,
    'SINGLE_PAYMENT_LIMIT', 'The amount is outside the single payment limits.'],
  [({ amount, paidToday, limits }) => paidToday.add(amount).compare(limits.daily) > 0,
    'DAILY_LIMIT', 'The payment would exceed your daily limit.'],
  [({ attemptsLast60s, maximumAttempts }) => attemptsLast60s > maximumAttempts,
    'VELOCITY_LIMIT', 'Too many payment attempts. Try again later.'],
];

export function firstRefusal(input) {
  const rule = rules.find(([rejects]) => rejects(input));
  return rule ? { reasonCode: rule[1], message: rule[2] } : null;
}
