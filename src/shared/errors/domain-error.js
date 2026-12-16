/**
 * An expected failure that the user can understand, for example "not enough money".
 * Business code throws it without knowing anything about HTTP. The error filter turns the
 * kind into a status code.
 */
export const ERROR_KINDS = Object.freeze({
  INVALID: 'Invalid', // the request is wrong
  UNAUTHORIZED: 'Unauthorized', // not logged in
  FORBIDDEN: 'Forbidden', // logged in, but not allowed
  NOT_FOUND: 'NotFound',
  CONFLICT: 'Conflict', // clashes with something that already exists
  RULE_VIOLATION: 'RuleViolation', // the request is valid, but a business rule refuses it
  UNAVAILABLE: 'Unavailable', // an outside system, such as a biller, does not answer
});

export class DomainError extends Error {
  /**
   * @param {string} kind one of ERROR_KINDS
   * @param {string} code stable name for programs, such as INSUFFICIENT_FUNDS
   * @param {string} message text that is safe to show to the user
   * @param {object} [details] extra safe information, such as the wrong fields
   */
  constructor(kind, code, message, details) {
    if (!Object.values(ERROR_KINDS).includes(kind)) {
      throw new TypeError(`Unknown error kind: ${kind}`);
    }
    super(message);
    this.name = 'DomainError';
    this.kind = kind;
    this.code = code;
    this.details = details;
  }
}
