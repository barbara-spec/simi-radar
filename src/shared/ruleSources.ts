import residentialSourcesJson from "@data/sources.json";
import erpSourcesJson from "@data/erp/sources.json";
import { activeProjectId, type Rule } from "@/shared/data";
import {
  ruleChecks,
  type RuleCheck,
  type RuleCheckStatus,
} from "@/shared/ruleChecks";

/** A source the rules come from (a regulation, a local plan, a code), with its document reference. */
export type RuleSource = {
  id: string;
  name: string;
  ref: string;
  prefixes: string[];
};

/** Sources per project (`data/sources.json`, `data/erp/sources.json`). */
const SOURCES: Record<string, RuleSource[]> = {
  residential: residentialSourcesJson as RuleSource[],
  erp: erpSourcesJson as RuleSource[],
};

/** The active project's sources. */
export const ruleSources = (): RuleSource[] => SOURCES[activeProjectId] ?? [];

/** The source of a rule: the first one whose prefix starts its legal source (« CCH art. R.143-1… » → the CCH). */
export const sourceOf = (rule: Pick<Rule, "s">): RuleSource | undefined => {
  const sources = ruleSources();
  return (
    sources.find((source) =>
      source.prefixes.some((prefix) => rule.s.startsWith(prefix)),
    ) ?? sources.at(-1)
  );
};

export type SourceCounts = { source: RuleSource; total: number } & Record<
  RuleCheckStatus,
  number
>;

const countsOf = (checks: RuleCheck[]): Omit<SourceCounts, "source"> => ({
  total: checks.length,
  compliant: checks.filter((check) => check.status === "compliant").length,
  issue: checks.filter((check) => check.status === "issue").length,
  unchecked: checks.filter((check) => check.status === "unchecked").length,
  na: checks.filter((check) => check.status === "na").length,
});

/** Rules verified per source, from the same statuses as the « Rules verified » tab. */
export const sourceCounts = (): SourceCounts[] =>
  ruleSources()
    .map((source) => ({
      source,
      ...countsOf(
        ruleChecks.filter((check) => sourceOf(check.rule)?.id === source.id),
      ),
    }))
    .filter((row) => row.total > 0);

export const allRuleCounts = () => countsOf(ruleChecks);

/** Compliant rules the expert highlighted (`highlight` in `data/rules.json`). */
export const highlightedCompliant = () =>
  ruleChecks.filter(
    (check) => check.status === "compliant" && check.rule.highlight,
  );
