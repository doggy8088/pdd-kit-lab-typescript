// 運費規則：滿 500 元免運，否則運費 50 元。
//@ requires total >= 0
// 滿 500 元免運。
//@ ensures total >= 500 ==> \result === 0
// 未滿 500 元，運費 50 元。
//@ ensures total < 500 ==> \result === 50
export function shippingFee(total: number): number {
  return total >= 500 ? 0 : 50;
}

// 應付金額：小計扣掉折價券，最低 0 元。
//@ requires subtotal >= 0
//@ requires coupon >= 0
//@ ensures coupon <= subtotal ==> \result === subtotal - coupon
//@ ensures coupon > subtotal ==> \result === 0
export function payable(subtotal: number, coupon: number): number {
  return coupon <= subtotal ? subtotal - coupon : 0;
}

// 結帳運費：免運門檻看折抵後的金額。
//@ requires subtotal >= 0
//@ requires coupon >= 0
//@ ensures subtotal - coupon >= 500 ==> \result === 0
//@ ensures subtotal - coupon < 500 ==> \result === 50
export function checkoutFee(subtotal: number, coupon: number): number {
  return shippingFee(payable(subtotal, coupon));
}
