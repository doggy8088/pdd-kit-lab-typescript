// 運費規則：滿 500 元免運，否則運費 50 元。
export function shippingFee(total: number): number {
  return total > 500 ? 0 : 50;
}
