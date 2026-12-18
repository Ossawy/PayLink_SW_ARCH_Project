import { randomUUID } from 'node:crypto';
import { CHANNEL } from '../domain/templates.js';

export class NotificationDeliveryError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'NotificationDeliveryError';
    this.code = code;
  }
}

class SimulatedChannel {
  constructor(channel, failureCode, providerName, { failing = false } = {}) {
    this.channel = channel;
    this.failureCode = failureCode;
    this.providerName = providerName;
    this.failing = failing;
    this.deliveries = [];
  }

  async send(message) {
    if (this.failing) {
      throw new NotificationDeliveryError(this.failureCode, `${this.providerName} provider is unavailable.`);
    }
    const providerReference = `sim-${this.channel.toLowerCase()}-${randomUUID()}`;
    this.deliveries.push({ ...message, providerReference });
    return { providerReference };
  }
}

export class SimulatedSmsSender extends SimulatedChannel {
  constructor(options) {
    super(CHANNEL.SMS, 'SMS_PROVIDER_DOWN', 'Simulated SMS', options);
  }
}

export class SimulatedEmailSender extends SimulatedChannel {
  constructor(options) {
    super(CHANNEL.EMAIL, 'EMAIL_PROVIDER_DOWN', 'Simulated email', options);
  }
}

export class SimulatedPushSender extends SimulatedChannel {
  constructor(options) {
    super(CHANNEL.PUSH, 'PUSH_PROVIDER_DOWN', 'Simulated push', options);
  }
}

/** One outbound interface for SMS, email and push. */
export class NotificationGateway {
  constructor(senders) {
    this.senders = new Map(senders.map((sender) => [sender.channel, sender]));
  }

  async send(channel, message) {
    const sender = this.senders.get(channel);
    if (!sender) throw new NotificationDeliveryError('UNSUPPORTED_CHANNEL', `Unsupported notification channel: ${channel}`);
    return sender.send(message);
  }
}

export function createNotificationGateway(environment = process.env) {
  const failing = new Set(
    String(environment.SIMULATED_NOTIFICATION_FAILURES ?? '')
      .split(',').map((name) => name.trim().toUpperCase()).filter(Boolean),
  );
  return new NotificationGateway([
    new SimulatedSmsSender({ failing: failing.has('SMS') }),
    new SimulatedEmailSender({ failing: failing.has('EMAIL') }),
    new SimulatedPushSender({ failing: failing.has('PUSH') }),
  ]);
}
