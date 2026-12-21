import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDiscountAndTax,
  computePercentChange,
  computePercentOf,
  computeWhatPercentOf,
} from './calculatorUtils.ts';

test('percentage helpers compute accurate values and guard division by zero', () => {
  assert.equal(computePercentOf(15, 200), 30);
  assert.equal(computeWhatPercentOf(25, 200), 12.5);
  assert.equal(computeWhatPercentOf(10, 0), null);
  assert.deepEqual(computePercentChange(80, 100), { changePercent: 25, difference: 20 });
  assert.equal(computePercentChange(0, 100), null);
});

test('computeDiscountAndTax computes discount, subtotal, tax, and final price', () => {
  const res = computeDiscountAndTax({
    originalPrice: 100,
    discountPercent: 20,
    taxPercent: 10,
  });
  assert.deepEqual(res, {
    discountAmount: 20,
    discountedPrice: 80,
    taxAmount: 8,
    finalPrice: 88,
  });
});
