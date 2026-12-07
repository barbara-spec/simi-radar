import {
  findings,
  findingsOfRule,
  issuesOfFinding,
  pages,
  replaceObservationTokens,
  ruleById,
  type Issue,
  type Observation,
  type Rule,
} from "@/shared/data";
import type { RuleCheck } from "@/shared/ruleChecks";

/**
 * The evaluations behind each rule of « Règles vérifiées » (its detail pop-up): what Freeda concluded, one entry per
 * evaluation, with its proofs.
 * - Risque relevé: the rule's evaluations (`issues.json`), each Non conforme, with its observations and its risks.
 * - Conforme: one evaluation, the report's conclusion on the rule (`note` in `rules.json`), and 1–2 illustrative
 *   proofs on pages of the same collection's evaluations (else of the project), zones generated from the rule id.
 * - Non vérifiée / Non applicable: one evaluation whose text is the reason (the report's `note`), no proof.
 * An evaluation's result is Freeda's conclusion, never a fix status.
 */
export type EvaluationResult = "noncompliant" | "compliant" | "unchecked" | "na";

export const EVALUATION_RESULT_LABELS: Record<EvaluationResult, string> = {
  noncompliant: "Non conforme",
  compliant: "Conforme",
  unchecked: "Non vérifiée",
  na: "Non applicable",
};

export type RuleEvaluation = {
  id: string;
  result: EvaluationResult;
  /** A finding's title. */
  title?: string;
  /** What Freeda found or checked; for Non vérifiée / Non applicable, the reason. */
  text: string;
  /** Severity of a finding (4 to 1); compliant proofs are framed in the neutral style. */
  g: number;
  proofs: Observation[];
  /** The issues holding the finding. */
  issues: Issue[];
};

/** A stable number from a string (FNV-1a). */
const hashOf = (text: string) => {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return hash >>> 0;
};

/** Pages of the evaluations of the same collection, else every page of the project. */
const pagesFor = (rule: Rule): string[] => {
  const ofCollection = findings
    .filter((finding) => ruleById[finding.ruleId]?.collection === rule.collection)
    .flatMap((finding) => finding.docs.map((doc) => doc.k));
  const keys = [...new Set(ofCollection.length ? ofCollection : Object.keys(pages))].filter((key) => pages[key]);
  return keys;
};

const compliantEvaluation = (rule: Rule): RuleEvaluation => {
  const hash = hashOf(rule.id);
  const keys = pagesFor(rule);
  const start = keys.length ? hash % keys.length : 0;
  const picked = [keys[start], keys[(start + 1) % keys.length]].filter((key, index, all): key is string => !!key && all.indexOf(key) === index);
  const count = picked.length > 1 && hash % 3 !== 0 ? 2 : 1;
  const id = `${rule.id}-check`;
  const proofs: Observation[] = picked.slice(0, count).map((k, index) => {
    const seed = hash >>> (index * 7);
    const w = 22 + (seed % 15);
    const h = 10 + ((seed >>> 4) % 11);
    return {
      k,
      x: 6 + ((seed >>> 8) % (88 - w)),
      y: 10 + ((seed >>> 12) % (78 - h)),
      w,
      h,
      id: `${id}-${index + 1}`,
      letter: "",
      note: undefined,
      indice: undefined,
      finding: id,
      rule: rule.id,
    };
  });
  return {
    id,
    result: "compliant",
    text: rule.note ?? "Ce que montrent les documents respecte la règle.",
    g: 1,
    proofs,
    issues: [],
  };
};

/* ---------- Every evaluation of a rule ---------- */

export const evaluationsOfRule = (check: RuleCheck): RuleEvaluation[] => {
  const { rule } = check;
  if (check.status === "issue")
    return findingsOfRule(rule).map((finding) => ({
      id: finding.id,
      result: "noncompliant",
      title: finding.title,
      text: replaceObservationTokens(finding.found, finding),
      g: finding.g,
      proofs: finding.docs,
      issues: issuesOfFinding(finding.id),
    }));
  if (check.status === "unchecked")
    return [{ id: `${rule.id}-check`, result: "unchecked", text: `Document manquant : ${check.missing}`, g: 1, proofs: [], issues: [] }];
  if (check.status === "na")
    return [
      {
        id: `${rule.id}-check`,
        result: "na",
        text: rule.note ?? "Cette règle ne s'applique pas à ce projet.",
        g: 1,
        proofs: [],
        issues: [],
      },
    ];
  return [compliantEvaluation(rule)];
};
