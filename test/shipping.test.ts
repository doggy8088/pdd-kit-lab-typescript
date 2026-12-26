import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shippingFee } from '../src/shipping.ts';

test('499 元要付運費', () => {
  assert.equal(shippingFee(499), 50);
});

test('501 元免運', () => {
  assert.equal(shippingFee(501), 0);
});
