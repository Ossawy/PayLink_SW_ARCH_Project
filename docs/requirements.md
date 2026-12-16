# PayLink Requirements Document

## 1. Project Overview

PayLink is a digital bill payment platform that allows customers to pay electricity, water, internet, and mobile bills using a digital wallet.

The system supports customers, agents, administrators, and support staff. It provides wallet management, bill inquiries, payment processing, transaction tracking, and notifications.

The project uses NestJS, JavaScript, and PostgreSQL, following a modular monolith architecture with hexagonal design principles.

## 2. Problem Summary

Customers often use different platforms to pay their bills, making the process inconvenient and difficult to track.

PayLink solves this problem by providing one platform where customers can manage their wallets, check bills, view service fees, and make payments.

The system also focuses on preventing duplicate charges, protecting wallet balances, and handling failed, delayed, or asynchronous biller responses safely.

## 3. Project Scope

### 3.1 In Scope

#### A. User and Account Management

- Customer registration and basic account verification.
- Support for basic and verified account levels.
- Different daily payment limits based on account verification status.
- Agent, administrator, and support staff roles.

#### B. Wallet Management

- Display available and held wallet balances.
- Display wallet transaction history.
- Simulated wallet top-ups through card payments or agent cash deposits.
- Record every wallet balance change in a financial ledger.
- Use exact decimal data types for all monetary calculations.

##### C. Biller and Service Management

- Display available billers and their services.
- Support the required mock billers: ElectroCo, AquaCo, and TopUpNet.
- Support different biller communication formats and response behaviors.
- Allow administrators to add, edit, and disable billers.
- Keep biller-specific integration logic separate from core payment processing.

#### D. Bill Inquiry and Payment Processing

- Allow customers to select a service and enter the required account information.
- Retrieve bill details from the selected biller.
- Display the bill amount, service fee, and total amount before payment confirmation.
- Process payments using the customer's wallet.
- Support idempotency to prevent duplicate charges.
- Implement the defined payment lifecycle and state transitions.
- Hold wallet funds before contacting the biller.
- Release held funds when a payment is confirmed as failed.
- Handle timeouts, unknown payment outcomes, retries, and asynchronous callbacks.

#### E. Fees, Limits, and Commissions

- Apply configurable service fees for different biller categories.
- Support promotional fee rules.
- Enforce single-payment and daily payment limits.
- Calculate agent commissions.
- Credit agent commissions after successful payment completion.

#### F. Notifications and Support

- Notify customers about payment completion and failure.
- Retry failed SMS, push or email notifications.
- Allow support staff to search for payments using transaction references.
- Display transaction details and payment history.
- Support account blocking and unblocking where required.

#### G. Audit and Reconciliation

- Record financial transactions and administrative actions in audit logs.
- Prepare the foundation for reconciliation using settlement information.
- Identify discrepancies between PayLink payment records and biller settlement results.

#### H. Technical Foundation and Documentation

- Develop the application using NestJS and JavaScript.
- Use PostgreSQL as the relational database.
- Follow a modular monolith architecture with hexagonal design principles.
- Prepare Docker and Docker Compose configuration.
- Set up GitHub Actions for automated build, linting, testing, and coverage checks.
- Prepare system design diagrams and technical documentation.
- Define functional requirements, non-functional requirements, business rules, assumptions, and ambiguities.

### 3.2 Out of Scope

- Real payment gateway integration, including production Paymob integration.
- Processing actual card payments or transferring real money.
- Real banking integrations and bank withdrawals.
- Production identity verification and government database integration.
- Production SMS and email provider integrations.
- Mandatory NetCo daily CSV integration.
- Deploying the system to a production cloud environment.
- Splitting the application into independently deployed microservices.
- Advanced machine-learning-based fraud detection.
- Returning money after an optional FR-27 approval, pending TA clarification. Completed remains final.

### 3.3 Future Enhancements

- Integration with real payment gateways such as Paymob.
- Additional billers and service providers.
- Real SMS and email notification providers.
- More advanced fraud detection and monitoring.
- Event-driven processing for notifications and reconciliation.
- Production deployment and scalability improvements.

## 4. Stakeholders

Stakeholder       : What they do
Customer          : Registers, tops up wallet, checks and pays bills
Agent             : Helps customers pay bills and earns commission
Admin             : Manages billers, services, fees and limits
Support           : employee Searches payments and handles customer issues
Biller / Provider : Provides bill inquiries and processes payments
System            : Manages wallets, payments, notifications and audit records

## 5. Functional Requirements

 ID  |  Requirement                                     |                          Priority
FR-1    Customer registration with basic verification                               Must
FR-2    Upgrade customer to verified                                                Should
FR-3    View available/held balance and transaction history                         Must
FR-4    Top up wallet using simulated card or agent cash                            Must
FR-5    Record every balance change in the ledger                                   Must
FR-6    Admin manages billers and services                                          Must
FR-7    Customer views billers and required input fields                            Must
FR-8    Run bill inquiry and see amount, fee and total                              Must
FR-9    Pay a bill from wallet                                                      Must
FR-10   Idempotent repeated payment requests                                        Must
FR-11   Enforce valid payment state transitions                                     Must
FR-12   Hold funds before calling biller; release on failure                        Must
FR-13   Timeout becomes Unknown and is re-queried                                   Must
FR-14   Accept TopUpNet callbacks and ignore duplicates                             Must
FR-15   Support ElectroCo, AquaCo and TopUpNet                                      Must
FR-16   Apply fee rules and promotions                                              Must
FR-17   Agent pays for customer and earns commission                                Should
FR-18   Reject payments above limits with a reason                                  Must
FR-19   Block account on the sixth qualifying attempt in 60 seconds for 10 minutes  Should
FR-20   Support searches for payments and full history                              Must
FR-21   Support employee can block/unblock accounts                                 Should
FR-22   Send SMS and push on completion and failure                                 Must
FR-23   Retry failed notifications 3 times, then mark undelivered                   Should
FR-24   Admin edits fees and limits without redeployment                            Should
FR-25   Audit every money movement and admin action                                 Must
FR-26   Produce daily reconciliation report                                         Should
FR-27   Customer requests refund of completed payment; support approves             Could
FR-28   Admin views daily payment, fee, commission and failure totals               Could

## 6. User Stories and Acceptance Criteria

FR-1 — Customer Registration

Priority: Must

User Story:
As a customer, I want to register for PayLink so that I can create an account and use the service with a Basic verification level.

Acceptance Criteria:

Given valid registration details that have not been used before, when I submit the registration form, then the system creates my customer account with Basic verification.

Given an identifier that is already registered, when I attempt to register again, then the system rejects the request and displays a clear validation message.

Given missing or invalid required registration details, when I submit the form, then the system rejects the request and identifies the invalid fields.

FR-2 — Upgrade Verification Level

Priority: Should

User Story:
As a customer, I want to upgrade my verification level to Verified so that I can benefit from a higher daily payment limit.

Acceptance Criteria:

Given that I have a Basic account and provide the required verification information, when my verification is approved, then my account status changes to Verified.

Given that my account is Verified, when the system checks my daily payment limit, then it applies the Verified limit instead of the Basic limit.

Given that my verification information is rejected, when the verification process finishes, then my account remains at its previous verification level.

FR-3 — View Wallet Balance and Transaction History

Priority: Must

User Story:
As a customer, I want to view my available balance, held balance, and transaction history so that I can understand my wallet activity and available funds.

Acceptance Criteria:

Given that I am authenticated, when I request my wallet details, then the system displays my available balance and held balance separately.

Given that I have previous wallet transactions, when I request my transaction history, then the system displays my recorded transactions with their references, amounts, dates, and statuses.

Given that some funds are held for a pending payment, when I view my wallet, then those funds are shown as held and are not included in my available balance.

FR-4 — Top Up Wallet

Priority: Must

User Story:
As a customer, I want to add money to my wallet using a simulated card payment or agent cash deposit so that I can fund future bill payments.

Acceptance Criteria:

Given that I select the simulated card top-up method and provide a valid amount, when the simulated top-up succeeds, then the system increases my wallet balance by that amount.

Given that I visit an agent and request a cash top-up, when the agent records and confirms the deposit, then the system credits the corresponding amount to my wallet.

Given that a top-up fails or is rejected, when the operation finishes, then the system does not increase my wallet balance.

Given that a top-up succeeds, when the system records the balance change, then it creates a corresponding ledger entry.

FR-5 — Record Every Balance Change in the Ledger

Priority: Must

User Story:
As a PayLink operations employee, I want every wallet balance change to be recorded in the ledger so that all money movements can be tracked and balances can be calculated accurately.

Acceptance Criteria:

Given that a wallet balance changes because of a top-up, payment, hold, release, refund, or other supported operation, when the operation is completed, then the system records the corresponding ledger entry.

Given that a wallet has multiple ledger entries, when the system calculates its balance, then it derives the balance from those entries rather than relying on an independently edited balance.

Given that a ledger entry has been recorded, when it is requested for review, then its amount, movement type, wallet reference, timestamp, and related transaction reference are available.

Given that a money movement fails, when the operation is rolled back or rejected, then the system does not leave an incorrect ledger movement.

FR-6 — Manage Billers and Services

Priority: Must

User Story:
As an administrator, I want to add, edit, and disable billers and their services so that PayLink can manage the providers available to customers.

Acceptance Criteria:

Given valid details for a new biller, when I submit the creation request, then the system saves the biller and its configuration.

Given an existing biller, when I update its permitted details, then the system saves the changes.

Given an active biller or service, when I disable it, then it is no longer offered for new customer transactions.

Given that a biller is disabled, when a customer requests the available biller list, then the disabled biller is not offered for new payments.

FR-7 — View Available Billers and Required Input Fields

Priority: Must

User Story:
As a customer, I want to see the available billers and the information required by each one so that I can select the correct service and provide the necessary details.

Acceptance Criteria:

Given that I request the available services, when the system retrieves the biller catalog, then it displays the active service categories and their available billers.

Given that I select a biller, when I view its details, then the system displays the input fields required by that biller, such as a meter number or phone number.

Given that a biller or service is disabled, when I view the available services, then the disabled option is not available for selection.

Given that a biller has configured minimum and maximum payment amounts, when I view its service details, then the applicable limits are available to the payment process.

FR-8 — Inquire About a Bill Before Payment

Priority: Must

User Story:
As a customer, I want to inquire about a bill before paying it so that I can review the bill amount, service fee, and total amount.

Acceptance Criteria:

Given that I select a biller and provide valid customer or account details, when I submit a bill inquiry, then the system sends the inquiry to the selected biller.

Given that the biller returns a valid bill inquiry response, when the system displays the result, then it shows the bill amount, applicable service fee, and total amount to be paid.

Given that the biller rejects the inquiry or returns an error, when the inquiry finishes, then the system displays a clear error and does not initiate a payment.

Given that the inquiry response includes an optional customer name, when the system displays the result, then it may show that name without treating it as a required field.

FR-9 — Pay a Bill Using the Wallet

Priority: Must

User Story:
As a customer, I want to pay an inquired bill using my PayLink wallet so that I can settle my bill without visiting the biller's office.

Acceptance Criteria:

Given that I have completed a successful bill inquiry and reviewed the bill amount, fee, and total, when I confirm payment, then the system starts the payment process.

Given that I have sufficient available funds and pass the applicable checks, when the payment is initiated, then the system reserves the required funds before sending the payment request to the biller.

Given that the biller confirms the payment, when the system receives the confirmation, then the payment is marked Completed and the wallet records the corresponding money movements.

Given that the biller refuses the payment, when the system receives the refusal, then the payment is marked Failed and the reserved funds are released.

Given that the payment outcome is uncertain because of a timeout, when the system processes the timeout, then the payment is marked Unknown and the funds remain held until the outcome is established.

FR-10 — Handle Repeated Requests Using Idempotency Keys

Priority: Must

User Story:
As a customer, I want repeated payment requests with the same idempotency key to return the original result so that accidental retries do not charge me twice.

Acceptance Criteria:

Given that I submit a payment request with a new idempotency key, when the system processes it, then it creates and processes the payment request normally.

Given that the same request is submitted again with the same idempotency key, when the system receives it, then it returns the original payment result instead of creating another payment.

Given that a payment request has already been processed with an idempotency key, when a retry is received, then the system does not create another wallet deduction or biller payment.

Given that an idempotency key is reused with different request details, when the system receives the request, then it rejects the conflict with a clear error without creating another payment.

FR-11 — Enforce the Payment Lifecycle

Priority: Must

User Story:
As a PayLink system operator, I want every payment to follow the defined payment lifecycle so that payment statuses remain valid and money is handled safely.

Acceptance Criteria:

Given that a valid payment is initiated, when the fraud checks pass and sufficient funds are available, then the payment moves from Initiated to FundsHeld.

Given an Initiated payment, when fraud checks fail or available funds are insufficient, then it moves to Rejected without placing a hold or calling the biller.

Given that a payment is in FundsHeld, when the system sends the request to the biller, then it moves to SentToBiller.

Given that a payment is in SentToBiller, when the biller confirms it, then it moves to Completed; when the biller refuses it, then it moves to Failed; and when the request times out, then it moves to Unknown.

Given that a payment is Unknown, when a later confirmation or refusal is received, then it moves to Completed or Failed according to the confirmed outcome.

Given that a payment is Failed, when its held funds are released, then it moves to Refunded.

Given that a payment is Completed, Rejected or Refunded, when a state change is requested, then the system rejects it because those states are final.

FR-12 — Hold and Release Wallet Funds Safely

Priority: Must

User Story:
As a customer, I want the system to reserve my wallet funds before contacting a biller and release them when payment failure is confirmed so that my money is protected during payment processing.

Acceptance Criteria:

Given that I have sufficient available funds and a payment passes the required checks, when the payment is prepared for the biller, then the system moves the required amount from available funds to held funds.

Given that a payment is being processed, when its funds are held, then those funds cannot be used for another payment.

Given two simultaneous payments from one wallet with funds for only one, when both try to reserve funds, then only one succeeds, the other is Rejected and the available balance never becomes negative.

Given that the biller definitively refuses a payment, when the system processes the failure, then it releases the held amount back to my available balance.

Given that a payment is in Unknown status, when the system has not established the final outcome, then it does not automatically release the held funds.

Given that a payment is completed, when the system finalizes the wallet movements, then it records the appropriate ledger entries.

FR-13 — Handle Payment Timeouts and Retry Unknown Payments

Priority: Must

User Story:
As a customer, I want PayLink to track payments that time out and check their status again so that I can receive the correct result without being charged twice.

Acceptance Criteria:

Given that a live biller request exceeds the configured 10-second timeout, when the timeout occurs, then the system marks the payment Unknown rather than Failed.

Given that a payment remains Unknown, when a status check is due, then the system re-queries its status using BR-10. Each check uses the existing payment reference.

The system never resubmits the payment as part of a status check.

Given that all three retries have been used without establishing the outcome, when the retry process finishes, then the payment waits for reconciliation rather than being automatically marked Failed.

Given that a later status check confirms success or refusal, when the system receives the result, then the payment moves to Completed on success or Failed on confirmed refusal. A Failed payment moves to Refunded only when the hold release succeeds.

Given that a payment remains Unknown, when the customer checks its status, then the system communicates that the payment is still being processed.

FR-14 — Handle Asynchronous TopUpNet Callbacks

Priority: Must

User Story:
As a PayLink system operator, I want the system to process asynchronous callbacks from TopUpNet and ignore duplicate callbacks so that mobile top-up payments are updated correctly.

Acceptance Criteria:

Given that TopUpNet acknowledges receipt, when the acknowledgement arrives, then the system does not treat it as a definitive outcome. Section 9 records the proposed waiting state, callback expiry and authentication.

Given a valid callback that confirms success for the matched payment in SentToBiller or Unknown, when the system applies the outcome, then the payment moves to Completed.

Given a valid callback that confirms refusal for the matched payment in SentToBiller or Unknown, when the system applies the outcome, then the payment moves to Failed and then Refunded once the hold is released.

Given that the same callback is received more than once, when the system processes the duplicate, then it records the handling result without repeating any state transition or financial operation.

Given that a callback is received, when it is processed or rejected, then the system records the callback handling result for investigation.

FR-15 — Support Multiple Billers with Different Integration Formats

Priority: Must

User Story:
As a PayLink administrator, I want PayLink to support multiple billers through separate integrations so that customers can pay different types of bills without the payment process depending on each biller's protocol.

Acceptance Criteria:

Given that PayLink is configured with the required mock billers, when the system runs, then it supports ElectroCo, AquaCo, and TopUpNet.

Given normal ElectroCo operation, when PayLink submits a meter-number inquiry or payment over REST JSON, then the mock responds in under one second and confirms payments immediately.

Given the ElectroCo v2 change, when the integration switches to the new contract, then only the ElectroCo integration and its mock change. The adapter maps the renamed fields, converts EGP to piasters and signs every request.

Given an AquaCo water inquiry or payment, when the mock responds after 2 to 4 seconds, then PayLink handles SOAP-style XML over HTTP, maps its fields and error codes, and handles refusals for payments above the bill amount.

Given that a TopUpNet mobile top-up is requested, when the system communicates with TopUpNet, then it handles its REST JSON format and asynchronous completion callbacks.

Given that a new biller integration is introduced, when its adapter and configuration are added, then the existing payment-processing flow does not need to be rewritten.

Given that NetCo support is included, when its daily CSV batch process is used, then the system handles its batch-based process without requiring live bill inquiry.

FR-16 — Calculate Service Fees and Promotions

Priority: Must

User Story:
As a customer, I want PayLink to calculate the correct service fee before I confirm a payment so that I know the total amount that will be deducted from my wallet.

Acceptance Criteria:

Given that I inquire about an electricity or water bill, when the system calculates the service fee, then it applies the fixed fee of EGP 2.50.

Given that I inquire about a mobile top-up, when the system calculates the service fee, then it applies 1.5% of the top-up amount with a minimum fee of EGP 1.

Given that I inquire about an internet bill, when the system calculates the service fee, then it applies EGP 2 for bills up to EGP 200 and EGP 4 for bills above EGP 200.

Given that a biller is configured for a promotion and the payment date is within the promotion period, when the system calculates the fee, then it applies the promotional zero-fee rule for that biller.

Given that a fee has been calculated, when the inquiry result is displayed, then the customer sees the bill amount, service fee, and total amount before confirming payment.

FR-17 — Agent Pays on Behalf of a Customer and Earns Commission

Priority: Should

User Story:
As an agent, I want to pay a customer's bill on their behalf and receive a commission when the payment succeeds so that I can provide PayLink services and earn commission.

Acceptance Criteria:

Given that I am an authorized agent, when I identify a customer and submit a valid bill payment request on their behalf, then the system associates the payment with both the customer and the agent.

Given that the payment passes the required checks, when the system processes it, then it follows the same payment lifecycle and safety rules as a customer-initiated payment.

Given that the agent-assisted payment reaches Completed, when the commission is calculated, then the agent receives 40% of the applicable service fee in the agent wallet.

Given that the payment fails or remains Unknown, when the system processes its status, then it does not credit the agent commission as if the payment had completed.

Given that a commission is credited, when the system records the movement, then it creates the corresponding ledger entry.

FR-18 — Enforce Single-Payment and Daily Limits

Priority: Must

User Story:
As a customer, I want PayLink to enforce my single-payment and daily payment limits so that transactions remain within the limits of my verification level.

Acceptance Criteria:

Given that I submit a payment below the minimum amount of EGP 5 or above the maximum single-payment amount of EGP 10,000, when the system validates the request, then it rejects the payment and provides a clear reason.

Given that I have Basic verification, when I attempt to exceed the daily limit of EGP 5,000, then the system rejects the payment.

Given that I have Verified status, when I attempt to exceed the daily limit of EGP 30,000, then the system rejects the payment.

Given that a payment would cause me to exceed my applicable daily limit, when the system validates it, then it rejects the payment before contacting the biller.

Given that a payment is rejected because of a limit, when the system returns the result, then it provides a clear explanation and does not deduct or hold funds.

FR-19 — Block Accounts After Excessive Payment Attempts

Priority: Should

User Story:
As a PayLink security operator, I want accounts making more than five payment attempts within 60 seconds to be blocked temporarily so that suspicious activity can be limited.

Acceptance Criteria:

Given that an account makes five or fewer qualifying attempts within a 60-second period, when the system checks its activity, then this rule does not trigger a block.

Given a sixth qualifying attempt within 60 seconds, when the system detects the threshold breach, then it blocks the account for 10 minutes. Section 9 proposes which attempts qualify and whether to reject the triggering attempt.

Given that an account is blocked by this rule, when it attempts another payment during the block period, then the system rejects the request with a clear reason.

Given that the 10-minute block period has expired, when the account attempts a new payment, then the system allows the request to proceed to the normal validation checks.

FR-20 — Search Payment and View Its Full History

Priority: Must

User Story:
As a support employee, I want to search for a payment using its reference so that I can investigate its status and review its complete history.

Acceptance Criteria:

Given that I am an authorized support employee, when I search using a valid payment reference, then the system displays the matching payment.

Given that a payment is found, when I open its details, then I can view its amount, fees, customer reference, biller, current status, and timestamps.

Given that a payment has undergone multiple state changes, when I view its history, then the system displays the recorded sequence of payment events and relevant outcomes.

Given that no payment matches the supplied reference, when I search, then the system displays a clear not-found message.

Given that I am not authorized to access support payment records, when I attempt to search, then the system denies access.

FR-21 — Block and Unblock Customer Accounts

Priority: Should

User Story:
As a support employee, I want to block and unblock customer accounts so that I can respond to account-related security or support issues.

Acceptance Criteria:

Given that I am an authorized support employee, when I block an active customer account, then the system changes its status to blocked.

Given that an account is blocked, when the customer attempts to make a payment, then the system rejects the payment request with a clear reason.

Given that I am authorized and an account is blocked, when I unblock it, then the system restores its active status.

Given that I block or unblock an account, when the action is completed, then the system records the action in the audit log with the responsible employee and timestamp.

FR-22 — Notify Customers About Payment Completion and Failure

Priority: Must

User Story:
As a customer, I want to receive SMS and push notifications when a payment completes or fails so that I know the result of my transaction.

Acceptance Criteria:

Given that my payment reaches Completed, when the final status is recorded, then the system sends an SMS and a push notification informing me of the successful payment.

Given that my payment reaches Failed, when the refusal is recorded, then the system sends an SMS and a push notification informing me of the failure. The SMS explains the reason in plain language.

Given that a payment is Unknown, when its outcome has not yet been established, then the system does not send a final success or failure notification.

Given that a notification is sent, when it is generated, then it includes enough information to identify the payment and communicate its status.

FR-23 — Retry Failed Notifications

Priority: Should

User Story:
As a PayLink operations employee, I want failed notifications to be retried automatically so that temporary notification-provider problems do not prevent customers from receiving payment updates.

Acceptance Criteria:

Given that an SMS, email, or push notification fails to send, when the system detects the failure, then it schedules a retry.

Given an initial delivery failure, when the retry process runs, then it stops on successful delivery or after three failed retries.

Given that all three retry attempts fail, when the retry process finishes, then the notification is marked Undelivered.

Given that a notification provider is unavailable, when a payment completes or fails, then the payment result remains recorded correctly and is not reversed because of the notification failure.

Given that a notification is marked Undelivered, when support investigates it, then the notification status and failure information are available.

FR-24 — Edit Fee and Limit Values Without Redeployment

Priority: Should

User Story:
As an administrator, I want to edit service fee and payment limit values through system configuration so that business rules can be updated without redeploying the application.

Acceptance Criteria:

Given that I am an authorized administrator, when I update a configurable service fee with a valid value, then the system saves the new value.

Given that I am an authorized administrator, when I update a configurable payment limit with a valid value, then the system saves the new limit.

Given that a configuration value is updated, when a new payment is processed, then the system uses the applicable saved configuration.

Given that I submit an invalid fee or limit value, when the system validates it, then it rejects the change and keeps the previous valid value.

Given that a configuration change is successful, when the system saves it, then it records the administrator action in the audit log.

FR-25 — Maintain an Audit Log

Priority: Must

User Story:
As a PayLink operations or compliance employee, I want every money movement and administrative action to be recorded in an audit log so that important system activities can be investigated and traced.

Acceptance Criteria:

Given that a money movement occurs, when the system records it, then an associated audit record is created.

Given that an administrator performs an action that changes system configuration or account status, when the action is completed, then the system records it in the audit log.

Given that an audit record is created, when it is reviewed, then it identifies the action, reason, responsible user or system actor, timestamp, and relevant affected record.

Given that an authorized employee investigates an operation, when they retrieve its audit information, then the system provides the corresponding records.

Given that an audit record exists, when an ordinary user attempts to alter it, then the system prevents unauthorized modification.

FR-26 — Generate Daily Reconciliation Reports

Priority: Should

User Story:
As a PayLink finance or operations employee, I want the system to compare PayLink payment records with biller settlement files and generate a daily reconciliation report so that payment discrepancies can be identified.

Acceptance Criteria:

Given that a valid settlement file is available, when the daily reconciliation process runs, then the system reads the settlement records and compares them with PayLink payment records.

Given that a settlement record matches a PayLink payment, when the comparison is completed, then the system records the payment as reconciled.

Given that a settlement record does not match the corresponding PayLink record, when the comparison is completed, then the system flags the discrepancy for investigation.

Given that a payment is marked Failed in PayLink but appears as paid in the settlement file, when reconciliation runs, then the system reports the discrepancy instead of silently changing the payment result.

Given that reconciliation finishes, when an authorized employee requests the daily report, then the system provides the comparison results and identified discrepancies.

FR-27 — Request a Refund for a Completed Payment

Priority: Could

User Story:
As a customer, I want to request a refund for a completed payment so that support can review my request and approve it when appropriate.

Acceptance Criteria:

Given that I have a completed payment, when I submit a refund request referencing that payment, then the system records the request for support review.

Given that a refund request exists, when an authorized support employee reviews it, then the employee can approve or reject the request.

Given that support rejects the request, when the decision is recorded, then the request is marked rejected and no refund is credited to my wallet.

Given that support approves the request, when the approval is recorded, then the request is marked approved and the original payment remains Completed.

Given that a refund request is submitted or reviewed, when its status changes, then the system records the action and its responsible actor.

FR-27 is optional. Approval records a support decision. Any separate transfer of money awaits TA clarification. The Failed to Refunded transition only records the successful release of a hold after confirmed failure.

FR-28 — View Daily Payment and Financial Totals

Priority: Could

User Story:
As an administrator, I want to view daily payment and financial totals so that I can monitor PayLink's activity and performance across billers.

Acceptance Criteria:

Given that I am an authorized administrator, when I request the daily summary, then the system displays the total number of payments for the selected day.

Given that payments have generated service fees, when I view the daily summary, then the system displays the total fees earned.

Given that agents have earned commissions, when I view the daily summary, then the system displays the total commissions paid.

Given that payments have failed, when I view the daily summary, then the system displays the number of failed payments for each biller.

Given that I select a different reporting date, when I request the summary, then the system displays totals for that selected date rather than mixing records from different days.

## 7. Non-Functional Requirements

### NFR-1 — Correctness

**Requirement:**  
The system must prevent duplicate charges and negative wallet balances, including when multiple payment requests are processed concurrently.

**Measurable Target:**
 Zero double charges in duplicate-request tests.
 Zero negative wallet balances in concurrency tests.

**Verification Method:**  
Run automated tests that submit duplicate payment requests using the same idempotency key and multiple simultaneous payments competing for the same wallet balance.

### NFR-2 — Performance

**Requirement:**  
The system must process payment requests efficiently under the expected workload.

**Measurable Target:**
 Sustain at least **100 payments per second for 1 minute** against the mock billers.

**Verification Method:**  
Run a load test against the application and mock billers, measuring the number of successfully handled payment requests per second during the one-minute test.

### NFR-3 — Resilience

**Requirement:**  
The failure or unavailability of one biller must not prevent customers from making payments through other available billers.

**Measurable Target:**
 Payments to available billers continue to work while another biller is unavailable.

**Verification Method:**  
Simulate an outage of one mock biller, then submit payment requests to the remaining mock billers and verify that they continue processing normally.

### NFR-4 — Modifiability

**Requirement:**  
The system must allow new billers to be added without requiring changes to the existing payment-processing modules.

**Measurable Target:**
 Adding a new biller must only require changes to the **Biller Integration module and configuration**.

**Verification Method:**  
Add a new mock biller using a separate adapter and configuration, then verify that existing payment-processing modules do not need modification.

### NFR-5 — Auditability

**Requirement:**  
Every money movement must have a corresponding audit record so that financial activities can be traced and investigated.

**Measurable Target:**
 **100% of money movements** must have an audit record containing:
   Who performed the action.
   When the action occurred.
   Why the action occurred.

**Verification Method:**  
Perform wallet operations such as top-ups, payments, holds, releases, and refunds, then verify that every movement has a corresponding audit record.

### NFR-6 — Testability

**Requirement:**  
The system must be designed so that its business logic can be tested automatically and reliably.

**Measurable Target:**
 **More than 70% line coverage on domain logic** for the final submission (student brief, section 4).

**Verification Method:**  
Run automated unit tests and measure domain-logic line coverage through the GitHub Actions CI pipeline.

## 8. Business Rules

### BR-01: Daily Payment Limit

Basic accounts can make payments up to 5,000 EGP per day.

Verified accounts can make payments up to 30,000 EGP per day.

Payments exceeding the account's daily limit must be rejected. The day resets at midnight in Africa/Cairo. See section 9 for the proposed calculation basis.

### BR-02: Single Payment Limits

The minimum allowed payment is 5 EGP.

The maximum allowed payment is 10,000 EGP.

Payments outside this range must be rejected.

### BR-03: Electricity and Water Fees

Electricity bill payments have a fixed service fee of 2.50 EGP.

Water bill payments have a fixed service fee of 2.50 EGP.

### BR-04: Mobile Top-Up Fees

Mobile top-up payments have a service fee of 1.5% of the payment amount.

The minimum service fee is 1 EGP.

### BR-05: Internet Payment Fees

Internet payments of 200 EGP or less have a service fee of 2 EGP.

Internet payments above 200 EGP have a service fee of 4 EGP.

### BR-06: Promotional Fees

Each active promotion sets the service fee to 0 EGP for its selected biller.

The selected biller and promotion start and end dates must be configurable.

Promotions may run concurrently for different billers. Each biller may have only one active promotion at a time, within its configured dates.

### BR-07: Agent Commission

Agents receive 40% of the service fee for payments they process.

The commission is credited to the agent's wallet only when the payment reaches the Completed state.

### BR-08: Velocity Rule

More than five qualifying payment attempts from one account within 60 seconds trigger a 10-minute block. See section 9 for the proposed treatment of rejected attempts and replays.

The system must prevent additional payments from the blocked account during that period.

### BR-09: Biller Timeout

Live biller requests have a timeout of 10 seconds.

If a live biller does not respond within 10 seconds, the payment must transition to Unknown.

The system must keep the funds held until the payment outcome is confirmed.

### BR-10: Unknown Payment Retry

Re-query payment status only while the payment is Unknown, up to three times. Stop as soon as the outcome is confirmed. Section 9 proposes measuring each delay from entry into Unknown.

First retry: 1 minute.

Second retry: 5 minutes.

Third retry: 15 minutes.

After three unsuccessful retries, the payment must wait for reconciliation.

An Unknown payment must not be automatically refunded while its outcome remains uncertain.

### BR-11: Notification Retry

After an initial delivery failure, retry the failed SMS, push or email notification up to three times. Stop on successful delivery.

If all retries fail, the notification must be marked as Undelivered.

Notification failures must not change the payment's final outcome.

### BR-12: Exact Money Calculations

All monetary values must use exact decimal data types.

Floating-point types must never be used for money calculations.

Fees, commissions, wallet balances, and payment amounts must avoid floating-point rounding errors.

### BR-13: Failed Payment Hold Release

When a payment reaches Failed, its held funds must be released back to the customer's available wallet balance.

The release must be recorded in the wallet ledger.

### BR-14: Configuration

Business-rule values, including payment limits, fees, promotional dates, commissions, timeout durations, and retry intervals, must be configurable rather than hardcoded.

## 9. Ambiguities and Decisions

The [H1 recommendations in issue #8](https://github.com/Ossawy/PayLink_SW_ARCH_Project/issues/8) guide choices within existing requirements. For example, H1.2 uses half-up rounding to two decimal places. Proposals that require additional behavior remain open for team review. The TA question concerns the financial effect of FR-27 approval.

| Topic | Status | Rule and acceptance example |
| --- | --- | --- |
| Completed payments (FR-11, FR-27) | Final state fixed, TA clarification pending | A support decision belongs to an optional refund request. Approval leaves the payment Completed. Ask whether approval also requires a separate credit. Only a Failed payment can become Refunded after hold release. |
| Retry timing (FR-13, BR-10) | Proposed | Measure all checks from entry into Unknown. For entry at 12:00, check status at 12:01, 12:05 and 12:15 while unresolved. After the third inconclusive check, retain the hold and wait for reconciliation. |
| Daily usage (FR-18, BR-01) | Proposed | Count the bill amount excluding fees. Exclude Rejected, Failed and Refunded payments. An Unknown payment still counts. A 100 EGP bill with a 2.50 EGP fee uses 100 EGP of the limit. Confirm which timestamp assigns a payment to a Cairo day and how in-flight payments count. |
| Daily reset (BR-01) | Phase 1 decision | Start each day at midnight in Africa/Cairo. |
| Velocity (FR-10, FR-19, BR-08) | Threshold fixed, counting and rejection proposed | Count each new attempt, including rejected requests, once per account in a rolling 60-second window. An idempotent replay adds no attempt. Reject the sixth qualifying attempt and start the 10-minute block immediately. Confirm which account is counted for agent-assisted requests. |
| Agent funding (FR-4, FR-17) | Proposed | Reserve the bill and fee in the customer's wallet. The agent can first make a separate cash top-up. Credit commission to the agent only on completion. |
| Rounding (BR-12) | H1.2 working default | Use exact decimal arithmetic. Round each final monetary result once, half up to two decimal places. For example, 1.005 EGP becomes 1.01 EGP. |
| Promotions (FR-16, BR-06) | Phase 1 decision | Allow simultaneous promotions for different billers. Prevent overlapping active promotions for the same biller. |
| TopUpNet silence (FR-14) | Proposed | After acknowledgement, wait in SentToBiller until the configured callback deadline. On expiry enter Unknown with the hold intact and follow BR-10. Confirm the callback deadline and reflect the approved expiry transition in the state diagram. BR-09's 10-second live request timeout is separate. |
| Callback authentication (FR-14) | Proposed | Verify the signature header with the shared secret and validate the payload and payment reference before applying an outcome. Reject invalid or unmatched callbacks without changing the payment or wallet. Log handling. Confirm the signature and deduplication contract. |
| Settlement evidence (FR-26) | Proposed | For an Unknown payment, a matching authoritative paid record establishes Completed. Absence establishes Failed only if the provider guarantees that the complete final file covers the payment's biller and settlement period and proves non-payment. A missing file or inconclusive evidence leaves the payment Unknown with its hold intact. Report conflicts for investigation and preserve final states. Confirm which files can establish non-payment. |
| Notification timing (FR-23, BR-11) | Configurable delays proposed | After the initial failure, apply BR-11 separately to each failed delivery. Proposed delays are configurable. Agree the delay values before implementation. |

### Other Phase 1 decisions

- ElectroCo, AquaCo and TopUpNet are required. NetCo's daily CSV integration is optional. BR-05 still defines internet fees.
- A bill inquiry displays the bill amount, service fee and total. A missing customer name does not prevent a successful inquiry.
- Simulate card and agent-cash top-ups. Real payment gateway integration is outside Phase 1.

## 10. Assumptions and Out of Scope

### AS-01: Simulated Wallet Top-Ups

Wallet top-ups will use simulated card payments or agent cash.

No real money will be transferred through an external payment gateway.

### AS-02: Mock Biller Integrations

ElectroCo, AquaCo, and TopUpNet will be represented by mock biller services.

Each mock biller will simulate its specified communication protocol and behavior.

### AS-03: User Verification

Customers can register with basic verification.

Verified accounts receive higher daily payment limits.

The detailed identity verification process will be simplified or simulated for the project.

### AS-04: Wallet Currency

All wallet balances, payments, fees, and commissions will be handled in Egyptian Pounds (EGP).

Monetary calculations will use exact decimal types.

### AS-05: Customer Notifications

SMS, push and email notifications will be simulated or handled through a mock notification provider if real provider credentials are unavailable.

Notification failures must not prevent payment processing.

### AS-06: Agent Operations

Agents have their own wallets for commissions. Section 9 identifies the proposed funding source for agent-assisted payments.

Agent commissions will be credited only after a payment reaches the Completed state.

### AS-07: Administrative Configuration

Administrators are authorized to manage billers, fees, limits, and promotional settings.

Changes to configurable business rules should take effect without requiring application redeployment.

### AS-08: Payment Processing

Payments will follow the lifecycle defined in the project brief.

Funds will be held before contacting the biller and released only when the payment is confirmed as failed.

An Unknown payment will keep its funds held until its outcome is determined.

### AS-09: System Environment

The application will run locally using Docker Compose.

PostgreSQL will be used as the relational database.

The system will follow a modular monolith architecture using NestJS and JavaScript.

### Out of Scope

The following features are not required for Phase 1 and will not be implemented as real production integrations.

### OOS-01: Real Payment Gateway Integration

Integrating with real payment gateways such as Paymob.

Processing actual card payments or transferring real money.

### OOS-02: Real Banking Integration

Connecting to real bank accounts.

Performing real bank transfers or withdrawals.

### OOS-03: Production Identity Verification

Integrating with government identity databases.

Performing real KYC or document verification.

### OOS-04: Production SMS and Email Providers

Integrating with paid production notification services.

Notifications may be simulated during Phase 1.

### OOS-05: Microservices Architecture

Splitting the application into independently deployed microservices.

Phase 1 will use a modular monolith architecture.

### OOS-06: Production Deployment

Deploying the system to a production cloud environment.

Phase 1 focuses on local execution using Docker Compose and CI automation.

### OOS-07: Advanced Fraud Detection

Implementing machine-learning-based fraud detection.

Only the fraud and velocity rules explicitly required by the project brief will be considered.

### OOS-08: Completed Payment Refund Workflow

The optional FR-27 request and support review are separate from financial execution. Returning money after approval remains outside the baseline pending TA clarification. Completed is final.
