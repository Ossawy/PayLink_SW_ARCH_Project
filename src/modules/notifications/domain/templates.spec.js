import { describe, expect, test } from '@jest/globals';
import { CHANNEL, NOTIFICATION_EVENT, renderNotification } from './templates.js';

const completedPayload = {
  paymentId: 'payment-1',
  reference: 'PL-TOPUP-1',
  customerId: 'customer-1',
  billerName: 'ElectroCo',
  billAmount: '350.00',
  serviceFee: '2.50',
  totalAmount: '352.50',
};

const failedPayload = {
  ...completedPayload,
  reasonCode: 'BILL_ALREADY_PAID',
  customerMessage: 'This bill is already paid.',
};

describe('payment notification templates', () => {
  test.each([
    [CHANNEL.SMS, 'payment_completed_sms', 'PL-TOPUP-1', 'ElectroCo', '352.50'],
    [CHANNEL.EMAIL, 'payment_completed_email', 'PL-TOPUP-1', 'ElectroCo', '352.50'],
    [CHANNEL.PUSH, 'payment_completed_push', 'PL-TOPUP-1', 'ElectroCo', '352.50'],
  ])('completed %s names the payment reference and amounts', (channel, key, reference, biller, total) => {
    const rendered = renderNotification({
      eventType: NOTIFICATION_EVENT.PAYMENT_COMPLETED, channel, payload: completedPayload,
    });

    expect(rendered.templateKey).toBe(key);
    expect(rendered.messageContent).toContain(reference);
    expect(rendered.messageContent).toContain(biller);
    expect(rendered.messageContent).toContain(total);
    if (channel === CHANNEL.EMAIL) expect(rendered.renderedSubject).toContain(reference);
  });

  test.each([
    [CHANNEL.SMS, 'payment_failed_sms'],
    [CHANNEL.EMAIL, 'payment_failed_email'],
    [CHANNEL.PUSH, 'payment_failed_push'],
  ])('failed %s includes the plain-language reason and reference', (channel, key) => {
    const rendered = renderNotification({
      eventType: NOTIFICATION_EVENT.PAYMENT_FAILED, channel, payload: failedPayload,
    });

    expect(rendered.templateKey).toBe(key);
    expect(rendered.messageContent).toContain('PL-TOPUP-1');
    expect(rendered.messageContent).toContain('This bill is already paid.');
    if (channel === CHANNEL.SMS) expect(rendered.messageContent).toContain('PayLink');
  });

  test('refuses unknown events, channels and incomplete payloads', () => {
    expect(() => renderNotification({
      eventType: 'PaymentUnknown', channel: CHANNEL.SMS, payload: completedPayload,
    })).toThrow('Unknown notification event type');
    expect(() => renderNotification({
      eventType: NOTIFICATION_EVENT.PAYMENT_COMPLETED, channel: 'Fax', payload: completedPayload,
    })).toThrow('Unknown notification channel');
    expect(() => renderNotification({
      eventType: NOTIFICATION_EVENT.PAYMENT_COMPLETED, channel: CHANNEL.SMS, payload: { reference: 'PL-1' },
    })).toThrow('Invalid notification payload');
    expect(() => renderNotification({
      eventType: NOTIFICATION_EVENT.PAYMENT_FAILED,
      channel: CHANNEL.SMS,
      payload: { ...failedPayload, customerMessage: '' },
    })).toThrow('Invalid notification payload');
  });
});
