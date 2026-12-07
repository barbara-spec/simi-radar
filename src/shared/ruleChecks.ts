import { issuesOfRule, onProjectData, rules, type Issue, type Rule } from "@/shared/data";

/**
 * « Règles vérifiées »: what Freeda concluded on each rule of the published analysis, issues or not. A rule with at
 * least one issue is « Risque relevé »; « Non applicable » rules are marked `na` in `data/rules.json`; every other
 * rule is « Conforme ». This client test shows a sample of the compliant rules of the report, not all of them.
 */
export type RuleCheckStatus = "compliant" | "issue" | "unchecked" | "na";

/** Order of the status filter and of the status groups. */
export const RULE_CHECK_ORDER: RuleCheckStatus[] = ["compliant", "issue", "unchecked", "na"];

export const RULE_CHECK_LABELS: Record<RuleCheckStatus, string> = {
  compliant: "Conforme",
  issue: "Risque relevé",
  unchecked: "Non vérifiée",
  na: "Non applicable",
};

/** Rule title → the missing document it could not be checked without (none in this analysis). */
const NOT_CHECKED: Record<string, string> = {};

/** Theme of a rule: its collection in Freeda's report. */
export const themeOf = (rule: Pick<Rule, "collection">): string => rule.collection ?? "Autres règles";

export type RuleCheck = {
  rule: Rule;
  status: RuleCheckStatus;
  theme: string;
  /** Every issue the rule gave in this analysis (an issue belongs to one rule). */
  issues: Issue[];
  /** « Not checked »: the missing document. */
  missing?: string;
};

/** Every rule of the first analysis with its status, for the active project. */
export let ruleChecks: RuleCheck[] = [];
const checkOf = (rule: Rule): RuleCheck => {
  const ruleIssues = issuesOfRule(rule);
  const status: RuleCheckStatus = ruleIssues.length
    ? "issue"
    : NOT_CHECKED[rule.t]
      ? "unchecked"
      : rule.na
        ? "na"
        : "compliant";
  return {
    rule,
    status,
    theme: themeOf(rule),
    issues: ruleIssues,
    missing: status === "unchecked" ? NOT_CHECKED[rule.t] : undefined,
  };
};

onProjectData(() => {
  ruleChecks = rules.map(checkOf);
});
