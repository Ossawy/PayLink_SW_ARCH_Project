export const CHANNEL = Object.freeze({
  SMS: 'SMS',
  EMAIL: 'Email',
  PUSH: 'Push',
});

export const NOTIFICATION_EVENT = Object.freeze({
  PAYMENT_COMPLETED: 'PaymentCompleted',
  PAYMENT_FAILED: 'PaymentFailed',
});

export const PAYMENT_OUTCOME_CHANNELS = Object.freeze([CHANNEL.SMS, CHANNEL.PUSH]);

const CHANNELS = new Set(Object.values(CHANNEL));
const EVENT_TYPES = new Set(Object.values(NOTIFICATION_EVENT));

function requiredText(payload, field) {
  const value = payload?.[field];
  if (typeof value !== 'string' || !value.trim()) throw new TypeError('Invalid notification payload');
  return value.trim();
}

function eventLabel(eventType) {
  return eventType === NOTIFICATION_EVENT.PAYMENT_COMPLETED ? 'payment_completed' : 'payment_failed';
}

function completedTexts(channel, payload) {
  const { reference, billerName: biller, billAmount, serviceFee, totalAmount } = payload;
  if (channel === CHANNEL.EMAIL) {
    return {
      subject: `PayLink payment ${reference} completed`,
      content: `Your payment ${reference} to ${biller} is complete. Bill: ${billAmount} EGP. Service fee: ${serviceFee} EGP. Total paid: ${totalAmount} EGP.`,
    };
  }
  if (channel === CHANNEL.PUSH) {
    return { subject: 'Payment completed', content: `Payment ${reference} to ${biller} completed. Total ${totalAmount} EGP.` };
  }
  return {
    subject: null,
    content: `PayLink: payment ${reference} completed. ${biller} bill ${billAmount} EGP paid; service fee ${serviceFee} EGP; total ${totalAmount} EGP.`,
  };
}

function failedTexts(channel, payload) {
  const { reference, billerName: biller, totalAmount, customerMessage } = payload;
  if (channel === CHANNEL.EMAIL) {
    return {
      subject: `PayLink payment ${reference} failed`,
      content: `Your payment ${reference} to ${biller} failed. ${customerMessage} Amount returned to your wallet: ${totalAmount} EGP.`,
    };
  }
  if (channel === CHANNEL.PUSH) {
    return { subject: 'Payment failed', content: `Payment ${reference} to ${biller} failed. ${customerMessage}` };
  }
  return {
    subject: null,
    content: `PayLink: payment ${reference} failed. ${customerMessage} ${totalAmount} EGP was returned to your wallet.`,
  };
}

/** Renders one stored message for a final payment result. */
export function renderNotification({ eventType, channel, payload }) {
  if (!EVENT_TYPES.has(eventType)) throw new TypeError(`Unknown notification event type: ${eventType}`);
  if (!CHANNELS.has(channel)) throw new TypeError(`Unknown notification channel: ${channel}`);
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new TypeError('Invalid notification payload');
  }

  const reference = requiredText(payload, 'reference');
  const billerName = requiredText(payload, 'billerName');
  const billAmount = requiredText(payload, 'billAmount');
  const serviceFee = requiredText(payload, 'serviceFee');
  const totalAmount = requiredText(payload, 'totalAmount');
  const safePayload = { reference, billerName, billAmount, serviceFee, totalAmount };
  if (eventType === NOTIFICATION_EVENT.PAYMENT_FAILED) {
    safePayload.customerMessage = requiredText(payload, 'customerMessage');
  }

  const texts = eventType === NOTIFICATION_EVENT.PAYMENT_COMPLETED
    ? completedTexts(channel, safePayload)
    : failedTexts(channel, safePayload);
  return {
    templateKey: `${eventLabel(eventType)}_${channel.toLowerCase()}`,
    renderedSubject: texts.subject,
    messageContent: texts.content,
  };
}

/** Maps an event-bus type to the stored notification event label, or null when not final. */
export function notificationEventType(eventType) {
  if (eventType === 'payment.completed') return NOTIFICATION_EVENT.PAYMENT_COMPLETED;
  if (eventType === 'payment.failed') return NOTIFICATION_EVENT.PAYMENT_FAILED;
  return null;
}
