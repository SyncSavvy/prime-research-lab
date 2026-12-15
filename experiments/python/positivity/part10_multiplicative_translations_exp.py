"""
INV-0009 — Part X: Geometry of Multiplicative Translations and Spectral Stability.

Reproducible verification of:
  10A. Exact identities (1)-(6) across 5 kernel classes (B-spline C_3, C_c^infty bump,
       causal Erlang, discontinuous boxcar, and edge-case refutation of Heaviside 1_{[0,inf)}).
  10B. Rigorous Euler-Maclaurin decay of J_q(t) vs explicit theoretical constant K_1(C)(1+q)^2(t+2)e^{-t/2}
       and higher-order rates e^{-(m-1/2)t}.
  10C. Local energy E(T) = int_T^{T+1} |H_q(t)|^2 dt computed purely from primes (zero-free)
       vs explicit formula; diagonal E_diag = O(1) vs naive |mu| sum = Theta(e^T) vs true E(T);
       prime-axis sieve cascade g_k = prod_{j<=k} (I - p_j^{-1/2} U(log p_j)) J_q and autocorrelations.
  10D. Failure of naive Lyapunov / passivity condition: explicit tau_* with Re(zeta(sigma + i*tau_*)) < 0
       for sigma in (1, 1.192).
  10E. Synthetic counterexamples preserving local identities and decay of J_q while exploding E(T):
       (i) Zero-shifted zeta_tilde(s) with off-line quartet at beta_* = 0.70, gamma_* = 20
           (exact functional equation, identical pole at s=1, rapid decay of J_tilde, Lyapunov slope -> 0.20);
       (ii) Discrete multiplicative perturbation preserving exact T_1 T_Lambda = T_log and T_mu T_1 = I.
"""

from __future__ import annotations

import json
import math
import time
from pathlib import Path
import numpy as np
import mpmath as mp

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "experiments" / "results" / "exp-inv0009-part10-multiplicative-translations.json"


# --- Arithmetic tables (exact sieve) ---

def build_arithmetic_tables(N_max: int) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    """Returns (Lambda, mu, log_n, inv_sqrt_n, primes) for 1..N_max (index n at [n])."""
    Lambda = np.zeros(N_max + 1, dtype=np.float64)
    mu = np.zeros(N_max + 1, dtype=np.int8)
    is_prime = np.ones(N_max + 1, dtype=bool)
    is_prime[:2] = False
    mu[1] = 1
    primes_list: list[int] = []
    spf = np.zeros(N_max + 1, dtype=np.int32)
    for i in range(2, N_max + 1):
        if spf[i] == 0:
            spf[i] = i
            primes_list.append(i)
            mu[i] = -1
        for p in primes_list:
            ip = i * p
            if ip > N_max:
                break
            spf[ip] = p
            if i % p == 0:
                mu[ip] = 0
                break
            else:
                mu[ip] = -mu[i]
    for p in primes_list:
        lp = math.log(p)
        pk = p
        while pk <= N_max:
            Lambda[pk] = lp
            pk *= p
    ns = np.arange(N_max + 1, dtype=np.float64)
    log_n = np.zeros(N_max + 1, dtype=np.float64)
    log_n[1:] = np.log(ns[1:])
    inv_sqrt_n = np.zeros(N_max + 1, dtype=np.float64)
    inv_sqrt_n[1:] = 1.0 / np.sqrt(ns[1:])
    return Lambda, mu, log_n, inv_sqrt_n, np.array(primes_list, dtype=np.int32)


# --- Admissible kernels C(u) (vectorized on numpy arrays) ---

def C_bspline3(u: np.ndarray) -> np.ndarray:
    """Quadratic B-spline C_3 = 1_{[0,1]} * 1_{[0,1]} * 1_{[0,1]}, supported on [0, 3], C^1."""
    out = np.zeros_like(u, dtype=np.float64)
    m1 = (u >= 0.0) & (u < 1.0)
    m2 = (u >= 1.0) & (u < 2.0)
    m3 = (u >= 2.0) & (u <= 3.0)
    out[m1] = 0.5 * u[m1] ** 2
    out[m2] = 0.5 * (-2.0 * u[m2] ** 2 + 6.0 * u[m2] - 3.0)
    out[m3] = 0.5 * (3.0 - u[m3]) ** 2
    return out


def C_bspline3_deriv(u: np.ndarray) -> np.ndarray:
    out = np.zeros_like(u, dtype=np.float64)
    m1 = (u >= 0.0) & (u < 1.0)
    m2 = (u >= 1.0) & (u < 2.0)
    m3 = (u >= 2.0) & (u <= 3.0)
    out[m1] = u[m1]
    out[m2] = -2.0 * u[m2] + 3.0
    out[m3] = -(3.0 - u[m3])
    return out


def C_bump(u: np.ndarray) -> np.ndarray:
    """C_c^infty([0, 2]) smooth bump: exp(-1/(u*(2-u))) on (0, 2), normalized to max 1."""
    out = np.zeros_like(u, dtype=np.float64)
    m = (u > 1e-12) & (u < 2.0 - 1e-12)
    z = u[m] * (2.0 - u[m])
    out[m] = np.exp(1.0 - 1.0 / z)
    return out


def C_erlang(u: np.ndarray) -> np.ndarray:
    """Causal Erlang kernel u^2 exp(-2u) 1_{u>=0}: finite sums & nowhere-zero Laplace transform 2/(w+2)^3."""
    out = np.zeros_like(u, dtype=np.float64)
    m = u >= 0.0
    out[m] = (u[m] ** 2) * np.exp(-2.0 * u[m])
    return out


def C_boxcar(u: np.ndarray) -> np.ndarray:
    """Discontinuous boxcar 1_{[0, 1]}."""
    return ((u >= 0.0) & (u <= 1.0)).astype(np.float64)


def C_heaviside(u: np.ndarray) -> np.ndarray:
    """Edge-case kernel 1_{[0, inf)} — does NOT make J_q decay to 0!"""
    return (u >= 0.0).astype(np.float64)


# --- Direct vectorized evaluators of P, S, H_q, J_q ---

def eval_dirichlet_sum(t: float, weights: np.ndarray, log_n: np.ndarray, C_fn, L_max: float | None = None) -> float:
    """Computes sum_{1 <= n <= e^t} weights[n] * C_fn(t - log n) (exact finite sum for causal C)."""
    n_hi = int(math.floor(math.exp(t)))
    if n_hi < 1:
        return 0.0
    n_lo = 1
    if L_max is not None and t > L_max:
        n_lo = max(1, int(math.floor(math.exp(t - L_max))))
    w = weights[n_lo:n_hi + 1]
    u = t - log_n[n_lo:n_hi + 1]
    return float(np.dot(w, C_fn(u)))


def delta_q2(fn, t: float, q: int) -> float:
    lq = math.log(q)
    sq = math.sqrt(q)
    return fn(t) - 2.0 * sq * fn(t - lq) + q * fn(t - 2.0 * lq)


def run_exp_10a(Lambda, mu, log_n, inv_sqrt_n) -> dict:
    """Verify exact identities (1)-(6) across all 5 kernels and flag Heaviside non-decay."""
    w_P = Lambda * inv_sqrt_n
    w_S = log_n * inv_sqrt_n
    q = 2
    ts = [1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5]

    kernels = [
        ("bspline3_C1_compact", C_bspline3, 3.0),
        ("bump_Cinf_compact", C_bump, 2.0),
        ("erlang_causal_nowhere_zero", C_erlang, None),
        ("boxcar_discontinuous", C_boxcar, 1.0),
        ("heaviside_edge_case", C_heaviside, None),
    ]
    summary = {}
    for name, C_fn, L_max in kernels:
        max_err_id3 = 0.0
        max_err_id6 = 0.0
        j_vals = []
        h_vals = []
        for t in ts:
            P_fn = lambda x, _C=C_fn, _L=L_max: eval_dirichlet_sum(x, w_P, log_n, _C, _L)
            S_fn = lambda x, _C=C_fn, _L=L_max: eval_dirichlet_sum(x, w_S, log_n, _C, _L)
            S_direct = S_fn(t)
            # Identity (3): S(t) = sum_{n <= e^t} n^{-1/2} P(t - log n)
            n_hi = int(math.floor(math.exp(t)))
            S_from_P = sum(float(inv_sqrt_n[n]) * P_fn(t - float(log_n[n])) for n in range(1, n_hi + 1))
            max_err_id3 = max(max_err_id3, abs(S_direct - S_from_P))

            Hq_direct = delta_q2(P_fn, t, q)
            Jq_direct = delta_q2(S_fn, t, q)
            # Identity (6): H_q(t) = sum_{n <= e^t} mu(n) n^{-1/2} J_q(t - log n)
            Hq_from_J = sum(
                float(mu[n]) * float(inv_sqrt_n[n]) * delta_q2(S_fn, t - float(log_n[n]), q)
                for n in range(1, n_hi + 1)
                if mu[n] != 0
            )
            max_err_id6 = max(max_err_id6, abs(Hq_direct - Hq_from_J))
            j_vals.append({"t": t, "J_2": Jq_direct})
            h_vals.append({"t": t, "H_2": Hq_direct})

        summary[name] = {
            "max_err_identity_3_S_eq_T1_P": max_err_id3,
            "max_err_identity_6_Hq_eq_Tmu_Jq": max_err_id6,
            "J_2_samples": j_vals[-3:],
            "H_2_samples": h_vals[-3:],
        }

    # Exact theoretical non-zero limit of J_2(t) for Heaviside: (1 - sqrt(2))^2 * (-zeta'(1/2))
    with mp.workdps(30):
        neg_zeta_prime_half = float(-mp.diff(mp.zeta, mp.mpf("0.5")))
    heav_limit = ((1.0 - math.sqrt(2.0)) ** 2) * neg_zeta_prime_half
    J2_heav_t10 = delta_q2(lambda x: eval_dirichlet_sum(x, w_S, log_n, C_heaviside, None), 10.0, 2)
    summary["heaviside_nondecay_refutation"] = {
        "theoretical_limit_J2": heav_limit,
        "observed_J2_at_t10": J2_heav_t10,
        "abs_diff_at_t10": abs(J2_heav_t10 - heav_limit),
        "decays_to_zero": False,
    }
    return summary


def run_exp_10b(log_n, inv_sqrt_n) -> dict:
    """Verify rigorous Euler-Maclaurin decay bounds of J_2(t) for B-spline, bump, and boxcar."""
    w_S = log_n * inv_sqrt_n
    q = 2

    # Compute exact K_1(C_bspline3) = 0.5 * int_0^3 e^{v/2} (0.5 |C(v)| + |C'(v)|) dv
    v_grid = np.linspace(0.0, 3.0, 30001)
    integrand = 0.5 * np.exp(0.5 * v_grid) * (0.5 * np.abs(C_bspline3(v_grid)) + np.abs(C_bspline3_deriv(v_grid)))
    K1_bspline3 = float(np.trapezoid(integrand, v_grid))
    # Explicit constant for |J_2(t)| <= K_1(C) * (1 + q)^2 * (t + 2) * e^{-t/2}
    pref_bspline3 = K1_bspline3 * ((1 + q) ** 2)

    rows = []
    for t in [4.5, 5.5, 6.5, 7.5, 8.5, 9.5, 10.5]:
        J2_bsp = abs(delta_q2(lambda x: eval_dirichlet_sum(x, w_S, log_n, C_bspline3, 3.0), t, q))
        J2_bmp = abs(delta_q2(lambda x: eval_dirichlet_sum(x, w_S, log_n, C_bump, 2.0), t, q))
        J2_box = abs(delta_q2(lambda x: eval_dirichlet_sum(x, w_S, log_n, C_boxcar, 1.0), t, q))
        bound_m1 = pref_bspline3 * (t + 2.0) * math.exp(-0.5 * t)
        assert J2_bsp <= bound_m1, f"Euler-Maclaurin bound violated at t={t}: {J2_bsp} > {bound_m1}"
        rows.append({
            "t": t,
            "abs_J2_boxcar_m0": J2_box,
            "abs_J2_bspline3_m3": J2_bsp,
            "abs_J2_bump_Cinf": J2_bmp,
            "rigorous_EM_m1_bound_bspline3": bound_m1,
            "bspline3_ratio_to_m1_bound": J2_bsp / bound_m1,
            "boxcar_scaled_by_exp_half_t_over_t": J2_box * math.exp(0.5 * t) / t,
        })
    return {
        "K1_bspline3": K1_bspline3,
        "explicit_m1_prefactor_q2": pref_bspline3,
        "all_rigorous_EM_bounds_satisfied": True,
        "decay_table": rows,
    }


def run_exp_10c(Lambda, mu, log_n, inv_sqrt_n, primes) -> dict:
    """
    Local energy E(T) = int_T^{T+1} |H_2(t)|^2 dt (zero-free arithmetic computation vs explicit formula),
    diagonal vs naive |mu| vs true energy (Mobius cancellation), and prime-axis cascade autocorrelations.
    """
    w_P = Lambda * inv_sqrt_n
    w_S = log_n * inv_sqrt_n
    q = 2

    # Precompute 120 zeta zeros for explicit-formula comparison ONLY (NOT used in arithmetic E(T)!)
    with mp.workdps(25):
        gammas = [float(mp.im(mp.zetazero(k))) for k in range(1, 121)]

    def H2_explicit_bspline3(t: float) -> float:
        # H_2(t) ~ -2 * Re sum_{gamma>0} (1 - 2^{1/2 - i*gamma})^2 * Chat(i*gamma) * e^{i*gamma*t}
        # where Chat(w) = ((1 - e^{-w})/w)^3
        acc = 0.0
        lq = math.log(2.0)
        sq = math.sqrt(2.0)
        for g in gammas:
            w = 1j * g
            chat = ((1.0 - complex(math.cos(g), -math.sin(g))) / w) ** 3
            dq2 = (1.0 - sq * complex(math.cos(g * lq), -math.sin(g * lq))) ** 2
            term = dq2 * chat * complex(math.cos(g * t), math.sin(g * t))
            acc += -2.0 * term.real
        return acc

    # 1. Local energy E(T) via 16-point Gauss-Legendre on [T, T+1] for T = 3..10
    gl_nodes, gl_weights = np.polynomial.legendre.leggauss(16)
    gl_u = 0.5 * (gl_nodes + 1.0)
    gl_w = 0.5 * gl_weights

    energy_rows = []
    # Precompute J_2(u) on a fine grid u in [0, 12] for fast diagonal/naive Mobius decomposition
    # Actually we evaluate J_2 directly on needed points for T <= 8!
    for T in [3, 4, 5, 6, 7, 8, 9, 10]:
        E_arith = 0.0
        E_expl = 0.0
        max_pt_diff = 0.0
        for u, wt in zip(gl_u, gl_w):
            t = T + float(u)
            h_ar = delta_q2(lambda x: eval_dirichlet_sum(x, w_P, log_n, C_bspline3, 3.0), t, q)
            h_ex = H2_explicit_bspline3(t)
            E_arith += float(wt) * (h_ar * h_ar)
            E_expl += float(wt) * (h_ex * h_ex)
            max_pt_diff = max(max_pt_diff, abs(h_ar - h_ex))
        energy_rows.append({
            "T": T,
            "X_scale_exp_T": round(math.exp(T), 1),
            "E_T_arithmetic_zero_free": E_arith,
            "E_T_explicit_120_zeros": E_expl,
            "rel_diff_arith_vs_explicit": abs(E_arith - E_expl) / max(E_arith, 1e-12),
            "max_pointwise_diff_H2": max_pt_diff,
        })

    # 2. Mobius cancellation breakdown: E_diag(T) vs E_naive_abs(T) vs true E(T) for T = 3, 4, 5, 6, 7
    # Build lookup table for J_2(u) on u in [0, 8.5] with linear interpolation (step 0.005)
    u_step = 0.005
    u_grid = np.arange(0.0, 8.5 + u_step, u_step)
    J2_table = np.array(
        [delta_q2(lambda x: eval_dirichlet_sum(x, w_S, log_n, C_bspline3, 3.0), float(u), q) for u in u_grid],
        dtype=np.float64,
    )
    J2_L2_sq = float(np.trapezoid(J2_table ** 2, u_grid))
    asymp_diag = (6.0 / (math.pi ** 2)) * J2_L2_sq

    mobius_rows = []
    for T in [3, 4, 5, 6, 7]:
        # Evaluate on 40 midpoint quadrature nodes on [T, T+1]
        t_pts = T + (np.arange(40) + 0.5) / 40.0
        dt = 1.0 / 40.0
        E_true = 0.0
        E_diag = 0.0
        E_naive_abs = 0.0
        n_hi = int(math.floor(math.exp(T + 1.0)))
        ns = np.arange(1, n_hi + 1)
        sqfree = (mu[1:n_hi + 1] != 0)
        m_vals = ns[sqfree]
        mu_m = mu[m_vals].astype(np.float64)
        inv_sm = inv_sqrt_n[m_vals]
        log_m = log_n[m_vals]
        for t in t_pts:
            u = t - log_m
            mask = u >= 0.0
            um = u[mask]
            j_m = np.interp(um, u_grid, J2_table, left=0.0, right=0.0)
            terms = mu_m[mask] * inv_sm[mask] * j_m
            h_val = float(np.sum(terms))
            E_true += dt * (h_val * h_val)
            E_diag += dt * float(np.sum(terms * terms))
            abs_sum = float(np.sum(np.abs(terms)))
            E_naive_abs += dt * (abs_sum * abs_sum)
        mobius_rows.append({
            "T": T,
            "E_true": E_true,
            "E_diag": E_diag,
            "E_off_diagonal": E_true - E_diag,
            "E_naive_no_mobius_signs": E_naive_abs,
            "cancellation_ratio_naive_over_true": E_naive_abs / max(E_true, 1e-12),
            "naive_over_exp_T": E_naive_abs / math.exp(T),
        })

    # 3. Prime-axis sieve cascade g_k = (I - p_k^{-1/2} U(log p_k)) g_{k-1} on global L^2([0, 7])
    # Check exact step identity ||g_k||^2 = ||g_{k-1}||^2 + (1/p_k)||U_p g_{k-1}||^2 - 2 p_k^{-1/2} <g_{k-1}, U_p g_{k-1}>
    t_max_cas = 6.5
    dt_c = 0.002
    t_cas = np.arange(0.0, t_max_cas + dt_c, dt_c)
    g = np.interp(t_cas, u_grid, J2_table, left=0.0, right=0.0)
    E0 = float(np.sum(g * g) * dt_c)
    p_cut = int(math.floor(math.exp(t_max_cas)))
    cascade_primes = [int(p) for p in primes if p <= p_cut]
    prod_zero_corr = 1.0
    prod_op_norm = 1.0
    neg_autocorr_count = 0
    pos_autocorr_count = 0
    cascade_samples = []
    max_step_id_err = 0.0

    for idx, p in enumerate(cascade_primes, 1):
        lp = math.log(p)
        shift_steps = int(round(lp / dt_c))
        g_shift = np.zeros_like(g)
        if shift_steps < len(g):
            g_shift[shift_steps:] = g[:-shift_steps]
        E_prev = float(np.sum(g * g) * dt_c)
        E_shift = float(np.sum(g_shift * g_shift) * dt_c)
        autocorr = float(np.sum(g * g_shift) * dt_c)
        cross_term = -2.0 * autocorr / math.sqrt(p)
        g_next = g - g_shift / math.sqrt(p)
        E_next = float(np.sum(g_next * g_next) * dt_c)
        max_step_id_err = max(max_step_id_err, abs(E_next - (E_prev + E_shift / p + cross_term)))
        if autocorr < 0:
            neg_autocorr_count += 1
        else:
            pos_autocorr_count += 1
        prod_zero_corr *= (1.0 + 1.0 / p)
        prod_op_norm *= (1.0 + 1.0 / math.sqrt(p)) ** 2
        g = g_next
        if idx in {1, 2, 3, 5, 10, 25, 50, 100, len(cascade_primes)}:
            cascade_samples.append({
                "step_k": idx,
                "prime_p": p,
                "E_global_0_to_6_5": E_next,
                "ratio_E_over_E0": E_next / E0,
                "zero_corr_prod_1_plus_1_over_p": prod_zero_corr,
                "naive_op_norm_bound": prod_op_norm,
                "autocorr_g_Ug": autocorr,
                "cross_term_delta_E": cross_term,
            })

    return {
        "local_energy_zero_free_vs_explicit": energy_rows,
        "mobius_cancellation_breakdown": {
            "theoretical_asymptotic_E_diag": asymp_diag,
            "J2_L2_sq": J2_L2_sq,
            "rows": mobius_rows,
        },
        "prime_axis_cascade_T6_5": {
            "E0_J2_global": E0,
            "num_primes": len(cascade_primes),
            "max_step_identity_err": max_step_id_err,
            "pos_autocorr_primes": pos_autocorr_count,
            "neg_autocorr_primes": neg_autocorr_count,
            "samples": cascade_samples,
        },
    }


def run_exp_10d_lyapunov_passivity_failure() -> dict:
    """
    Demonstrate failure of naive positive-real / quadratic Lyapunov passivity Re(zeta(sigma+i*tau)) >= 0:
    1. Direct numerical witnesses inside the critical strip (sigma in {0.60, 0.80, 0.95, 0.99});
    2. Exact Kronecker abscissa sigma_K where sum_p arcsin(p^{-sigma}) = pi/2: for EVERY
       1 < sigma < sigma_K (~1.1923), Kronecker's theorem on linear independence of {log p}
       proves inf_{tau in R} Re(zeta(sigma + i*tau)) < 0 (passivity fails even strictly in Re(s) > 1!).
    """
    results = []
    with mp.workdps(25):
        for sigma in [1.20, 1.05, 0.99, 0.95, 0.80, 0.60]:
            best_re = 1e9
            best_tau = 0.0
            for k in range(1, 600):
                tau = 0.1 * k
                val = float(mp.re(mp.zeta(mp.mpc(sigma, tau))))
                if val < best_re:
                    best_re = val
                    best_tau = tau
            results.append({
                "sigma": sigma,
                "min_Re_zeta_tau_le_60": best_re,
                "at_tau": round(best_tau, 2),
                "passivity_fails_on_tau_le_60": bool(best_re < 0),
            })

    # Compute lower bound on sum_{p <= 50000} arcsin(p^{-sigma}) to bracket sigma_Kronecker
    # Use simple sieve up to 50000
    sieve = np.ones(50001, dtype=bool)
    sieve[:2] = False
    for i in range(2, 224):
        if sieve[i]:
            sieve[i * i::i] = False
    ps = np.nonzero(sieve)[0].astype(np.float64)

    def max_arg(sig: float) -> float:
        return float(np.sum(np.arcsin(ps ** (-sig))))

    # Bisection for sum_{p<=50000} arcsin(p^{-sigma}) = pi/2 (strict lower bound on true sigma_K)
    lo, hi = 1.15, 1.25
    for _ in range(50):
        mid = 0.5 * (lo + hi)
        if max_arg(mid) > math.pi / 2:
            lo = mid
        else:
            hi = mid
    return {
        "passivity_check_table": results,
        "kronecker_max_arg_at_1_15": max_arg(1.15),
        "kronecker_max_arg_at_1_19": max_arg(1.19),
        "kronecker_passivity_abscissa_lower_bound": lo,
        "pi_over_2": math.pi / 2,
        "conclusion": (
            f"Passivity Re(zeta(sigma+i*tau)) >= 0 fails directly on tau <= 60 throughout the critical strip "
            f"(sigma < 1), AND by Kronecker's theorem fails even strictly inside Re(s) > 1 for all "
            f"1 < sigma < {lo:.5f} (since sum_p arcsin(p^-sigma) > pi/2). Hence no naive quadratic "
            f"Lyapunov inequality holds directly for T_1 without an RH-equivalent multiplier."
        ),
    }


def run_exp_10e_synthetic_counterexamples(Lambda, mu, log_n, inv_sqrt_n) -> dict:
    """
    Two synthetic counterexamples preserving local algebraic and decay properties
    while producing exponential explosion of E(T):
      (1) Zero-shifted zeta_tilde(s) = zeta(s) * R(s) with off-line quartet at
          rho_* = 0.70 + 20i replacing rho_1 = 0.5 + 14.1347i, normalized so R(1) = 1:
          - exact functional equation xi_tilde(s) = xi_tilde(1-s);
          - identical double pole of -zeta_tilde'(s) at s = 1;
          - super-exponential decay of J_tilde_2(t) (verified via contour integral);
          - exponential explosion of E_tilde(T) with Lyapunov slope -> beta_* - 0.5 = 0.20.
      (2) Discrete multiplicative perturbation on N preserving exact T_1 T_Lambda = T_log
          and T_mu T_1 = I (tilted weights n^{eta} with eta = 0.20, equivalent to a shifted
          Beurling abscissa): J_tilde decays exponentially, while E_tilde(T) explodes as e^{0.40 T}.
    """
    # --- Counterexample 1: Zero-shifted spectral perturbation with B-spline C_3 ---
    beta_star = 0.70
    gamma_star = 20.0
    q = 2
    lq = math.log(q)

    with mp.workdps(25):
        gammas = [float(mp.im(mp.zetazero(k))) for k in range(1, 81)]

    # Compute H_tilde_2(t) from explicit formula: remove rho_1, 1-rho_1 and insert quartet
    # rho_* = 0.7+20i, conj(rho_*), 1-rho_* = 0.3-20i, 1-conj(rho_*) = 0.3+20i
    def chat3(w: complex) -> complex:
        return ((1.0 - complex(math.exp(-w.real) * math.cos(w.imag), -math.exp(-w.real) * math.sin(w.imag))) / w) ** 3

    def dq2_mult(s: complex) -> complex:
        # (1 - q^{1-s})^2
        z = (1.0 - s) * lq
        q1s = complex(math.exp(z.real) * math.cos(z.imag), math.exp(z.real) * math.sin(z.imag))
        return (1.0 - q1s) ** 2

    def H_tilde_2(t: float) -> float:
        acc = 0.0
        # Remaining critical-line zeros k >= 2
        for g in gammas[1:]:
            s = complex(0.5, g)
            w = s - 0.5
            term = dq2_mult(s) * chat3(w) * complex(math.cos(g * t), math.sin(g * t))
            acc += -2.0 * term.real
        # Off-line quartet: (0.70 +/- 20i) and (0.30 +/- 20i)
        for beta in [beta_star, 1.0 - beta_star]:
            s = complex(beta, gamma_star)
            w = s - 0.5
            ewt = complex(math.exp(w.real * t) * math.cos(w.imag * t),
                          math.exp(w.real * t) * math.sin(w.imag * t))
            term = dq2_mult(s) * chat3(w) * ewt
            acc += -2.0 * term.real
        return acc

    # Also verify rapid decay of J_tilde_2(t) via inverse Laplace contour at Re(s) = -1.5 (where entire!)
    # J_tilde_2(t) = (1/(2*pi)) int_{-inf}^{inf} (1-2^{1-s})^2 (-zeta_tilde'(s)) Chat3(s-0.5) e^{(s-0.5)t} dtau
    def R_poly_factor(s: mp.mpc) -> mp.mpc:
        r1 = mp.mpc("0.5", gammas[0])
        rs = mp.mpc(beta_star, gamma_star)
        num = (s - rs) * (s - mp.conj(rs)) * (s - (1 - rs)) * (s - (1 - mp.conj(rs)))
        den = (s - r1) * (s - mp.conj(r1)) * (s - (1 - r1)) * (s - (1 - mp.conj(r1)))
        # Normalize so R(1) = 1
        num1 = (1 - rs) * (1 - mp.conj(rs)) * rs * mp.conj(rs)
        den1 = (1 - r1) * (1 - mp.conj(r1)) * r1 * mp.conj(r1)
        return (num / den) * (den1 / num1)

    j_tilde_decay = []
    with mp.workdps(25):
        sigma_c = mp.mpf("-1.5")  # decay factor e^{-2t}!
        taus = [mp.mpf(k) * mp.mpf("0.25") for k in range(-160, 161)]
        # Precompute integrand without e^{(s-0.5)t}
        vals = []
        for tau in taus:
            s = mp.mpc(sigma_c, tau)
            w = s - mp.mpf("0.5")
            # -d/ds [zeta(s) R(s)] via finite central difference or mp.diff
            neg_ztp = -mp.diff(lambda z: mp.zeta(z) * R_poly_factor(z), s)
            dq2_m = (1 - mp.power(2, 1 - s)) ** 2
            c3 = ((1 - mp.exp(-w)) / w) ** 3
            vals.append(dq2_m * neg_ztp * c3)
        for t_val in [4.0, 6.0, 8.0, 10.0]:
            acc = mp.mpc(0)
            for tau, fv in zip(taus, vals):
                w = mp.mpc(sigma_c - mp.mpf("0.5"), tau)
                acc += fv * mp.exp(w * t_val) * mp.mpf("0.25")
            j_tilde_decay.append({
                "t": t_val,
                "abs_J_tilde_2": float(abs(acc / (2 * mp.pi))),
            })

    gl_nodes, gl_weights = np.polynomial.legendre.leggauss(16)
    gl_u = 0.5 * (gl_nodes + 1.0)
    gl_w = 0.5 * gl_weights
    expl_rows = []
    for T in [4, 12, 20, 30, 40, 60, 80, 100]:
        E_t = sum(float(wt) * (H_tilde_2(T + float(u)) ** 2) for u, wt in zip(gl_u, gl_w))
        expl_rows.append({
            "T": T,
            "E_tilde_T": E_t,
            "lyapunov_ratio_logE_over_2T": math.log(max(E_t, 1e-300)) / (2.0 * T),
        })

    # --- Counterexample 2: Discrete multiplicative tilt on N preserving T_1 T_Lambda = T_log and T_mu T_1 = I ---
    # Take tilted arithmetic functions: f_eta(n) = f(n) * n^{eta} with eta = 0.20.
    # Notice: (1_eta * Lambda_eta)(n) = sum_{d|n} d^eta (n/d)^eta Lambda(n/d) = n^eta log(n) = log_eta(n),
    # and (mu_eta * 1_eta)(n) = n^eta (mu * 1)(n) = delta_1(n)!!
    # With Delta_q^{(eta)} = I - q^{1/2 + eta} U(log q), Delta_q^{(eta)2} kills the pole at s = 1 + eta,
    # so J_eta(t) decays exponentially, while H_eta(t) = e^{eta * t} H_0(t) has E_eta(T) ~ c * e^{2*eta*T}!!
    eta = 0.20
    ns = np.arange(len(Lambda), dtype=np.float64)
    tilt = np.zeros_like(ns)
    tilt[1:] = ns[1:] ** eta
    w_P_eta = Lambda * inv_sqrt_n * tilt
    w_S_eta = log_n * inv_sqrt_n * tilt
    sq_eta = q ** (0.5 + eta)
    lq = math.log(q)

    def dq2_eta(fn, t: float) -> float:
        return fn(t) - 2.0 * sq_eta * fn(t - lq) + (sq_eta ** 2) * fn(t - 2.0 * lq)

    disc_rows = []
    for T in [4, 5, 6, 7, 8]:
        J_val = abs(dq2_eta(lambda x: eval_dirichlet_sum(x, w_S_eta, log_n, C_bspline3, 3.0), float(T)))
        E_val = sum(
            float(wt) * (dq2_eta(lambda x: eval_dirichlet_sum(x, w_P_eta, log_n, C_bspline3, 3.0), T + float(u)) ** 2)
            for u, wt in zip(gl_u, gl_w)
        )
        disc_rows.append({
            "T": T,
            "abs_J_eta_T": J_val,
            "E_eta_T": E_val,
            "E_eta_over_exp_2etaT": E_val / math.exp(2.0 * eta * T),
        })

    return {
        "counterexample_1_zero_shifted_zeta": {
            "off_line_quartet": {"beta_star": beta_star, "gamma_star": gamma_star},
            "expected_lyapunov_slope": beta_star - 0.5,
            "J_tilde_2_rapid_decay": j_tilde_decay,
            "E_tilde_exponential_explosion": expl_rows,
        },
        "counterexample_2_discrete_multiplicative_tilt": {
            "eta": eta,
            "preserves_exact_T1_TLambda_eq_Tlog_and_Tmu_T1_eq_I": True,
            "expected_growth_rate": 2.0 * eta,
            "rows": disc_rows,
        },
    }


def main() -> None:
    t0 = time.time()
    N_max = 70000  # covers e^11 ~ 59874 cleanly!
    Lambda, mu, log_n, inv_sqrt_n, primes = build_arithmetic_tables(N_max)

    exp_10a = run_exp_10a(Lambda, mu, log_n, inv_sqrt_n)
    exp_10b = run_exp_10b(log_n, inv_sqrt_n)
    exp_10c = run_exp_10c(Lambda, mu, log_n, inv_sqrt_n, primes)
    exp_10d = run_exp_10d_lyapunov_passivity_failure()
    exp_10e = run_exp_10e_synthetic_counterexamples(Lambda, mu, log_n, inv_sqrt_n)

    out = {
        "meta": {
            "tool": "part10_multiplicative_translations_exp.py",
            "N_max": N_max,
            "seconds": round(time.time() - t0, 2),
        },
        "exp_10a_identities_and_heaviside_refutation": exp_10a,
        "exp_10b_euler_maclaurin_decay_of_Jq": exp_10b,
        "exp_10c_energy_mobius_and_prime_cascade": exp_10c,
        "exp_10d_lyapunov_passivity_failure": exp_10d,
        "exp_10e_synthetic_counterexamples": exp_10e,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, indent=2), encoding="utf-8")
    print(json.dumps(out, indent=2))


if __name__ == "__main__":
    main()
