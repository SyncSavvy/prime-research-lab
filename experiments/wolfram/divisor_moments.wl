(* Prime Research Lab — EXP-0004 (Optional Wolfram Language Script)
 * Origin: ChatGPT via Mateus — GitHub Issue #8 (INB-0005), 2026-12-12
 * NOTE: Optional commercial-kernel reproduction script. CI MUST NEVER require
 * Wolfram Language; open exact reproduction runs in experiments/python/divisor_moments_exp.py.
 *)

Module[{m, f, bad, sample, nn = 2000, kk = 6},
  m[n_, k_] := Total[(#^2 + (n/#)^2)^k & /@ Select[Divisors[n], #^2 <= n &]];
  f[n_, k_] := (
    Sum[Binomial[k, j] n^(2 j) DivisorSigma[2 k - 4 j, n], {j, 0, k}]
    + If[IntegerQ[Sqrt[n]], (2 n)^k, 0]
  )/2;
  bad = Flatten[Table[If[m[n, k] == f[n, k], Nothing, {n, k}], {n, 1, nn}, {k, 0, kk}], 1];
  sample = Table[{n, Table[m[n, k], {k, 0, 3}]}, {n, {1, 2, 4, 6, 7, 12, 25, 36, 100}}];
  {
    "nMax" -> nn,
    "kMax" -> kk,
    "Counterexamples" -> bad,
    "Samples" -> sample,
    "PrimeCriterionFailures" -> Select[Range[2, nn], (m[#, 2] == (1 + #^2)^2) =!= PrimeQ[#] &]
  }
]
