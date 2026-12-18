const pendingByTransaction = new WeakMap();

/**
 * Keeps work for a transaction client until it commits. A rollback throws the work away.
 * The client is used as a key, so callers do not need to change their transaction code.
 */
export function afterCommit(tx, callback) {
  if (!tx || typeof tx !== 'object') throw new TypeError('A transaction client is required');
  if (typeof callback !== 'function') throw new TypeError('An after-commit callback must be a function');
  const pending = pendingByTransaction.get(tx) ?? [];
  pending.push(callback);
  pendingByTransaction.set(tx, pending);
}

export function clearAfterCommit(tx) {
  pendingByTransaction.delete(tx);
}

/** Runs saved work after release. Subscriber failures are already contained by the event bus. */
export async function runAfterCommit(tx) {
  const pending = pendingByTransaction.get(tx);
  pendingByTransaction.delete(tx);
  if (!pending) return;
  for (const callback of pending) {
    try {
      await callback();
    } catch {
      // An after-commit side effect must never turn a committed transaction into a failure.
    }
  }
}
