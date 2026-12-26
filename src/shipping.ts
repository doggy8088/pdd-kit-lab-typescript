// 運費規則：滿 500 元免運，否則運費 50 元。
//@ requires total >= 0
// 滿 500 元免運。
//@ ensures total >= 500 ==> \result === 0
// 未滿 500 元，運費 50 元。
//@ ensures total < 500 ==> \result === 50
export function shippingFee(total: number): number {
  return total >= 500 ? 0 : 50;
}
