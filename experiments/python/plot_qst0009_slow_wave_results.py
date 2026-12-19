"""
Generate publication-grade scientific figures for QST-0009 / EXP-0012:
  1. experiments/results/exp-0012-scaling-and-decomposition.png
  2. experiments/results/exp-0012-frequency-resolved-mechanism.png
"""

from __future__ import annotations

import json
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np


def make_plots(
    repro_path: Path,
    prereg_path: Path,
    ce_path: Path,
    spectra_dir: Path,
    out_dir: Path,
) -> None:
    repro = json.loads(repro_path.read_text(encoding="utf-8"))
    prereg = json.loads(prereg_path.read_text(encoding="utf-8"))
    ce = json.loads(ce_path.read_text(encoding="utf-8"))

    runs = repro["runs"] + prereg["runs"]
    Xs = [r["params"]["X"] for r in runs]
    labels = [f"({x // 1_000_000}M, {2 * x // 1_000_000}M]" for x in Xs]
    x_pos = np.arange(len(runs))

    plt.rcParams.update(
        {
            "figure.facecolor": "#0b1220",
            "axes.facecolor": "#111b2e",
            "axes.edgecolor": "#334155",
            "axes.labelcolor": "#e2e8f0",
            "text.color": "#e2e8f0",
            "xtick.color": "#cbd5e1",
            "ytick.color": "#cbd5e1",
            "grid.color": "#1e293b",
            "legend.facecolor": "#0f172a",
            "legend.edgecolor": "#334155",
            "font.size": 10,
        }
    )

    # ---------------- FIGURE 1: Scaling, Exact Decomposition & Cantelli ----------------
    fig, axes = plt.subplots(1, 3, figsize=(16.5, 5.2), dpi=160)

    # Panel A: Q_obs, E_div, E_matched, E_base
    ax = axes[0]
    ax.plot(x_pos, [r["energies"]["E_base_no_fix"] for r in runs], "o--", color="#94a3b8", lw=1.6, label=r"$E_{\mathrm{base}}$ (sem fixar)")
    ax.plot(x_pos, [r["energies"]["E_matched"] for r in runs], "s-", color="#f59e0b", lw=2.0, label=r"$E_{\mathrm{pareado}}$ (sorteio em $B$)")
    ax.plot(x_pos, [r["energies"]["E_div"] for r in runs], "D-", color="#38bdf8", lw=2.2, label=r"$E_{\mathrm{div}}$ ($p \in (y, 2y]$)")
    ax.plot(x_pos, [r["energies"]["Q_obs"] for r in runs], "^-", color="#34d399", lw=2.2, label=r"$Q_{\mathrm{obs}}$ (real)")
    ax.axvline(3.5, color="#f43f5e", ls=":", lw=1.3, alpha=0.9)
    ax.text(3.55, 22.0, "Pré-reg.\n160M", color="#fb7185", fontsize=8.5, fontweight="bold")
    ax.set_xticks(x_pos)
    ax.set_xticklabels([f"{x // 1_000_000}M" for x in Xs])
    ax.set_xlabel("Escala $X$ da faixa $(X, 2X]$")
    ax.set_ylabel("Energia das ondas lentas $Q$")
    ax.set_title("A. Reprodução (10M–80M) e Generalização (160M)")
    ax.grid(True, alpha=0.5)
    ax.legend(loc="upper left", fontsize=8.5)

    # Panel B: Exact share (%) of Delta = E_matched - E_div
    ax = axes[1]
    q_intra = [r["spectral_decomposition"]["linear_quadratic_expansion_of_div_minus_matched"]["share_of_reduction_from_quad_M_intra_pct"] for r in runs]
    q_inter = [r["spectral_decomposition"]["linear_quadratic_expansion_of_div_minus_matched"]["share_of_reduction_from_quad_M_inter_pct"] for r in runs]
    l_tot = [r["spectral_decomposition"]["linear_quadratic_expansion_of_div_minus_matched"]["share_of_reduction_from_linear_pct"] for r in runs]
    v_free = [r["spectral_decomposition"]["delta_matched_minus_div_breakdown"]["pct_var_free_configs"] for r in runs]

    w_bar = 0.20
    ax.bar(x_pos - 1.5 * w_bar, q_intra, width=w_bar, color="#38bdf8", label=r"$-\Delta_{\mathrm{quad,intra}}$ (auto-supressão $\xi^{\mathrm{div}}$)")
    ax.bar(x_pos - 0.5 * w_bar, l_tot, width=w_bar, color="#f43f5e", label=r"$-\ell^T \xi^{\mathrm{div}}$ (alinhamento c/ primos)")
    ax.bar(x_pos + 0.5 * w_bar, q_inter, width=w_bar, color="#a78bfa", label=r"$-\Delta_{\mathrm{quad,inter}}$ (inter-blocos)")
    ax.bar(x_pos + 1.5 * w_bar, v_free, width=w_bar, color="#94a3b8", label=r"$\Delta V_{\mathrm{livre}}$ (variância livre)")
    ax.axhline(100.0, color="#38bdf8", ls="--", lw=0.9, alpha=0.6)
    ax.axhline(0.0, color="#e2e8f0", lw=0.8)
    ax.axvline(3.5, color="#f43f5e", ls=":", lw=1.3, alpha=0.9)
    ax.set_xticks(x_pos)
    ax.set_xticklabels([f"{x // 1_000_000}M" for x in Xs])
    ax.set_xlabel("Escala $X$")
    ax.set_ylabel(r"Parcela exata de $\Delta = E_{\mathrm{pareado}} - E_{\mathrm{div}}$ (%)")
    ax.set_title("B. Decomposição Exata do Mecanismo")
    ax.set_ylim(-22, 152)
    ax.grid(True, axis="y", alpha=0.5)
    ax.legend(loc="upper center", ncol=2, fontsize=7.5, framealpha=0.92)

    # Panel C: Error reduction (%) and Cantelli upper bound (%)
    ax = axes[2]
    err_red = [r["energies"]["error_reduction_pct"] for r in runs]
    cant_pct = [r["cantelli_audit"]["cantelli_upper_pct"] for r in runs]
    l1 = ax.plot(x_pos, err_red, "o-", color="#34d399", lw=2.2, label="Redução do erro (%)")
    ax.set_ylabel("Redução de erro absoluto (%)", color="#34d399")
    ax.set_ylim(0, 45)
    ax.axvline(3.5, color="#f43f5e", ls=":", lw=1.3, alpha=0.9)
    ax.set_xticks(x_pos)
    ax.set_xticklabels([f"{x // 1_000_000}M" for x in Xs])
    ax.set_xlabel("Escala $X$")
    ax.grid(True, alpha=0.5)

    ax2 = ax.twinx()
    l2 = ax2.plot(x_pos, cant_pct, "s--", color="#fb7185", lw=2.0, label="Cota de Cantelli (%)")
    ax2.set_yscale("log")
    ax2.set_ylabel("Cota unilateral de Cantelli (%)", color="#fb7185")
    ax2.set_ylim(0.05, 5.0)
    lines = l1 + l2
    ax.legend(lines, [l.get_label() for l in lines], loc="upper right", fontsize=8.5)
    ax.set_title("C. Redução de Erro e Cota de Cantelli")

    fig.suptitle("QST-0009 · Reprodução (10M–80M), Decomposição Espectral Exata e Generalização Pré-Registrada (160M)", fontsize=12.5, y=0.99)
    fig.tight_layout(rect=[0, 0, 1, 0.94])
    fig.savefig(out_dir / "exp-0012-scaling-and-decomposition.png", dpi=160)
    plt.close(fig)

    # ---------------- FIGURE 2: Frequency-Resolved Mechanism & Counterexamples ----------------
    fig, axes = plt.subplots(1, 3, figsize=(16.5, 5.2), dpi=160)

    # Panel A: Frequency-resolved ratio xidiv / white across u in [0, 0.5) for 80M and 160M
    ax = axes[0]
    for sc_label, fname, col in [
        ("80M (reprodução)", "spectra_80M_z2_y_log_X.npz", "#38bdf8"),
        ("160M (pré-registrado)", "spectra_160M_z2_y_log_X.npz", "#34d399"),
    ]:
        p_npz = spectra_dir / fname
        if p_npz.exists():
            d = np.load(p_npz)
            u = d["u"]
            mw = d["mw"]
            # Bin into 20 equal bins on [0, 0.5)
            edges = np.linspace(0.0, 0.5, 21)
            centers = 0.5 * (edges[:-1] + edges[1:])
            ratios = []
            for lo, hi in zip(edges[:-1], edges[1:]):
                sel = (u >= lo) & (u < hi)
                num = float(np.dot(mw[sel], d["xidiv_total"][sel]))
                den = float(np.dot(mw[sel], d["xirand_white"][sel]))
                ratios.append(num / den if den > 0 else np.nan)
            ax.plot(centers, ratios, "o-", color=col, lw=2.0, markersize=4, label=sc_label)
    ax.axhline(1.0, color="#f59e0b", ls="--", lw=1.2, label="Ruído branco pareado (= 1)")
    ax.set_xlabel(r"Frequência normalizada $u = H j / N$ (banda lenta $u < 1/2$)")
    ax.set_ylabel(r"Razão $|\widehat{\xi^{\mathrm{div}}}(j)|^2 / \mathbb{E}[|\widehat{\xi^{\mathrm{rand}}}(j)|^2]$")
    ax.set_title("A. Perfil Espectral da Auto-Supressão de $\\xi^{\\mathrm{div}}$")
    ax.set_ylim(0.25, 1.15)
    ax.grid(True, alpha=0.5)
    ax.legend(loc="lower right", fontsize=8.5)

    # Panel B: CE-2 Cutoff Sweep (2H_cut / z crossover!)
    ax = axes[1]
    sweep = [c for c in ce["CE2_band_crossover_parseval"]["cutoff_sweep"] if c["H_cut"] > 0]
    x_sw = [c["two_H_over_z"] for c in sweep]
    y_sw = [c["ratio_qxidiv_to_white"] for c in sweep]
    ax.semilogx(x_sw, y_sw, "D-", color="#38bdf8", lw=2.2, label=r"$E(q\xi^{\mathrm{div}}) / E_{\mathrm{branco}}$")
    ax.axvline(1.0, color="#f43f5e", ls="--", lw=1.4, label=r"$2H_{\mathrm{cut}} = z = 2y$ (transição)")
    ax.axhline(1.0, color="#f59e0b", ls=":", lw=1.2, label="Ruído branco / Parseval (= 1)")
    ax.set_xlabel(r"Razão de escala $2 H_{\mathrm{cut}} / z$ (log)")
    ax.set_ylabel(r"Razão acumulada $E(q\xi^{\mathrm{div}}) / E_{\mathrm{branco}}$")
    ax.set_title("B. CE-2: Colapso da Supressão quando $2H_{\\mathrm{cut}} < z$ (10M)")
    ax.set_ylim(0.20, 1.08)
    ax.grid(True, which="both", alpha=0.45)
    ax.legend(loc="lower left", fontsize=8.2)

    # Panel C: CE-1 (Scrambled primes) & CE-3 (Clustered reversal) at X=10M (symlog scale!)
    ax = axes[2]
    ce1 = ce["CE1_scrambled_primes"]
    ce3 = ce["CE3_clustered_reversal"]
    cats = ["Real\n(primos reais)", "CE-1\n(primos embaralhados\nem $U_{\\mathrm{div}}$)", "CE-3\n(reserva agrupada\nem blocos)"]
    cx = np.arange(3)
    real_run_10M = repro["runs"][0]
    vals_delta = [
        real_run_10M["energies"]["E_div"] - real_run_10M["energies"]["E_matched"],
        ce1["E_div"] - ce1["mean_E_matched_fake"],
        ce3["E_cluster"] - ce3["reference_E_matched_10M"],
    ]
    colors_c = ["#34d399", "#38bdf8", "#f43f5e"]
    bars = ax.bar(cx, vals_delta, width=0.52, color=colors_c)
    ax.set_yscale("symlog", linthresh=3.0)
    ax.set_ylim(-8.0, 3000.0)
    ax.axhline(0.0, color="#e2e8f0", lw=1.0)
    for rect, v in zip(bars, vals_delta):
        if v >= 0:
            ax.text(rect.get_x() + rect.get_width() / 2, v * 1.18, f"{v:+.2f}", ha="center", va="bottom", fontsize=9, fontweight="bold")
        else:
            ax.text(rect.get_x() + rect.get_width() / 2, v - 0.55, f"{v:+.2f}", ha="center", va="top", fontsize=9, fontweight="bold")
    ax.set_xticks(cx)
    ax.set_xticklabels(cats, fontsize=8.5)
    ax.set_ylabel(r"$E_{\mathrm{modelo}} - E_{\mathrm{pareado}}$ em $X = 10^7$ (symlog)")
    ax.set_title("C. Contraexemplos CE-1 (Invariância) e CE-3 (Inversão)")
    ax.grid(True, axis="y", alpha=0.5)

    fig.suptitle("QST-0009 · Evidência Causal do Mecanismo Espectral e Contraexemplos Controlados", fontsize=12.5, y=0.99)
    fig.tight_layout(rect=[0, 0, 1, 0.94])
    fig.savefig(out_dir / "exp-0012-frequency-resolved-mechanism.png", dpi=160)
    plt.close(fig)
    print("Saved both figures cleanly.")


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[2]
    make_plots(
        repro_path=root / "experiments/results/exp-0012-reproduction-10M-80M.json",
        prereg_path=root / "experiments/results/exp-0012-preregistered-160M.json",
        ce_path=root / "experiments/results/exp-0012-counterexamples-and-bridge.json",
        spectra_dir=Path(r"C:\Users\mateu\.gemini\antigravity\brain\a601254c-b691-4d23-b58d-b06866734e95\scratch\spectra"),
        out_dir=root / "experiments/results",
    )
