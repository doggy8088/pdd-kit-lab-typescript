import Lake
open Lake DSL
require LemmaScript from ".pdd-kit/vendor/LemmaScript"
package app where
  packagesDir := ".pdd-kit/vendor/LemmaScript/.lake/packages"
@[default_target]
lean_lib Shipping where
  srcDir := "src"
  roots := #[`«shipping.types», `«shipping.def», `«shipping.proof»]
