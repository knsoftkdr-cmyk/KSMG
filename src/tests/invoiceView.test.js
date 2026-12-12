import { describe, it, expect } from 'vitest';
import { balanceDue, difference, isAdjusted, canPay, paymentState } from '../services/invoiceView.js';

const base = { amount: 7245, quoteTotal: 7245, paidAmount: 0, paidAt: null, hold: '', lastStatus: '', lastStatusAt: null };
describe('invoice view', () => {
  it('matching invoice can be paid for the full balance', () => {
    expect(canPay(base)).toBe(true);
    expect(balanceDue(base)).toBe(7245);
    expect(isAdjusted(base)).toBe(false);
  });
  it('shows the difference when the invoice is higher than the quote', () => {
    const p = { ...base, amount: 10710 };
    expect(difference(p)).toBe(3465);
    expect(isAdjusted(p)).toBe(true);
  });
  it('a hold stops payment', () => {
    expect(canPay({ ...base, hold: 'amount' })).toBe(false);
    expect(canPay({ ...base, hold: 'filename' })).toBe(false);
  });
  it('paid invoices have no balance and no pay button', () => {
    const p = { ...base, paidAt: 1, paidAmount: 7245 };
    expect(balanceDue(p)).toBe(0);
    expect(canPay(p)).toBe(false);
  });
  it('tells pending, failed and unpaid apart', () => {
    const now = 1000000000;
    expect(paymentState({ ...base, lastStatus: 'created', lastStatusAt: now - 5 * 60000 }, now).kind).toBe('pending');
    expect(paymentState({ ...base, lastStatus: 'created', lastStatusAt: now - 90 * 60000 }, now).kind).toBe('unpaid');
    expect(paymentState({ ...base, lastStatus: 'failed', lastStatusAt: now, lastError: 'Card declined' }, now)).toMatchObject({ kind: 'failed', reason: 'Card declined' });
    expect(paymentState({ ...base, paidAt: now }, now).kind).toBe('paid');
  });
});
