import { describe, expect, test } from '@jest/globals';
import { CHANNEL } from '../domain/templates.js';
import {
  createNotificationGateway, NotificationDeliveryError, SimulatedEmailSender, SimulatedPushSender, SimulatedSmsSender,
} from './simulated-channels.js';

const message = {
  notificationId: 'notification-1',
  destinationRef: '+201000000000',
  subject: 'PayLink',
  content: 'Payment PL-1 completed.',
};

describe('simulated notification channels', () => {
  test.each([
    [SimulatedSmsSender, CHANNEL.SMS, 'sim-sms-'],
    [SimulatedEmailSender, CHANNEL.EMAIL, 'sim-email-'],
    [SimulatedPushSender, CHANNEL.PUSH, 'sim-push-'],
  ])('%p sends through the same send interface', async (Sender, channel, prefix) => {
    const sender = new Sender();

    expect(sender.channel).toBe(channel);
    const result = await sender.send(message);

    expect(result.providerReference).toMatch(new RegExp(`^${prefix}`));
    expect(sender.deliveries).toEqual([expect.objectContaining({
      notificationId: 'notification-1', destinationRef: '+201000000000', content: 'Payment PL-1 completed.',
    })]);
  });

  test('the failure switch rejects with a clear provider reason', async () => {
    const sender = new SimulatedSmsSender({ failing: true });

    await expect(sender.send(message)).rejects.toBeInstanceOf(NotificationDeliveryError);
    await expect(sender.send(message)).rejects.toMatchObject({
      code: 'SMS_PROVIDER_DOWN', message: 'Simulated SMS provider is unavailable.',
    });
    expect(sender.deliveries).toEqual([]);
  });

  test('one gateway sends to every channel and refuses unknown channels', async () => {
    const gateway = createNotificationGateway({});
    const sms = await gateway.send(CHANNEL.SMS, message);
    const email = await gateway.send(CHANNEL.EMAIL, message);
    const push = await gateway.send(CHANNEL.PUSH, message);

    expect([sms.providerReference, email.providerReference, push.providerReference])
      .toEqual([expect.stringMatching(/^sim-sms-/), expect.stringMatching(/^sim-email-/), expect.stringMatching(/^sim-push-/)]);
    await expect(gateway.send('Fax', message)).rejects.toMatchObject({ code: 'UNSUPPORTED_CHANNEL' });
  });

  test('configuration turns individual channels off for the provider outage test', async () => {
    const gateway = createNotificationGateway({ SIMULATED_NOTIFICATION_FAILURES: 'SMS, Email' });

    await expect(gateway.send(CHANNEL.SMS, message)).rejects.toMatchObject({ code: 'SMS_PROVIDER_DOWN' });
    await expect(gateway.send(CHANNEL.EMAIL, message)).rejects.toMatchObject({ code: 'EMAIL_PROVIDER_DOWN' });
    await expect(gateway.send(CHANNEL.PUSH, message)).resolves.toMatchObject({ providerReference: expect.stringMatching(/^sim-push-/) });
  });
});
