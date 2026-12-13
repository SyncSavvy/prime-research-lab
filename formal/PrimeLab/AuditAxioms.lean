import PrimeLab

/-!
# Automated Transitive Axiom Audit (`formal/PrimeLab/AuditAxioms.lean`)

Invoked by `scripts/audit-lean-axioms.mjs` and `.github/workflows/ci-lean.yml`
to inspect transitive axioms for EVERY certified theorem in `PrimeLab`.
Allowed axioms: `propext`, `Classical.choice`, `Quot.sound` ONLY.
-/

#print axioms PrimeLab.Foundations.one_not_prime
#print axioms PrimeLab.Foundations.prime_ge_two

#print axioms PrimeLab.Primes.prod_expVec_eq_self
#print axioms PrimeLab.Primes.expVec_one
#print axioms PrimeLab.Primes.expVec_mul
#print axioms PrimeLab.Primes.expVec_prime
#print axioms PrimeLab.Primes.expVec_mulPrime
#print axioms PrimeLab.Primes.primeTrans_comm
#print axioms PrimeLab.Primes.primeTrans_iterate

#print axioms PrimeLab.Primes.phi_ne_zero
#print axioms PrimeLab.Primes.expVec_phi
#print axioms PrimeLab.Primes.expVec_mul_add_mul
#print axioms PrimeLab.Primes.coprime_add_not_dvd_left
#print axioms PrimeLab.Primes.coprime_add_disjoint_support
#print axioms PrimeLab.Primes.add_support_nonempty
#print axioms PrimeLab.Primes.expVec_min_le_add
#print axioms PrimeLab.Primes.expVec_add_eq_left_of_lt
#print axioms PrimeLab.Primes.expVec_add_eq_min_of_ne
#print axioms PrimeLab.Primes.transportedAdd_min_le
#print axioms PrimeLab.Primes.transportedAdd_eq_min_of_ne
#print axioms PrimeLab.Primes.expVec_add_jump_iff
#print axioms PrimeLab.Primes.expVec_add_two_strict_jump

#print axioms PrimeLab.Geometry.cFun_one
#print axioms PrimeLab.Geometry.cFun_prime
#print axioms PrimeLab.Geometry.cFun_eq_one_iff_prime
#print axioms PrimeLab.Geometry.fermat_diff_squares
#print axioms PrimeLab.Geometry.fermat_sum_squares

#print axioms PrimeLab.Geometry.divisorMoment_at_one
#print axioms PrimeLab.Geometry.excessMoment_at_one
#print axioms PrimeLab.Geometry.two_mul_divisorMoment_eq
#print axioms PrimeLab.Geometry.orderedDivisorMoment_eq_binom_sum
#print axioms PrimeLab.Geometry.two_mul_divisorMoment_eq_binom
#print axioms PrimeLab.Geometry.divisorMoment_zero_eq_cFun
#print axioms PrimeLab.Geometry.excessMoment_eq_sum_erase
#print axioms PrimeLab.Geometry.composite_excessMoment_ge
#print axioms PrimeLab.Geometry.excessMoment_eq_zero_iff_prime
#print axioms PrimeLab.Geometry.excessMoment_zero_eq_one_iff
#print axioms PrimeLab.Geometry.excessMoment_prime_sq

#print axioms PrimeLab.Analysis.isSquareIndicator_one
