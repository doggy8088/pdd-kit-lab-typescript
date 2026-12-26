import «shipping.def»

set_option velvet.semantics.termination "total"

prove_correct shippingFee by
  velvet_vcgen [shippingFee] with (expose_names; try finish)
  all_goals (unfold Pure.shippingFee; grind)
