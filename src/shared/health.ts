import { issues, outcomes } from "@/shared/data";
import type { ReportId, StoreState } from "@/shared/store";
import { countIssuesBySeverity, isOpen, ruleRows, type RuleRow } from "@/shared/progress";
import type { SeverityCounts } from "@/shared/severity";

export type HealthTone = "conform" | "uncertain" | "nonconform";

export const HEALTH_LABELS: Record<HealthTone, string> = {
  conform: "Sous contrôle",
  uncertain: "À surveiller",
  nonconform: "Action requise",
};

/** Under control ≥ 80 %, To monitor 50–79 %, Needs action < 50 %. */
export function healthTone(score: number): HealthTone {
  return score >= 80 ? "conform" : score >= 50 ? "uncertain" : "nonconform";
}

/** Share of rules Verified, in %. */
export function verifiedShare(rows: RuleRow[]): number {
  return rows.length ? Math.round((rows.filter((row) => row.status === "verified").length / rows.length) * 100) : 0;
}

export type OutcomeHealth = {
  id: string;
  tone: HealthTone;
  ruleCount: number;
  rulesAtRisk: number;
  openIssues: number;
  byRisk: SeverityCounts;
};

export function outcomeHealth(state: StoreState, report: ReportId = state.report): OutcomeHealth[] {
  const rows = ruleRows(state, report);
  return outcomes.map((outcome) => {
    const outcomeRows = rows.filter((row) => row.rule.o === outcome.id);
    const open = issues.filter((issue) => issue.o === outcome.id && isOpen(issue, report, state));
    const byRisk = countIssuesBySeverity(open);
    const tone = healthTone(verifiedShare(outcomeRows));
    return {
      id: outcome.id,
      // An outcome with an open Critical issue is never shown above To monitor.
      tone: tone === "conform" && byRisk.critical ? "uncertain" : tone,
      ruleCount: outcomeRows.length,
      rulesAtRisk: outcomeRows.filter((row) => row.status === "risk").length,
      openIssues: open.length,
      byRisk,    };
  });
}

/** Worst first. */
export const TONE_ORDER: Record<HealthTone, number> = {
  nonconform: 0,
  uncertain: 1,
  conform: 2,
};

export type ProjectHealth = {
  tone: HealthTone;
  atRisk: number;
  total: number;
  byTone: Record<HealthTone, number>;
  tones: HealthTone[];
};

export function projectHealth(state: StoreState, report: ReportId = state.report): ProjectHealth {
  const tones = outcomeHealth(state, report)
    .map((outcome) => outcome.tone)
    .sort((a, b) => TONE_ORDER[a] - TONE_ORDER[b]);
  const byTone: Record<HealthTone, number> = { conform: 0, uncertain: 0, nonconform: 0 };
  tones.forEach((tone) => (byTone[tone] += 1));
  return {
    tone: tones[0] ?? "conform",
    atRisk: tones.length - byTone.conform,
    total: tones.length,
    byTone,
    tones,
  };
}

export const outcomesAtRiskText = (health: ProjectHealth): string =>
  health.atRisk
    ? `${health.atRisk} ${health.atRisk === 1 ? "enjeu" : "enjeux"} sur ${health.total} à risque`
    : health.total === 1
      ? "L'enjeu est sous contrôle"
      : `Les ${health.total} enjeux sont sous contrôle`;
