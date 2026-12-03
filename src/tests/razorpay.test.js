import { describe, it, expect } from 'vitest';
import { createHmac } from 'node:crypto';
import { toPaise, safeEqual, checkPaymentSignature, checkWebhookSignature, receiptFor } from '../../supabase/functions/_shared/razorpay.js';

describe('toPaise', () => {
  it('converts rupees to whole paise', () => {
    expect(toPaise(9450)).toBe(945000);
    expect(toPaise('10710.5')).toBe(1071050);
    expect(toPaise(0.1 + 0.2 + 1)).toBe(130);
  });
  it('rejects bad amounts', () => {
    for (const bad of [0, 0.5, -10, 'abc', NaN, Infinity, null]) expect(() => toPaise(bad)).toThrow();
    expect(() => toPaise(60000000)).toThrow(/large/);
  });
});

describe('signatures', () => {
  const secret = 'test_secret_123';
  it('accepts the real checkout signature and rejects tampering', async () => {
    const good = createHmac('sha256', secret).update('order_ABC|pay_XYZ').digest('hex');
    expect(await checkPaymentSignature('order_ABC', 'pay_XYZ', good, secret)).toBe(true);
    expect(await checkPaymentSignature('order_ABC', 'pay_OTHER', good, secret)).toBe(false);
    expect(await checkPaymentSignature('order_ABC', 'pay_XYZ', good, 'wrong_secret')).toBe(false);
    expect(await checkPaymentSignature('order_ABC', 'pay_XYZ', '', secret)).toBe(false);
  });
  it('checks webhook bodies', async () => {
    const body = JSON.stringify({ event: 'payment.captured' });
    const good = createHmac('sha256', secret).update(body).digest('hex');
    expect(await checkWebhookSignature(body, good, secret)).toBe(true);
    expect(await checkWebhookSignature(body + ' ', good, secret)).toBe(false);
    expect(await checkWebhookSignature(body, good, '')).toBe(false);
  });
  it('safeEqual compares exactly', () => {
    expect(safeEqual('abc', 'abc')).toBe(true);
    expect(safeEqual('abc', 'abd')).toBe(false);
    expect(safeEqual('abc', 'abcd')).toBe(false);
  });
});

it('receipt is at most 40 characters', () => {
  expect(receiptFor('KSMG/26-27/0045')).toBe('KSMG/26-27/0045');
  expect(receiptFor('x'.repeat(60))).toHaveLength(40);
});
