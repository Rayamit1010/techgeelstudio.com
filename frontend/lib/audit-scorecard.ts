/**
 * Shared scoring for the self-audit scorecards (/free-google-ads-audit/,
 * /free-local-seo-audit/). Each check has a weight: 3 = problems that distort
 * everything else, 2 = common sources of waste, 1 = improvements once the
 * basics work. The score guides where to look first; it doesn't measure
 * anyone's account.
 */

export type Answer = "yes" | "unsure" | "no";

export interface AuditCheck {
  id: string;
  question: string;
  why: string;
  fix: string;
  weight: 1 | 2 | 3;
}

export interface AuditSection {
  title: string;
  checks: AuditCheck[];
}

export type Band = "attention" | "gains" | "solid";

export interface AuditResult {
  answered: number;
  total: number;
  score: number;
  band: Band;
  fixes: AuditCheck[];
}

const POINTS: Record<Answer, number> = { yes: 1, unsure: 0.5, no: 0 };

export function scoreAudit(sections: AuditSection[], answers: Record<string, Answer | undefined>): AuditResult {
  const checks = sections.flatMap((s) => s.checks);
  let got = 0;
  let possible = 0;
  const no: AuditCheck[] = [];
  const unsure: AuditCheck[] = [];
  for (const check of checks) {
    const a = answers[check.id];
    if (!a) continue;
    possible += check.weight;
    got += check.weight * POINTS[a];
    if (a === "no") no.push(check);
    if (a === "unsure") unsure.push(check);
  }
  const byWeight = (x: AuditCheck, y: AuditCheck) => y.weight - x.weight;
  const score = possible ? Math.round((got / possible) * 100) : 0;
  return {
    answered: checks.filter((c) => answers[c.id]).length,
    total: checks.length,
    score,
    band: score >= 80 ? "solid" : score >= 50 ? "gains" : "attention",
    fixes: [...no.sort(byWeight), ...unsure.sort(byWeight)],
  };
}
