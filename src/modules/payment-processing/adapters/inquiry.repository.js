import { Money } from '../../../shared/money/money.js';

/** All SQL for bill inquiries. */
export class InquiryRepository {
  async save(tx, inquiry) {
    const { rows: [{ id }] } = await tx.query(`
      INSERT INTO bill_inquiries (customer_id, service_id, fee_rule_id, fee_rule_version, promotion_id,
        account_reference, account_inputs, biller_inquiry_reference, customer_name,
        bill_amount, quoted_fee, total_amount)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING id
    `, [inquiry.customerId, inquiry.serviceId, inquiry.feeRuleId, inquiry.feeRuleVersion, inquiry.promotionId,
      inquiry.accountReference, inquiry.accountInputs, inquiry.billerInquiryReference, inquiry.customerName,
      inquiry.billAmount.toString(), inquiry.serviceFee.toString(), inquiry.totalAmount.toString()]);
    return id;
  }

  async find(tx, id) {
    const { rows: [inquiry] } = await tx.query(`
      SELECT id, customer_id AS "customerId", bill_amount AS "billAmount", quoted_fee AS "serviceFee",
        total_amount AS "totalAmount"
      FROM bill_inquiries WHERE id = $1
    `, [id]);
    if (!inquiry) return null;
    return {
      ...inquiry,
      billAmount: new Money(inquiry.billAmount),
      serviceFee: new Money(inquiry.serviceFee),
      totalAmount: new Money(inquiry.totalAmount),
    };
  }
}
