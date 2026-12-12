import { runMultiplicativeExperiment } from '../../experiments/typescript/multiplicative-checks';

export function runQuickVerificationSuite(maxN = 60) {
  return runMultiplicativeExperiment(maxN);
}
