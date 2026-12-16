/**
 * The interfaces between modules. A module may only use another module through these.
 *
 * Each constant is the NestJS token for one interface:
 *   the owner provides it:  { provide: WALLET_PORT, useClass: WalletService }
 *   the user asks for it:   @Dependencies(WALLET_PORT)
 * TransactionRunner is the one exception. It is a real class, so use the class as its token.
 *
 * - Every method returns a Promise.
 * - A method that takes tx must run all its SQL on tx. It then commits or rolls back
 *   together with the caller's work. Get tx from TransactionRunner.run(work).
 * - Expected failures are thrown as DomainError. Its code is written as "Throws" below.
 * - Changing this file needs approval from all three team members.
 *
 * @typedef {import('pg').PoolClient} Tx
 * @typedef {import('../money/money.js').Money} Money
 * @typedef {import('./data-shapes.js').BillDetails} BillDetails
 * @typedef {import('./data-shapes.js').BillerOutcome} BillerOutcome
 * @typedef {import('./events.js').EventEnvelope} EventEnvelope
 */

export const ACCOUNTS_PORT = 'AccountsPort';
export const WALLET_PORT = 'WalletPort';
export const CATALOG_PORT = 'CatalogPort';
export const FEES_PORT = 'FeesPort';
export const FRAUD_PORT = 'FraudPort';
export const AUDIT_PORT = 'AuditPort';
export const PAYMENT_OUTCOME_PORT = 'PaymentOutcomePort';
export const PAYMENT_QUERY_PORT = 'PaymentQueryPort';
export const EVENT_PUBLISHER = 'EventPublisher';

// ---------------------------------------------------------------- Hamza builds these

/**
 * @typedef {object} TransactionRunner Class in src/shared/database/transaction-runner.js.
 * @property {(work: (tx: Tx) => Promise<any>) => Promise<any>} run
 *   Commits when work succeeds, and rolls back when it throws.
 */

/**
 * @typedef {object} Account
 * @property {string} id
 * @property {'Customer'|'Agent'|'Administrator'|'Support'} role
 * @property {'Basic'|'Verified'} verificationLevel
 * @property {string|null} walletId null for administrators and support
 * @property {boolean} manualBlocked blocked by support
 * @property {Date|null} blockedUntil temporary block by the fraud checks
 * @property {boolean} blocked true when either block is active now
 */

/**
 * @typedef {object} Contact
 * @property {string|null} phoneNumber
 * @property {string|null} email
 */

/**
 * @typedef {object} AccountsPort
 * @property {(tx: Tx, id: string, options?: { lock?: boolean }) => Promise<Account|null>} getAccount
 *   With lock: true, other payments of this account wait until tx ends. Null when it does not exist.
 * @property {(tx: Tx, id: string, until: Date, reason: string) => Promise<Account>} blockTemporarily
 *   Never shortens an existing block.
 * @property {(id: string) => Promise<Contact|null>} getContact Null when the account does not exist.
 */

/**
 * @typedef {object} WalletMovement
 * @property {string} paymentId
 * @property {string} walletId
 * @property {Money} amount bill plus fee for a hold, capture or release
 * @property {string} reason
 */

/**
 * @typedef {object} WalletPort
 *   Each method returns the ledger entry it wrote. Calling it again for the same payment
 *   must not move money twice. It returns the first entry.
 * @property {(tx: Tx, movement: WalletMovement) => Promise<{ ledgerEntryId: string }>} hold
 *   Throws INSUFFICIENT_FUNDS before it writes anything, so tx can still save the rejection.
 * @property {(tx: Tx, movement: WalletMovement) => Promise<{ ledgerEntryId: string }>} capture
 *   Takes the held money after success. Throws HOLD_NOT_ACTIVE if it was released or never held.
 * @property {(tx: Tx, movement: WalletMovement) => Promise<{ ledgerEntryId: string }>} release
 *   Returns the held money after a failure. Throws HOLD_NOT_ACTIVE if it was captured or never held.
 * @property {(tx: Tx, movement: WalletMovement) => Promise<{ ledgerEntryId: string }>} creditCommission
 *   walletId is the agent's wallet.
 */

/**
 * @typedef {object} Biller
 * @property {string} id
 * @property {string} code
 * @property {string} name
 * @property {string} adapterCode one of ADAPTER_CODE
 * @property {boolean} active
 */

/**
 * @typedef {object} ActiveService
 * @property {string} id
 * @property {string} name
 * @property {string} categoryId
 * @property {Biller} biller
 * @property {string[]} requiredInputFields such as ['meterNumber']
 * @property {Money|null} minAmount
 * @property {Money|null} maxAmount
 */

/**
 * @typedef {object} CatalogPort
 * @property {(serviceId: string) => Promise<ActiveService>} getActiveService
 *   Throws SERVICE_NOT_AVAILABLE when the service or its biller is missing or inactive.
 * @property {(billerId: string) => Promise<Biller>} getBiller
 *   Also returns inactive billers, for old payments. Throws BILLER_NOT_FOUND.
 */

/**
 * @typedef {object} FeeQuote Payments save every field, to prove later which rule was used.
 * @property {Money} serviceFee zero during a promotion
 * @property {string} feeRuleId
 * @property {string} feeRuleVersion
 * @property {string|null} promotionId
 */

/**
 * @typedef {object} PaymentFinancials
 * @property {string} paymentId
 * @property {Money} grossFeeIncome the full service fee
 * @property {Money} commissionExpense zero without an agent
 * @property {string|null} commissionLedgerEntryId from WalletPort.creditCommission
 */

/**
 * @typedef {object} FeesPort
 * @property {(input: { categoryId: string, billerId: string, amount: Money, at: Date }) => Promise<FeeQuote>} quote
 *   amount is the bill without the fee.
 * @property {(fee: Money) => Promise<{ amount: Money, policyVersion: string }>} commissionFor
 * @property {(tx: Tx, data: PaymentFinancials) => Promise<void>} recordFinancials
 */

/**
 * @typedef {object} FraudCheckInput
 * @property {Account} account read with lock: true
 * @property {Money} amount the bill without the fee
 * @property {Money} paidToday bills already counted since midnight in Cairo, without this one
 * @property {number} attemptsLast60s new attempts in the last 60 seconds, including this one
 * @property {Date} now
 */

/**
 * @typedef {object} FraudPort
 * @property {(tx: Tx, input: FraudCheckInput) => Promise<{ approved: boolean, reasonCode: string|null, message: string|null }>} evaluate
 *   A refusal is a normal result, not an error. Evaluate may also block the account on tx,
 *   so commit tx after a refusal. A rollback would remove the block.
 */

/**
 * @typedef {object} AuditRecord
 * @property {string} actorId the account ID. For actorType System, the name of the job
 * @property {'Customer'|'Agent'|'Administrator'|'Support'|'System'} actorType
 * @property {string} action such as 'PaymentCompleted'
 * @property {string} entityType such as 'Payment'
 * @property {string} entityReference
 * @property {string} reason
 * @property {object} [details] no passwords, tokens or personal data
 */

/**
 * @typedef {object} AuditPort
 * @property {(tx: Tx, entry: AuditRecord) => Promise<void>} record
 */

// ---------------------------------------------------------------- Beshoy builds these

/**
 * @typedef {object} BillerPaymentRequest
 * @property {string} paymentReference the biller must see the same reference on every call
 * @property {string} accountReference
 * @property {Money} billAmount never includes PayLink's fee
 * @property {string} [billerInquiryReference]
 */

/**
 * @typedef {object} BillerGateway One adapter for each biller. Get it from the adapter factory.
 *   Call it outside database transactions, because a biller can be slow.
 * @property {(request: { inputs: Object<string, string>, amount?: Money }) => Promise<BillDetails>} inquire
 *   Throws BILL_NOT_FOUND, or BILLER_UNAVAILABLE when there is no usable answer.
 * @property {(request: BillerPaymentRequest) => Promise<BillerOutcome>} submitPayment
 *   Never throws for a timeout or a broken answer. It returns Indeterminate.
 * @property {(request: { paymentReference: string, billerReference?: string }) => Promise<BillerOutcome>} queryStatus
 *   Only asks. It must never send the payment again.
 */

/**
 * @typedef {object} OutcomeReport
 * @property {string} paymentReference
 * @property {BillerOutcome} outcome
 * @property {'StatusQuery'|'Callback'|'Settlement'} source
 * @property {string} evidenceId ID of the retry, callback or settlement record
 */

/**
 * @typedef {object} PaymentOutcomePort
 * @property {(report: OutcomeReport) => Promise<{ applied: boolean, status: string, ignoredReason: string|null }>} applyOutcome
 *   Opens its own transaction. A finished payment never changes: applied is then false.
 *   Throws PAYMENT_NOT_FOUND.
 */

/**
 * @typedef {object} PaymentSummary
 * @property {string} id
 * @property {string} reference
 * @property {string} customerId
 * @property {string} billerId
 * @property {string} status one of PAYMENT_STATUS
 * @property {Money} billAmount
 * @property {string|null} billerReference
 * @property {Date} createdAt
 * @property {Date|null} completedAt
 */

/**
 * @typedef {object} PaymentQueryPort
 * @property {(billerId: string, date: string) => Promise<PaymentSummary[]>} findForReconciliation
 *   All payments created on that Cairo day, YYYY-MM-DD, in any status.
 * @property {(reference: string) => Promise<PaymentSummary|null>} getByReference
 */

// ---------------------------------------------------------------- Ahmed Ali builds this

/**
 * @typedef {object} EventPublisher
 * @property {(tx: Tx, event: EventEnvelope) => Promise<void>} publish
 *   Build the event with createEvent. It is sent only if tx commits.
 */
