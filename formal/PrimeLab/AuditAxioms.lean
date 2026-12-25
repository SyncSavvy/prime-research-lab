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

#print axioms PrimeLab.Geometry.divisorMoment_prime
#print axioms PrimeLab.Geometry.composite_lt_prime_of_divisorMoment_eq
#print axioms PrimeLab.Geometry.sq_add_sq_sq_mod_32_of_odd
#print axioms PrimeLab.Geometry.divisorMoment_two_odd_mod_32
#print axioms PrimeLab.Geometry.odd_prime_composite_collision_cFun_mod_8
#print axioms PrimeLab.Geometry.odd_prime_pow_cFun_mod_8_iff
#print axioms PrimeLab.Geometry.odd_prime_pow_collision_mod_16
#print axioms PrimeLab.Geometry.mixedParityDivisorPairs_card_eq_tau
#print axioms PrimeLab.Geometry.divisorMoment_two_even_v1_mod_16
#print axioms PrimeLab.Geometry.divisorMoment_two_even_vge2_mod_16
#print axioms PrimeLab.Geometry.even_prime_composite_collision_tau_mod_16
#print axioms PrimeLab.Geometry.no_prime_collision_pow_two

#print axioms PrimeLab.Analysis.isSquareIndicator_one

#print axioms PrimeLab.Spectral.energy_shift_mul
#print axioms PrimeLab.Spectral.ord_pair_card_eq_tau
#print axioms PrimeLab.Spectral.sym_add_anti_eq_tau
#print axioms PrimeLab.Spectral.two_mul_sym_eq_tau_add_sq
#print axioms PrimeLab.Spectral.sym_card_eq_cFun
#print axioms PrimeLab.Spectral.tauStar_one
#print axioms PrimeLab.Spectral.cStar_one
#print axioms PrimeLab.Spectral.two_mul_cStar_eq_tauStar
#print axioms PrimeLab.Spectral.tauStar_eq_two_pow_omega
#print axioms PrimeLab.Spectral.cStar_prime_pow
#print axioms PrimeLab.Spectral.specMoment_zero_eq_cFun
#print axioms PrimeLab.Spectral.specMoment_decomp
#print axioms PrimeLab.Spectral.sym_card_decomp

#print axioms PrimeLab.Geometry.local_energy_bias_variance
#print axioms PrimeLab.Geometry.sieve_law_of_total_variance
#print axioms PrimeLab.Geometry.sieve_increment_cs_nonneg
#print axioms PrimeLab.Geometry.crt_coprime_indicator_mul
#print axioms PrimeLab.Geometry.crt_zmod_sum_factor
#print axioms PrimeLab.Geometry.sieve_mean_conservation
#print axioms PrimeLab.Geometry.sieve_recurrence_p_ge_H
#print axioms PrimeLab.Geometry.sieve_energy_H_one
#print axioms PrimeLab.Geometry.sieve_energy_corr_expansion
#print axioms PrimeLab.Geometry.corr_single_prime_dvd
#print axioms PrimeLab.Geometry.corr_single_prime_not_dvd
#print axioms PrimeLab.Geometry.norm_corr_single_prime_factors

#print axioms PrimeLab.Geometry.contrast_sigma_sq_eq
#print axioms PrimeLab.Geometry.contrast_sum_eq_zero
#print axioms PrimeLab.Geometry.contrast_sq_sum_eq
#print axioms PrimeLab.Geometry.contrast_eq_liouville
#print axioms PrimeLab.Geometry.zero_ext_window_energy_eq_autocorr
#print axioms PrimeLab.Geometry.card_powersetCard_mem
#print axioms PrimeLab.Geometry.card_powersetCard_pair_mem
#print axioms PrimeLab.Geometry.hypergeom_window_expectation_algebra
#print axioms PrimeLab.Geometry.powersetCard_window_sq_avg
#print axioms PrimeLab.Geometry.contrast_defect_diagonal_cancel
#print axioms PrimeLab.Geometry.contrast_defect_at_one
#print axioms PrimeLab.Geometry.stratum_variance_eq
#print axioms PrimeLab.Geometry.stratified_reduces_to_global
#print axioms PrimeLab.Geometry.contrast_polarization_identity
#print axioms PrimeLab.Geometry.contrast_defect_at_two_of_no_adj

#print axioms PrimeLab.Geometry.collision_unit_residue
#print axioms PrimeLab.Geometry.moment_two_mod_three
#print axioms PrimeLab.Geometry.variance_gap_sum
#print axioms PrimeLab.Geometry.prime_pow_succ_le_sq
#print axioms PrimeLab.Geometry.prime_pow_succ_eq_sq_iff
#print axioms PrimeLab.Geometry.grid_no_sol_of_even
#print axioms PrimeLab.Geometry.grid_sol_of_odd
#print axioms PrimeLab.Geometry.shifted_gcd_le_min
#print axioms PrimeLab.Geometry.shifted_gcd_strict_witness
#print axioms PrimeLab.Geometry.shifted_le_gcd_iff
#print axioms PrimeLab.Geometry.shifted_div_refl
#print axioms PrimeLab.Geometry.shifted_div_antisymm
#print axioms PrimeLab.Geometry.shifted_div_trans
#print axioms PrimeLab.Geometry.shifted_gcd_self
#print axioms PrimeLab.Geometry.shifted_gcd_pow2_witness
#print axioms PrimeLab.Geometry.sum_centered_eq_zero
#print axioms PrimeLab.Geometry.three_mul_sum_sq_centered
#print axioms PrimeLab.Geometry.curvature_cancel_nat
#print axioms PrimeLab.Geometry.weighted_var_identity
#print axioms PrimeLab.Geometry.weighted_var_nonneg
#print axioms PrimeLab.Geometry.weighted_var_pos_of_two
#print axioms PrimeLab.Geometry.weighted_curv_neg
#print axioms PrimeLab.Geometry.curvature_sub_identity
#print axioms PrimeLab.Geometry.single_euler_curv_const
#print axioms PrimeLab.Geometry.quadratic_r_recovery
#print axioms PrimeLab.Geometry.gram_quadForm_eq_sum_sq
#print axioms PrimeLab.Geometry.gram_quadForm_nonneg
#print axioms PrimeLab.Geometry.hankel_quadForm_eq_sum_sq
#print axioms PrimeLab.Geometry.hankel_quadForm_nonneg
#print axioms PrimeLab.Geometry.shifted_hankel_quadForm_eq_sum_sq
#print axioms PrimeLab.Geometry.shifted_hankel_quadForm_nonneg
#print axioms PrimeLab.Geometry.hankel_two_by_two_nonneg
#print axioms PrimeLab.Geometry.rational_diff_sq_identity
#print axioms PrimeLab.Geometry.floor_sqrt_rat_iff
#print axioms PrimeLab.Geometry.half_round_sq_iff
#print axioms PrimeLab.Geometry.rev_embed_cond

#print axioms PrimeLab.Geometry.chi4_mul
#print axioms PrimeLab.Geometry.chi4_sq_of_odd
#print axioms PrimeLab.Geometry.chi4_odd_values
#print axioms PrimeLab.Geometry.chi4_pow
#print axioms PrimeLab.Geometry.phaseRe_odd_pair
#print axioms PrimeLab.Geometry.phaseIm_odd_pair
#print axioms PrimeLab.Geometry.reFormula_pos_of_ge_six
#print axioms PrimeLab.Geometry.reFormula_eq_zero_iff
#print axioms PrimeLab.Geometry.two_adic_obstruction_re
#print axioms PrimeLab.Geometry.parity_obstruction_pm_one
#print axioms PrimeLab.Geometry.counterexample_n16
#print axioms PrimeLab.Geometry.first_cancellations_10_96
#print axioms PrimeLab.Geometry.band_pair_identity
#print axioms PrimeLab.Geometry.Se_dominant_even
#print axioms PrimeLab.Geometry.Se_dominant_odd
#print axioms PrimeLab.Geometry.Se_dominant_r1_iff
#print axioms PrimeLab.Geometry.Se_prime_mod3_band
#print axioms PrimeLab.Geometry.Se_prime_mod3_eq_zero_of_empty_band
#print axioms PrimeLab.Geometry.finite_clock_periodicity

#print axioms PrimeLab.Geometry.LayerClocks.birth_iff_square
#print axioms PrimeLab.Geometry.LayerClocks.birth_iff_half
#print axioms PrimeLab.Geometry.LayerClocks.tick_step
#print axioms PrimeLab.Geometry.LayerClocks.tick_at_birth
#print axioms PrimeLab.Geometry.LayerClocks.last_tick
#print axioms PrimeLab.Geometry.LayerClocks.recover_column
#print axioms PrimeLab.Geometry.LayerClocks.recover_injective
#print axioms PrimeLab.Geometry.LayerClocks.birth_iff_tick
#print axioms PrimeLab.Geometry.LayerClocks.birth_iff_held
#print axioms PrimeLab.Geometry.LayerClocks.held_from_tick
#print axioms PrimeLab.Geometry.LayerClocks.wait_from_tick
#print axioms PrimeLab.Geometry.LayerClocks.future_phase
#print axioms PrimeLab.Geometry.LayerClocks.future_plateau
#print axioms PrimeLab.Geometry.LayerClocks.wait_one_iff
#print axioms PrimeLab.Geometry.LayerClocks.next_square
#print axioms PrimeLab.Geometry.LayerClocks.toBirth_one
#print axioms PrimeLab.Geometry.LayerClocks.last_held_le_two
#print axioms PrimeLab.Geometry.LayerClocks.wait_step
#print axioms PrimeLab.Geometry.LayerClocks.wait_hit
#print axioms PrimeLab.Geometry.LayerClocks.clock_alignment
#print axioms PrimeLab.Geometry.LayerClocks.floors_mono
#print axioms PrimeLab.Geometry.LayerClocks.floors_step
#print axioms PrimeLab.Geometry.LayerClocks.heading_step
#print axioms PrimeLab.Geometry.LayerClocks.only_base
#print axioms PrimeLab.Geometry.LayerClocks.old_iff_no_hits
#print axioms PrimeLab.Geometry.LayerClocks.rigid_iff_no_hits
#print axioms PrimeLab.Geometry.LayerClocks.old_at_birth
#print axioms PrimeLab.Geometry.LayerClocks.rigid_iff_prime
#print axioms PrimeLab.Geometry.LayerClocks.rigid_iff_clocks
#print axioms PrimeLab.Geometry.LayerClocks.edgeCost_zero
#print axioms PrimeLab.Geometry.LayerClocks.costSum_zero
#print axioms PrimeLab.Geometry.LayerClocks.edgeCost_ne_one
#print axioms PrimeLab.Geometry.LayerClocks.costSum_ne_one
#print axioms PrimeLab.Geometry.LayerClocks.D_one_iff
#print axioms PrimeLab.Geometry.LayerClocks.D_zero_iff_rigid
#print axioms PrimeLab.Geometry.LayerClocks.D_zero_iff_prime
#print axioms PrimeLab.Geometry.LayerClocks.old_iff_prime_or_prime_square
#print axioms PrimeLab.Geometry.LayerClocks.forecast_before_birth
#print axioms PrimeLab.Geometry.LayerClocks.forecast_from_last
#print axioms PrimeLab.Geometry.LayerClocks.boundary_blocked
#print axioms PrimeLab.Geometry.LayerClocks.heading_birth
#print axioms PrimeLab.Geometry.LayerClocks.moving_examples
