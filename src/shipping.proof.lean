import «shipping.def»

set_option velvet.semantics.termination "total"

prove_correct shippingFee by
  velvet_vcgen [shippingFee] with (expose_names; try finish)
  all_goals (unfold Pure.shippingFee; grind)

prove_correct payable by
  velvet_vcgen [payable] with (expose_names; try finish)
  all_goals (unfold Pure.payable; grind)

prove_correct checkoutFee by
  velvet_vcgen [checkoutFee] with (expose_names; try finish)
  all_goals (unfold Pure.checkoutFee Pure.shippingFee Pure.payable; grind)
