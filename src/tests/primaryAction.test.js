import { describe, it, expect } from 'vitest';
import { primaryAction, requestGroup } from '../services/nextAction.js';

const q = (o = {}) => ({ id: 'q1', version: 1, response: null, ...o });
const r = (o = {}) => ({ id: 'e1', rfqId: 'RFQ-2026-0021', status: 'New', quotes: [], samples: [], ...o });
const inv = (o = {}) => ({ amount: 7245, quoteTotal: 7245, paidAmount: 0, paidAt: null, hold: '', voided: false, ...o });

describe('one next action at each stage', () => {
  it('walks sign-in to receipt: each stage has exactly one clear action', () => {
    expect(primaryAction(r({ status: 'Quoted', quotes: [q()] })).label).toBe('Review quote');
    const accepted = { status: 'Accepted', quotes: [q({ response: 'accepted' })] };
    expect(primaryAction(r(accepted)).label).toBe('Upload PO');
    expect(primaryAction(r(accepted), { pos: [{ createdAt: 1, reviewStatus: 'received' }] })).toBeNull();
    expect(primaryAction(r(accepted), { pos: [{ createdAt: 1, reviewStatus: 'correction_needed' }] }).label).toBe('Replace PO');
    expect(primaryAction(r({ ...accepted, status: 'PO received' }), { pos: [{ createdAt: 1, reviewStatus: 'accepted' }], invoices: [inv()] }).label).toBe('Pay invoice');
    expect(primaryAction(r({ ...accepted, status: 'PO received' }), { pos: [{ createdAt: 1, reviewStatus: 'accepted' }], invoices: [inv({ hold: 'amount' })] }).label).toBe('View invoice');
    expect(primaryAction(r({ ...accepted, status: 'Dispatched' }), { pos: [{ createdAt: 1, reviewStatus: 'accepted' }], invoices: [inv({ paidAt: 5, paidAmount: 7245 })] }).label).toBe('Confirm delivery');
    expect(primaryAction(r({ ...accepted, status: 'Delivered' }), { pos: [{ createdAt: 1 }] }).label).toBe('Reorder');
  });
  it('a replaced PO clears the correction request', () => {
    const pos = [{ createdAt: 2, reviewStatus: 'received' }, { createdAt: 1, reviewStatus: 'correction_needed' }];
    expect(primaryAction(r({ status: 'PO received', quotes: [q({ response: 'accepted' })] }), { pos })).toBeNull();
  });
  it('sample approval comes before the PO', () => {
    const x = r({ status: 'Sample sent', quotes: [q({ response: 'accepted' })], samples: [{ response: null }] });
    expect(primaryAction(x).label).toBe('Approve sample');
  });
  it('groups requests for the filter', () => {
    expect(requestGroup(r({ status: 'Quoted', quotes: [q()] }))).toBe('action');
    expect(requestGroup(r({ status: 'In production' }))).toBe('progress');
    expect(requestGroup(r({ status: 'Delivered' }))).toBe('completed');
  });
});
