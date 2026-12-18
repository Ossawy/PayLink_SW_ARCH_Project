/** FR-23 / BR-11: an initial attempt plus up to three retries, then Undelivered. */
export const MAX_RETRIES = 3;

/** After the initial failure, wait for the first configured delay before retry 1. */
export function initialFailurePlan({ delaysMs, now }) {
  return {
    status: 'Pending',
    retryCount: 0,
    nextRetryAt: new Date(now.getTime() + delaysMs[0]),
  };
}

/** Called after a retry attempt fails. retryCount is retries failed before this attempt. */
export function retryFailurePlan({ retryCount, delaysMs, now }) {
  const retriesMade = retryCount + 1;
  if (retriesMade >= MAX_RETRIES) {
    return { status: 'Undelivered', retryCount: MAX_RETRIES, nextRetryAt: null };
  }
  return {
    status: 'Pending',
    retryCount: retriesMade,
    nextRetryAt: new Date(now.getTime() + delaysMs[retriesMade]),
  };
}
