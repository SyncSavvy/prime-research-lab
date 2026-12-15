/**
 * Verified computational datasets for the Phase 8 Intrinsic Arithmetic Geometry Observatory.
 * Derived directly from EXP-0008 (adversarial_inverse_exp.py, critical_line_hankel_exp.py,
 * exp-0008-calibrated-scaling.json, and gauss_601.csv). Zero fabricated metrics.
 */

export interface SurfaceSample {
  s: number;
  V: number;
  K: number;
  K_no3: number;
  H: number;
  kappa_g: number;
  embeddable: boolean;
  radius: number;
  z_iso: number | null;
}

export interface RecoveryRun {
  label: string;
  method: 'curvature' | 'rational';
  s: number;
  dps: number;
  target: number;
  matched: number;
  status: string;
  maxErr: number | null;
}

export interface PronyZeroRow {
  idx: number;
  est_re: number;
  est_im: number;
  ref_im: number;
  abs_err: number;
  note: string;
}

export interface HankelRow {
  r: number;
  det_H_str: string;
  det_H_positive: boolean;
  det_Hp_str: string;
  det_Hp_positive: boolean;
  min_scaled_eig_H: number;
  min_scaled_eig_Hp: number;
}

export interface OfflineCounterexample {
  sigma: number;
  tau: number;
  first_r_with_det_H_nonpositive: number | null;
  first_r_with_det_Hp_nonpositive: number | null;
  hankel_rows: HankelRow[];
}

export const S_CRIT_ISOMETRIC_REVOLUTION = 4.009363875;
export const PRONY_HANKEL_COND = 3.0441e+40;

export const SURFACE_CURVE: SurfaceSample[] = [
  {
    "s": 1.08,
    "V": 156.07045,
    "K": -4.000375,
    "K_no3": -0.914931,
    "H": 15.463776,
    "kappa_g": -2.003403,
    "embeddable": false,
    "radius": 12.492816,
    "z_iso": null
  },
  {
    "s": 1.14,
    "V": 50.846514,
    "K": -4.001841,
    "K_no3": -0.943345,
    "H": 9.558784,
    "kappa_g": -2.010015,
    "embeddable": false,
    "radius": 7.130674,
    "z_iso": null
  },
  {
    "s": 1.2,
    "V": 24.831493,
    "K": -4.004941,
    "K_no3": -0.976792,
    "H": 7.071267,
    "kappa_g": -2.019684,
    "embeddable": false,
    "radius": 4.983121,
    "z_iso": null
  },
  {
    "s": 1.26,
    "V": 14.629528,
    "K": -4.010029,
    "K_no3": -1.015831,
    "H": 5.6673,
    "kappa_g": -2.032101,
    "embeddable": false,
    "radius": 3.824857,
    "z_iso": null
  },
  {
    "s": 1.32,
    "V": 9.607153,
    "K": -4.017331,
    "K_no3": -1.061045,
    "H": 4.750959,
    "kappa_g": -2.047009,
    "embeddable": false,
    "radius": 3.099541,
    "z_iso": null
  },
  {
    "s": 1.38,
    "V": 6.771416,
    "K": -4.026985,
    "K_no3": -1.113032,
    "H": 4.098332,
    "kappa_g": -2.064194,
    "embeddable": false,
    "radius": 2.602195,
    "z_iso": null
  },
  {
    "s": 1.44,
    "V": 5.015972,
    "K": -4.039066,
    "K_no3": -1.172399,
    "H": 3.605695,
    "kappa_g": -2.083476,
    "embeddable": false,
    "radius": 2.239637,
    "z_iso": null
  },
  {
    "s": 1.5,
    "V": 3.854963,
    "K": -4.053602,
    "K_no3": -1.239756,
    "H": 3.218113,
    "kappa_g": -2.104704,
    "embeddable": false,
    "radius": 1.963406,
    "z_iso": null
  },
  {
    "s": 1.56,
    "V": 3.047837,
    "K": -4.070594,
    "K_no3": -1.315707,
    "H": 2.903622,
    "kappa_g": -2.127752,
    "embeddable": false,
    "radius": 1.745806,
    "z_iso": null
  },
  {
    "s": 1.62,
    "V": 2.464446,
    "K": -4.090021,
    "K_no3": -1.40084,
    "H": 2.642284,
    "kappa_g": -2.152514,
    "embeddable": false,
    "radius": 1.569856,
    "z_iso": null
  },
  {
    "s": 1.68,
    "V": 2.029386,
    "K": -4.111847,
    "K_no3": -1.495719,
    "H": 2.420971,
    "kappa_g": -2.178898,
    "embeddable": false,
    "radius": 1.424565,
    "z_iso": null
  },
  {
    "s": 1.74,
    "V": 1.696522,
    "K": -4.13603,
    "K_no3": -1.600871,
    "H": 2.23066,
    "kappa_g": -2.206831,
    "embeddable": false,
    "radius": 1.302506,
    "z_iso": null
  },
  {
    "s": 1.8,
    "V": 1.436344,
    "K": -4.162522,
    "K_no3": -1.716774,
    "H": 2.064927,
    "kappa_g": -2.236247,
    "embeddable": false,
    "radius": 1.198476,
    "z_iso": null
  },
  {
    "s": 2.05,
    "V": 0.793966,
    "K": -4.296629,
    "K_no3": -2.323343,
    "H": 1.552784,
    "kappa_g": -2.373756,
    "embeddable": false,
    "radius": 0.891048,
    "z_iso": null
  },
  {
    "s": 2.3,
    "V": 0.489864,
    "K": -4.466465,
    "K_no3": -3.135658,
    "H": 1.214355,
    "kappa_g": -2.533809,
    "embeddable": false,
    "radius": 0.699903,
    "z_iso": null
  },
  {
    "s": 2.55,
    "V": 0.324072,
    "K": -4.669281,
    "K_no3": -4.133902,
    "H": 0.973085,
    "kappa_g": -2.715496,
    "embeddable": false,
    "radius": 0.569273,
    "z_iso": null
  },
  {
    "s": 2.8,
    "V": 0.224923,
    "K": -4.903228,
    "K_no3": -5.261847,
    "H": 0.792651,
    "kappa_g": -2.918866,
    "embeddable": false,
    "radius": 0.47426,
    "z_iso": null
  },
  {
    "s": 3.05,
    "V": 0.161641,
    "K": -5.167256,
    "K_no3": -6.436072,
    "H": 0.653262,
    "kappa_g": -3.144606,
    "embeddable": false,
    "radius": 0.402046,
    "z_iso": null
  },
  {
    "s": 3.3,
    "V": 0.119261,
    "K": -5.460977,
    "K_no3": -7.564598,
    "H": 0.543062,
    "kappa_g": -3.393856,
    "embeddable": false,
    "radius": 0.345342,
    "z_iso": null
  },
  {
    "s": 3.55,
    "V": 0.089814,
    "K": -5.784538,
    "K_no3": -8.567023,
    "H": 0.454434,
    "kappa_g": -3.668119,
    "embeddable": false,
    "radius": 0.29969,
    "z_iso": null
  },
  {
    "s": 3.8,
    "V": 0.068751,
    "K": -6.138522,
    "K_no3": -9.388474,
    "H": 0.382221,
    "kappa_g": -3.969205,
    "embeddable": false,
    "radius": 0.262204,
    "z_iso": null
  },
  {
    "s": 4.05,
    "V": 0.053329,
    "K": -6.523882,
    "K_no3": -10.004004,
    "H": 0.322785,
    "kappa_g": -4.299205,
    "embeddable": true,
    "radius": 0.230932,
    "z_iso": 0.003452
  },
  {
    "s": 4.3,
    "V": 0.041821,
    "K": -6.941888,
    "K_no3": -10.414908,
    "H": 0.273472,
    "kappa_g": -4.660482,
    "embeddable": true,
    "radius": 0.204502,
    "z_iso": 0.011191
  },
  {
    "s": 4.55,
    "V": 0.033096,
    "K": -7.394098,
    "K_no3": -10.640808,
    "H": 0.232296,
    "kappa_g": -5.055673,
    "embeddable": true,
    "radius": 0.181923,
    "z_iso": 0.020117
  },
  {
    "s": 4.8,
    "V": 0.026393,
    "K": -7.882333,
    "K_no3": -10.71116,
    "H": 0.197735,
    "kappa_g": -5.487696,
    "embeddable": true,
    "radius": 0.16246,
    "z_iso": 0.029315
  },
  {
    "s": 5.05,
    "V": 0.021185,
    "K": -8.408665,
    "K_no3": -10.658394,
    "H": 0.168603,
    "kappa_g": -5.959764,
    "embeddable": true,
    "radius": 0.145552,
    "z_iso": 0.038367
  },
  {
    "s": 5.3,
    "V": 0.0171,
    "K": -8.975417,
    "K_no3": -10.513385,
    "H": 0.143963,
    "kappa_g": -6.475408,
    "embeddable": true,
    "radius": 0.130768,
    "z_iso": 0.047062
  },
  {
    "s": 5.55,
    "V": 0.013869,
    "K": -9.585154,
    "K_no3": -10.303041,
    "H": 0.123063,
    "kappa_g": -7.038492,
    "embeddable": true,
    "radius": 0.117768,
    "z_iso": 0.055297
  },
  {
    "s": 5.8,
    "V": 0.011296,
    "K": -10.240696,
    "K_no3": -10.049424,
    "H": 0.105293,
    "kappa_g": -7.653247,
    "embeddable": true,
    "radius": 0.106282,
    "z_iso": 0.063025
  },
  {
    "s": 6.05,
    "V": 0.009233,
    "K": -10.945121,
    "K_no3": -9.769816,
    "H": 0.090155,
    "kappa_g": -8.324296,
    "embeddable": true,
    "radius": 0.09609,
    "z_iso": 0.070234
  },
  {
    "s": 6.3,
    "V": 0.007571,
    "K": -11.701776,
    "K_no3": -9.477256,
    "H": 0.077238,
    "kappa_g": -9.056691,
    "embeddable": true,
    "radius": 0.087013,
    "z_iso": 0.07693
  },
  {
    "s": 6.55,
    "V": 0.006226,
    "K": -12.514293,
    "K_no3": -9.181265,
    "H": 0.066202,
    "kappa_g": -9.855944,
    "embeddable": true,
    "radius": 0.078903,
    "z_iso": 0.08313
  },
  {
    "s": 6.8,
    "V": 0.005132,
    "K": -13.3866,
    "K_no3": -8.888569,
    "H": 0.056763,
    "kappa_g": -10.728075,
    "embeddable": true,
    "radius": 0.071635,
    "z_iso": 0.08886
  },
  {
    "s": 7.05,
    "V": 0.004239,
    "K": -14.322946,
    "K_no3": -8.603745,
    "H": 0.048682,
    "kappa_g": -11.679651,
    "embeddable": true,
    "radius": 0.065108,
    "z_iso": 0.094145
  },
  {
    "s": 7.3,
    "V": 0.003508,
    "K": -15.327914,
    "K_no3": -8.329763,
    "H": 0.041759,
    "kappa_g": -12.717837,
    "embeddable": true,
    "radius": 0.059231,
    "z_iso": 0.099014
  },
  {
    "s": 7.55,
    "V": 0.002908,
    "K": -16.406448,
    "K_no3": -8.068411,
    "H": 0.035825,
    "kappa_g": -13.85045,
    "embeddable": true,
    "radius": 0.05393,
    "z_iso": 0.103496
  }
];

export const RECOVERY_RUNS: RecoveryRun[] = [
  {
    "label": "Curvatura K (s=80, 100 dps)",
    "method": "curvature",
    "s": 80,
    "dps": 100,
    "target": 25,
    "matched": 9,
    "status": "FALHA (composto 28)",
    "maxErr": null
  },
  {
    "label": "Curvatura K (s=80, 160 dps)",
    "method": "curvature",
    "s": 80,
    "dps": 160,
    "target": 25,
    "matched": 25,
    "status": "EXATO at\u00e9 p_25 = 97",
    "maxErr": 0.174
  },
  {
    "label": "Curvatura K (s=320, 800 dps)",
    "method": "curvature",
    "s": 320,
    "dps": 800,
    "target": 25,
    "matched": 25,
    "status": "EXATO at\u00e9 p_25 = 97",
    "maxErr": 0.000251
  },
  {
    "label": "Curvatura K (s=80, 400 dps, alvo 50)",
    "method": "curvature",
    "s": 80,
    "dps": 400,
    "target": 50,
    "matched": 34,
    "status": "FALSO POSITIVO (150)",
    "maxErr": 0.47
  },
  {
    "label": "Curvatura K calibrada (s=500, 1300 dps)",
    "method": "curvature",
    "s": 500,
    "dps": 1300,
    "target": 50,
    "matched": 50,
    "status": "EXATO at\u00e9 p_50 = 229",
    "maxErr": 0.0238
  },
  {
    "label": "Curvatura K (s=120, 600 dps, alvo 100)",
    "method": "curvature",
    "s": 120,
    "dps": 600,
    "target": 100,
    "matched": 42,
    "status": "FALSO POSITIVO (192)",
    "maxErr": 0.438
  },
  {
    "label": "Curvatura K calibrada (s=1200, 3200 dps)",
    "method": "curvature",
    "s": 1200,
    "dps": 3200,
    "target": 100,
    "matched": 100,
    "status": "EXATO at\u00e9 p_100 = 541",
    "maxErr": 0.0197
  },
  {
    "label": "Bernoulli racional D(s) (s=1024, em \u211a)",
    "method": "rational",
    "s": 1024,
    "dps": 0,
    "target": 25,
    "matched": 25,
    "status": "CERTIFICADO em \u211a at\u00e9 97",
    "maxErr": 0.0
  },
  {
    "label": "Bernoulli racional D(s) (s=2048, em \u211a)",
    "method": "rational",
    "s": 2048,
    "dps": 0,
    "target": 50,
    "matched": 50,
    "status": "EXATO em \u211a at\u00e9 229",
    "maxErr": 0.0
  }
];

export const PRONY_ZEROS: PronyZeroRow[] = [
  {
    "idx": 1,
    "est_re": 0.5,
    "est_im": 14.134725142,
    "ref_im": 14.134725142,
    "abs_err": 0.0,
    "note": "Abaixo da resolu\u00e7\u00e3o float64"
  },
  {
    "idx": 2,
    "est_re": 0.5,
    "est_im": 21.022039639,
    "ref_im": 21.022039639,
    "abs_err": 0.0,
    "note": "Abaixo da resolu\u00e7\u00e3o float64"
  },
  {
    "idx": 3,
    "est_re": 0.5,
    "est_im": 25.01085758,
    "ref_im": 25.01085758,
    "abs_err": 0.0,
    "note": "Abaixo da resolu\u00e7\u00e3o float64"
  },
  {
    "idx": 4,
    "est_re": 0.5,
    "est_im": 30.424876126,
    "ref_im": 30.424876126,
    "abs_err": 2.61e-12,
    "note": "Recuperado sem zeros de entrada"
  },
  {
    "idx": 5,
    "est_re": 0.49999998,
    "est_im": 32.935061595,
    "ref_im": 32.935061628,
    "abs_err": 1.83e-08,
    "note": "Parte real livre (n\u00e3o fixada em 1/2)"
  },
  {
    "idx": 6,
    "est_re": 0.49863349,
    "est_im": 37.589240146,
    "ref_im": 37.586178159,
    "abs_err": 0.00335,
    "note": "Limitado pela truncagem de ordem 12"
  }
];

/** [N, pi-base, local5-base, Z300-base] sampled from verified gauss_601.csv tail (316k..1M) */
export const GAUSS_TAIL_POINTS: [number, number, number, number][] = [[316228, -13.173, -8.806, -13.504], [321119, 5.228, -3.015, 7.46], [326087, 13.028, 3.584, 11.297], [331131, 12.321, 9.986, 15.463], [336253, 14.962, 15.212, 12.067], [341455, 8.809, 18.481, 8.722], [346737, 15.875, 19.357, 13.297], [352101, 17.017, 17.825, 15.485], [357547, 10.25, 14.275, 17.117], [363078, 6.353, 9.411, 5.747], [368695, 15.263, 4.097, 14.312], [374398, -9.005, -0.813, -7.046], [380189, -3.592, -4.644, -4.246], [386071, -5.717, -7.014, -2.162], [392043, -6.285, -7.878, -0.918], [398107, 1.563, -7.5, 2.398], [404265, -9.313, -6.355, -10.196], [410519, -10.051, -4.998, -11.746], [416869, -15.634, -3.923, -14.974], [423318, -8.278, -3.449, -10.043], [429866, -12.967, -3.659, -13.379], [436516, 13.085, -4.399, 12.074], [443268, 13.896, -5.342, 12.718], [450125, 0.251, -6.089, 3.789], [457088, -4.907, -6.281, -4.806], [464159, -23.716, -5.7, -22.793], [471339, -7.234, -4.327, -7.907], [478630, -0.594, -2.344, 1.707], [486034, -18.933, -0.09, -11.165], [493552, -4.307, 2.033, -2.696], [501187, 14.073, 3.66, 9.154], [508940, -0.849, 4.557, 2.085], [516813, -1.205, 4.677, -0.526], [524807, 5.973, 4.162, 13.893], [532926, 16.35, 3.319, 14.306], [541170, 0.973, 2.511, 6.079], [549541, -2.289, 2.076, -3.279], [558042, -6.643, 2.227, -4.814], [566674, -11.143, 2.991, -12.291], [575440, -6.995, 4.201, -3.396], [584341, -4.251, 5.527, -0.396], [593381, 7.808, 6.558, 4.59], [602560, 12.206, 6.905, 9.81], [611881, 10.739, 6.296, 16.103], [621346, 21.279, 4.651, 20.64], [630957, -5.299, 2.105, -5.473], [640718, -13.272, -1.014, -13.388], [650629, -10.616, -4.255, -12.991], [660693, -10.532, -7.14, -16.932], [670914, -16.293, -9.266, -15.065], [681292, -5.875, -10.387, -9.413], [691831, -13.55, -10.456, -8.671], [702533, -10.441, -9.619, -13.422], [713400, 13.327, -8.169, 8.214], [724436, -1.514, -6.46, 3.155], [735642, 6.986, -4.817, 4.285], [747022, -21.441, -3.459, -23.023], [758578, -26.916, -2.451, -22.999], [770312, 0.44, -1.697, -0.78], [782228, 3.36, -0.981, -3.557], [794328, 8.726, -0.038, 5.466], [806616, 12.27, 1.368, 5.125], [819093, -7.05, 3.361, -1.131], [831764, 20.425, 5.905, 18.439], [844630, 14.654, 8.794, 7.7], [857696, 0.3, 11.681, -0.619], [870964, 23.246, 14.138, 14.723], [884437, 20.305, 15.737, 20.016], [898118, 17.289, 16.134, 19.631], [912011, 28.937, 15.131, 23.844], [926119, 28.064, 12.709, 22.659], [940445, 9.482, 9.032, 16.969], [954993, 2.936, 4.416, -0.73], [969765, -4.688, -0.722, -1.255], [984767, -18.791, -5.922, -20.727], [1000000, -29.41, -10.733, -23.84]];

export const GAUSS_RMSE_SUMMARY = [
  { model: 'Integral logarítmica de Gauss li(x)', rmse: 53.448, kind: 'APROXIMADO' },
  { model: 'Base explícita (Möbius, sem zeros)', rmse: 7.794, kind: 'APROXIMADO' },
  { model: 'Base + 5 pares locais (Prony de K)', rmse: 5.655, kind: 'APROXIMADO' },
  { model: 'Base + 300 pares de referência', rmse: 2.156, kind: 'APROXIMADO' },
] as const;

export const HANKEL_TRUE_XI: HankelRow[] = [
  {
    "r": 1,
    "det_H_str": "0.02310499312",
    "det_H_positive": true,
    "det_Hp_str": "3.717259929e-5",
    "det_Hp_positive": true,
    "min_scaled_eig_H": 1.0,
    "min_scaled_eig_Hp": 1.0
  },
  {
    "r": 2,
    "det_H_str": "1.949335555e-9",
    "det_H_positive": true,
    "det_Hp_str": "3.860488468e-15",
    "det_Hp_positive": true,
    "min_scaled_eig_H": 0.35593954012108386,
    "min_scaled_eig_Hp": 0.08165019910993149
  },
  {
    "r": 3,
    "det_H_str": "2.172810511e-22",
    "det_H_positive": true,
    "det_Hp_str": "3.11996029e-31",
    "det_Hp_positive": true,
    "min_scaled_eig_H": 0.01549146869039683,
    "min_scaled_eig_Hp": 0.0018756946371320628
  },
  {
    "r": 4,
    "det_H_str": "1.177581716e-41",
    "det_H_positive": true,
    "det_Hp_str": "9.242138959e-54",
    "det_Hp_positive": true,
    "min_scaled_eig_H": 0.00021840268344723847,
    "min_scaled_eig_Hp": 2.0490040454065816e-05
  },
  {
    "r": 5,
    "det_H_str": "1.962182053e-67",
    "det_H_positive": true,
    "det_Hp_str": "7.866246278e-83",
    "det_Hp_positive": true,
    "min_scaled_eig_H": 2.0162390808234805e-06,
    "min_scaled_eig_Hp": 1.7792354476726882e-07
  },
  {
    "r": 6,
    "det_H_str": "8.098399483e-100",
    "det_H_positive": true,
    "det_Hp_str": "1.237319607e-118",
    "det_Hp_positive": true,
    "min_scaled_eig_H": 1.5048232706191483e-08,
    "min_scaled_eig_Hp": 1.0039397203206325e-09
  },
  {
    "r": 7,
    "det_H_str": "4.1600379e-139",
    "det_H_positive": true,
    "det_Hp_str": "1.729616028e-161",
    "det_Hp_positive": true,
    "min_scaled_eig_H": 5.891204628940835e-11,
    "min_scaled_eig_Hp": 2.917371089315401e-12
  },
  {
    "r": 8,
    "det_H_str": "1.583998477e-185",
    "det_H_positive": true,
    "det_Hp_str": "1.816993043e-211",
    "det_Hp_positive": true,
    "min_scaled_eig_H": 1.466622610590397e-13,
    "min_scaled_eig_Hp": 7.358927536413818e-15
  },
  {
    "r": 9,
    "det_H_str": "4.960143641e-239",
    "det_H_positive": true,
    "det_Hp_str": "1.545037046e-268",
    "det_Hp_positive": true,
    "min_scaled_eig_H": 4.088691542328411e-16,
    "min_scaled_eig_Hp": -5.4679356250097086e-17
  },
  {
    "r": 10,
    "det_H_str": "1.01488427e-299",
    "det_H_positive": true,
    "det_Hp_str": "6.625985729e-333",
    "det_Hp_positive": true,
    "min_scaled_eig_H": -9.969938980957895e-17,
    "min_scaled_eig_Hp": -1.4412803799570222e-16
  }
];

export const HANKEL_COUNTEREXAMPLES: OfflineCounterexample[] = [
  {
    "sigma": 0.35,
    "tau": 10.0,
    "first_r_with_det_H_nonpositive": 4,
    "first_r_with_det_Hp_nonpositive": 3,
    "hankel_rows": [
      {
        "r": 1,
        "det_H_str": "0.04303164292",
        "det_H_positive": true,
        "det_Hp_str": "0.0002347330729",
        "det_Hp_positive": true,
        "min_scaled_eig_H": 1.0,
        "min_scaled_eig_Hp": 1.0
      },
      {
        "r": 2,
        "det_H_str": "3.496993335e-8",
        "det_H_positive": true,
        "det_Hp_str": "2.645031666e-13",
        "det_Hp_positive": true,
        "min_scaled_eig_H": 0.21785857120047203,
        "min_scaled_eig_Hp": 0.02888549307376792
      },
      {
        "r": 3,
        "det_H_str": "6.529384394e-20",
        "det_H_positive": true,
        "det_Hp_str": "-2.596425042e-28",
        "det_Hp_positive": false,
        "min_scaled_eig_H": 0.004470167444224359,
        "min_scaled_eig_Hp": -0.00020611440261639408
      },
      {
        "r": 4,
        "det_H_str": "-2.756792056e-36",
        "det_H_positive": false,
        "det_Hp_str": "-3.196028929e-46",
        "det_Hp_positive": false,
        "min_scaled_eig_H": -0.0010535930395041571,
        "min_scaled_eig_Hp": -0.004299092828974529
      },
      {
        "r": 5,
        "det_H_str": "-1.214179631e-57",
        "det_H_positive": false,
        "det_Hp_str": "-1.259961774e-70",
        "det_Hp_positive": false,
        "min_scaled_eig_H": -0.009773424362736823,
        "min_scaled_eig_Hp": -0.01947581279826099
      },
      {
        "r": 6,
        "det_H_str": "-3.694507263e-85",
        "det_H_positive": false,
        "det_Hp_str": "-2.255888168e-101",
        "det_Hp_positive": false,
        "min_scaled_eig_H": -0.03694751386812646,
        "min_scaled_eig_Hp": -0.05950511991845202
      }
    ]
  },
  {
    "sigma": 0.2,
    "tau": 14.1347,
    "first_r_with_det_H_nonpositive": 5,
    "first_r_with_det_Hp_nonpositive": 4,
    "hankel_rows": [
      {
        "r": 1,
        "det_H_str": "0.03310950634",
        "det_H_positive": true,
        "det_Hp_str": "8.717764746e-5",
        "det_Hp_positive": true,
        "min_scaled_eig_H": 1.0,
        "min_scaled_eig_Hp": 1.0
      },
      {
        "r": 2,
        "det_H_str": "5.44225291e-9",
        "det_H_positive": true,
        "det_Hp_str": "1.127996906e-14",
        "det_Hp_positive": true,
        "min_scaled_eig_H": 0.23663929831449448,
        "min_scaled_eig_Hp": 0.03447922832584582
      },
      {
        "r": 3,
        "det_H_str": "6.209536376e-22",
        "det_H_positive": true,
        "det_Hp_str": "7.543458565e-31",
        "det_Hp_positive": true,
        "min_scaled_eig_H": 0.005476333103879471,
        "min_scaled_eig_Hp": 0.0005393750290269243
      },
      {
        "r": 4,
        "det_H_str": "1.246743873e-42",
        "det_H_positive": true,
        "det_Hp_str": "-1.416829742e-52",
        "det_Hp_positive": false,
        "min_scaled_eig_H": 2.8722814065251716e-06,
        "min_scaled_eig_Hp": -5.5965460441358574e-05
      },
      {
        "r": 5,
        "det_H_str": "-2.337038117e-65",
        "det_H_positive": false,
        "det_Hp_str": "-7.08094843e-80",
        "det_Hp_positive": false,
        "min_scaled_eig_H": -0.00024246889220363096,
        "min_scaled_eig_Hp": -0.00047674959751738886
      },
      {
        "r": 6,
        "det_H_str": "-5.939228872e-96",
        "det_H_positive": false,
        "det_Hp_str": "-1.05305624e-113",
        "det_Hp_positive": false,
        "min_scaled_eig_H": -0.0010582572351420965,
        "min_scaled_eig_Hp": -0.0019086286870519478
      }
    ]
  },
  {
    "sigma": 0.05,
    "tau": 14.1347,
    "first_r_with_det_H_nonpositive": 5,
    "first_r_with_det_Hp_nonpositive": 5,
    "hankel_rows": [
      {
        "r": 1,
        "det_H_str": "0.03311514119",
        "det_H_positive": true,
        "det_Hp_str": "8.727162377e-5",
        "det_Hp_positive": true,
        "min_scaled_eig_H": 1.0,
        "min_scaled_eig_Hp": 1.0
      },
      {
        "r": 2,
        "det_H_str": "5.460771844e-9",
        "det_H_positive": true,
        "det_Hp_str": "1.14194273e-14",
        "det_Hp_positive": true,
        "min_scaled_eig_H": 0.23683718966228473,
        "min_scaled_eig_Hp": 0.03471822405847047
      },
      {
        "r": 3,
        "det_H_str": "6.485093518e-22",
        "det_H_positive": true,
        "det_Hp_str": "9.242951148e-31",
        "det_Hp_positive": true,
        "min_scaled_eig_H": 0.005657623719801954,
        "min_scaled_eig_Hp": 0.0006422750321239496
      },
      {
        "r": 4,
        "det_H_str": "3.317835219e-41",
        "det_H_positive": true,
        "det_Hp_str": "1.701662954e-53",
        "det_Hp_positive": true,
        "min_scaled_eig_H": 6.991410332373369e-05,
        "min_scaled_eig_Hp": 4.3318961259490735e-06
      },
      {
        "r": 5,
        "det_H_str": "-9.305272157e-67",
        "det_H_positive": false,
        "det_Hp_str": "-4.273759833e-81",
        "det_Hp_positive": false,
        "min_scaled_eig_H": -1.2205222246349716e-06,
        "min_scaled_eig_Hp": -3.562893732768598e-06
      },
      {
        "r": 6,
        "det_H_str": "-3.697185204e-97",
        "det_H_positive": false,
        "det_Hp_str": "-5.887053968e-115",
        "det_Hp_positive": false,
        "min_scaled_eig_H": -1.1402038563284173e-05,
        "min_scaled_eig_Hp": -3.013546398347951e-05
      }
    ]
  }
];

export const LI_COEFFICIENTS_NO_ZEROS: { n: number; lambda_n: number; positive: boolean }[] = [
  {
    "n": 1,
    "lambda_n": 0.023095708966121033,
    "positive": true
  },
  {
    "n": 2,
    "lambda_n": 0.09234573522804668,
    "positive": true
  },
  {
    "n": 3,
    "lambda_n": 0.2076389205543248,
    "positive": true
  },
  {
    "n": 4,
    "lambda_n": 0.36879047949224164,
    "positive": true
  },
  {
    "n": 5,
    "lambda_n": 0.5755427144611774,
    "positive": true
  },
  {
    "n": 6,
    "lambda_n": 0.8275660122823792,
    "positive": true
  },
  {
    "n": 7,
    "lambda_n": 1.1244601175709594,
    "positive": true
  },
  {
    "n": 8,
    "lambda_n": 1.4657556771470606,
    "positive": true
  },
  {
    "n": 9,
    "lambda_n": 1.8509160483825342,
    "positive": true
  },
  {
    "n": 10,
    "lambda_n": 2.2793393631931576,
    "positive": true
  },
  {
    "n": 11,
    "lambda_n": 2.750360838220196,
    "positive": true
  },
  {
    "n": 12,
    "lambda_n": 3.2632553206246198,
    "positive": true
  }
];
