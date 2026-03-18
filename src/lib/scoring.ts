export function calculateCollegiumAverage(
  scores: Array<{ overallScore: number | null }>
): number | null {
  const validScores = scores
    .map((s) => s.overallScore)
    .filter((s): s is number => s !== null);

  if (validScores.length === 0) return null;
  const sum = validScores.reduce((a, b) => a + b, 0);
  return Math.round((sum / validScores.length) * 100) / 100;
}

export function calculateOverallScore(evaluation: {
  rdScore?: number | null;
  publicationsScore?: number | null;
  financialScore?: number | null;
  fieldWorkScore?: number | null;
  policyScore?: number | null;
  hrdScore?: number | null;
  awardsScore?: number | null;
}): number | null {
  const scores = [
    evaluation.rdScore,
    evaluation.publicationsScore,
    evaluation.financialScore,
    evaluation.fieldWorkScore,
    evaluation.policyScore,
    evaluation.hrdScore,
    evaluation.awardsScore,
  ].filter((s): s is number => s !== null && s !== undefined);

  if (scores.length === 0) return null;
  const sum = scores.reduce((a, b) => a + b, 0);
  return Math.round((sum / scores.length) * 100) / 100;
}

export function getScoreCategory(score: number): string {
  if (score >= 1.1) return "Exceptional";
  if (score >= 0.9) return "Very Good";
  if (score >= 0.8) return "Good";
  if (score >= 0.7) return "Satisfactory";
  return "Below Expectation";
}

export function validateFinalDecision(
  decision: string,
  finalScore: number,
  recommendedMin: number,
  recommendedMax: number
): { valid: boolean; reason?: string } {
  if (decision === "CONCUR") {
    if (finalScore < recommendedMin || finalScore > recommendedMax) {
      return {
        valid: false,
        reason: `For CONCUR, final score must be within recommended range (${recommendedMin}-${recommendedMax})`,
      };
    }
  } else if (decision === "UPGRADE") {
    if (finalScore <= recommendedMax) {
      return {
        valid: false,
        reason: `For UPGRADE, final score must be above recommended max (${recommendedMax})`,
      };
    }
  } else if (decision === "DOWNGRADE") {
    if (finalScore >= recommendedMin) {
      return {
        valid: false,
        reason: `For DOWNGRADE, final score must be below recommended min (${recommendedMin})`,
      };
    }
  }
  return { valid: true };
}
