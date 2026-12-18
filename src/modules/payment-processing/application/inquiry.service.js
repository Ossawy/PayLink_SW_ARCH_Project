import { Dependencies } from '@nestjs/common';
import { CATALOG_PORT, FEES_PORT } from '../../../shared/contracts/ports.js';
import { TransactionRunner } from '../../../shared/database/transaction-runner.js';
import { DomainError, ERROR_KINDS } from '../../../shared/errors/domain-error.js';
import { Money } from '../../../shared/money/money.js';
import { BillerGatewayFactory } from '../../biller-integration/index.js';
import { InquiryRepository } from '../adapters/inquiry.repository.js';

/** Shows the customer the bill, the fee and the total before paying. It never touches the wallet. */
@Dependencies(CATALOG_PORT, FEES_PORT, BillerGatewayFactory, InquiryRepository, TransactionRunner)
export class InquiryService {
  constructor(catalog, fees, billers, inquiries, transactions) {
    this.catalog = catalog;
    this.fees = fees;
    this.billers = billers;
    this.inquiries = inquiries;
    this.transactions = transactions;
  }

  async create(customerId, { serviceId, inputs, amount }) {
    const service = await this.catalog.getActiveService(serviceId);
    const accountInputs = this.#requiredInputs(service, inputs);

    // The amount is only for billers without a bill, such as mobile top-up.
    const bill = await this.billers.get(service.biller.adapterCode)
      .inquire({ inputs: accountInputs, amount: amount && new Money(amount) });
    this.#checkAmount(service, bill.billAmount);
    const quote = await this.fees.quote({
      categoryId: service.categoryId, billerId: service.biller.id, amount: bill.billAmount, at: new Date(),
    });
    const totalAmount = bill.billAmount.add(quote.serviceFee);

    const inquiryId = await this.transactions.run((tx) => this.inquiries.save(tx, {
      customerId, serviceId, accountInputs, ...bill, ...quote, totalAmount,
    }));
    return {
      inquiryId,
      billAmount: bill.billAmount.toString(),
      serviceFee: quote.serviceFee.toString(),
      totalAmount: totalAmount.toString(),
      customerName: bill.customerName,
    };
  }

  /** A service can have its own limits. Null means no limit on that side. */
  #checkAmount({ minAmount, maxAmount }, billAmount) {
    if ((minAmount && billAmount.compare(minAmount) < 0) || (maxAmount && billAmount.compare(maxAmount) > 0)) {
      throw new DomainError(ERROR_KINDS.INVALID, 'AMOUNT_OUT_OF_RANGE', 'The amount is outside the limits of this service.', {
        minAmount: minAmount?.toString() ?? null, maxAmount: maxAmount?.toString() ?? null,
      });
    }
  }

  #requiredInputs(service, inputs) {
    const fields = service.requiredInputFields;
    const missing = fields.filter((field) => typeof inputs[field] !== 'string' || !inputs[field].trim());
    if (missing.length > 0) {
      throw new DomainError(ERROR_KINDS.INVALID, 'MISSING_INPUT', 'Some details for this service are missing.', { fields: missing });
    }
    return Object.fromEntries(fields.map((field) => [field, inputs[field].trim()]));
  }
}
