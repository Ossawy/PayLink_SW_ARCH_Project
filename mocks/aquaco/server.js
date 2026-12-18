import { createServer } from 'node:http';
import { setTimeout as wait } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

/**
 * A fake water company for development and tests. SOAP-style XML endpoints:
 *   POST /soap/inquiry   <AquaInquiryRequest><accountNumber>..</accountNumber></AquaInquiryRequest>
 *   POST /soap/payment   <AquaPaymentRequest><paymentReference>..</paymentReference>
 *                          <accountNumber>..</accountNumber><amount>..</amount></AquaPaymentRequest>
 *   POST /soap/status    <AquaStatusRequest><paymentReference>..</paymentReference></AquaStatusRequest>
 *
 * Change its behaviour with POST /control { "mode": "...", "delayMs": 0 }:
 *   normal, slow (waits delayMs), refuse, broken (not XML), down (closes the connection).
 * Answers normally take about 2.5 seconds; tests pass delayMs: 0.
 *
 * Account 12345678 owes 420.00 EGP; 404 does not exist. Payments above the bill are refused.
 */
const BILL_AMOUNT = '420.00';
const ERROR_CODES = {
  'AQ-ACCOUNT-NOT-FOUND': 'ACCOUNT NOT FOUND',
  'AQ-AMOUNT-ABOVE-BILL': 'AMOUNT ABOVE THE WATER BILL',
  'AQ-ALREADY-PAID': 'THIS WATER BILL IS ALREADY PAID',
  'AQ-ACCOUNT-BLOCKED': 'ACCOUNT BLOCKED BY THE WATER COMPANY',
};

function escapeXml(value) {
  return String(value ?? '').replace(/[<>&'"]/g, (char) => ({
    '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;',
  }[char]));
}

function tag(xml, name) {
  const match = new RegExp(`<${name}>([^<]*)</${name}>`).exec(xml);
  return match?.[1]?.trim();
}

function responseXml(root, fields) {
  const body = Object.entries(fields)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `<${key}>${escapeXml(value)}</${key}>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?><${root}>${body}</${root}>`;
}

export function createAquaCoMock({ delayMs = 2500 } = {}) {
  const payments = new Map();
  let successfulPayments = 0;
  let mode = 'normal';
  let answerDelayMs = delayMs;

  function bill(accountNumber) {
    if (accountNumber === '404') {
      return responseXml('AquaInquiryResponse', {
        status: 'ERROR', errorCode: 'AQ-ACCOUNT-NOT-FOUND', errorText: ERROR_CODES['AQ-ACCOUNT-NOT-FOUND'],
      });
    }
    return responseXml('AquaInquiryResponse', {
      status: 'OK', accountNumber, billAmount: BILL_AMOUNT, customerName: 'Omar Hassan',
    });
  }

  function pay({ paymentReference, accountNumber, amount }) {
    const stored = payments.get(paymentReference);
    if (stored) return stored.xml;
    const existing = [...payments.values()]
      .find((payment) => payment.succeeded && payment.accountNumber === accountNumber);
    if (existing) {
      return responseXml('AquaPaymentResponse', {
        status: 'REFUSED', paymentReference,
        errorCode: 'AQ-ALREADY-PAID', errorText: ERROR_CODES['AQ-ALREADY-PAID'],
      });
    }
    if (accountNumber === '404') {
      return responseXml('AquaPaymentResponse', {
        status: 'REFUSED', paymentReference,
        errorCode: 'AQ-ACCOUNT-NOT-FOUND', errorText: ERROR_CODES['AQ-ACCOUNT-NOT-FOUND'],
      });
    }
    if (Number(amount) > Number(BILL_AMOUNT)) {
      return responseXml('AquaPaymentResponse', {
        status: 'REFUSED', paymentReference,
        errorCode: 'AQ-AMOUNT-ABOVE-BILL', errorText: ERROR_CODES['AQ-AMOUNT-ABOVE-BILL'],
      });
    }
    const succeeded = mode !== 'refuse';
    const xml = succeeded
      ? responseXml('AquaPaymentResponse', {
        status: 'PAID', paymentReference, receiptNumber: `AQ-${successfulPayments + 1}`, billAmount: BILL_AMOUNT,
      })
      : responseXml('AquaPaymentResponse', {
        status: 'REFUSED', paymentReference,
        errorCode: 'AQ-ACCOUNT-BLOCKED', errorText: ERROR_CODES['AQ-ACCOUNT-BLOCKED'],
      });
    if (succeeded) successfulPayments += 1;
    payments.set(paymentReference, { accountNumber, xml, succeeded });
    return xml;
  }

  function status(paymentReference) {
    const payment = payments.get(paymentReference);
    if (!payment) {
      return responseXml('AquaStatusResponse', {
        status: 'NOT_FOUND', paymentReference,
        errorCode: 'AQ-PAYMENT-NOT-FOUND', errorText: 'PAYMENT NOT FOUND',
      });
    }
    return payment.xml.replace('<AquaPaymentResponse>', '<AquaStatusResponse>')
      .replace('</AquaPaymentResponse>', '</AquaStatusResponse>');
  }

  async function readText(request) {
    let text = '';
    for await (const chunk of request) text += chunk;
    return text;
  }

  return createServer(async (request, response) => {
    const body = await readText(request);
    const send = (statusCode, text, type = 'application/xml; charset=utf-8') => response
      .writeHead(statusCode, { 'content-type': type }).end(text);

    if (request.url === '/control' && request.method === 'POST') {
      const settings = JSON.parse(body || '{}');
      mode = settings.mode ?? mode;
      answerDelayMs = settings.delayMs ?? answerDelayMs;
      return send(200, JSON.stringify({ mode, delayMs: answerDelayMs }), 'application/json');
    }
    if (mode === 'down') return request.socket.destroy();

    let answer = responseXml('AquaResponse', {
      status: 'ERROR', errorCode: 'AQ-UNKNOWN-PATH', errorText: 'UNKNOWN OPERATION',
    });
    let statusCode = 200;
    if (request.method === 'POST') {
      if (request.url === '/soap/inquiry') answer = bill(tag(body, 'accountNumber'));
      if (request.url === '/soap/payment') {
        answer = pay({
          paymentReference: tag(body, 'paymentReference'),
          accountNumber: tag(body, 'accountNumber'),
          amount: tag(body, 'amount'),
        });
      }
      if (request.url === '/soap/status') answer = status(tag(body, 'paymentReference'));
    } else {
      statusCode = 404;
    }

    if (answerDelayMs > 0) await wait(answerDelayMs);
    if (mode === 'broken') return send(200, '<html><body>Maintenance</body></html>');
    return send(statusCode, answer);
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const port = Number(process.env.AQUACO_PORT ?? 4002);
  createAquaCoMock().listen(port, () => console.log(`AquaCo mock listens on port ${port}`));
}
