/**
 * Simulated NetCo overnight CSV batch processor.
 * Reads PayLink's daily payment batch CSV and emits the next-morning result CSV.
 */
export function processNetCoBatchCsv(batchCsv, { failAccounts = [], failReferences = [] } = {}) {
  const failedAccounts = new Set(failAccounts);
  const failedRefs = new Set(failReferences);
  const lines = batchCsv.replaceAll('\r\n', '\n').split('\n').map((line) => line.trim()).filter(Boolean);
  const output = ['paymentReference,billerReference,billAmount,outcome,reasonCode,reasonMessage'];

  let sequence = 0;
  for (let i = 1; i < lines.length; i += 1) {
    const [paymentReference, accountReference, billAmount] = lines[i].split(',').map((part) => part.trim());
    if (!paymentReference) continue;
    sequence += 1;
    const billerReference = `NETCO-${sequence}`;
    const refused = failedAccounts.has(accountReference) || failedRefs.has(paymentReference);
    if (refused) {
      output.push(`${paymentReference},${billerReference},${billAmount},Failed,NET-REFUSED,NetCo refused this internet account.`);
    } else {
      output.push(`${paymentReference},${billerReference},${billAmount},Paid,,`);
    }
  }

  return `${output.join('\n')}\n`;
}
