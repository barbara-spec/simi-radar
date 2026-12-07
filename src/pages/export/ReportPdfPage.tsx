import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useSearch } from "@tanstack/react-router";
import {
  clientOf,
  clients,
  documents,
  documentsOfIssue,
  expert,
  issues,
  outcomeById,
  reportById,
  ruleById,
  ruleInfo,
  rules,
  useProject,
  type Finding,
  type Issue,
  type Observation,
} from "@/shared/data";
import { useStore } from "@/shared/store";
import {
  issueComments,
  isOpen,
  issueStatusOf,
  PROGRESS_LABELS,
  PROGRESS_ORDER,
  threadReplies,
  type Progress,
} from "@/shared/progress";
import type { StoreState as State } from "@/shared/store";
import {
  outcomeHealth,
  projectHealth,
  TONE_ORDER,
  HEALTH_LABELS,
} from "@/shared/health";
import { severityOf } from "@/shared/severity";
import {
  ruleChecks,
  RULE_CHECK_LABELS,
  themeOf,
  type RuleCheck,
} from "@/shared/ruleChecks";
import { evaluationsOfRule } from "@/shared/ruleEvaluations";
import { StatusIcon } from "@/shared/ui";
import { plural } from "@/shared/format";
import { proofDocument, proofPage } from "@/pages/issue/parts/ProofViewer";
import { ObservationCrop } from "@/pages/issue/parts/ObservationCrop";
import { splitWho, timeLabel } from "@/pages/issue/parts/Timeline";
import {
  ClientLogo,
  CONTENT_H,
  CONTENT_W,
  CoverSheet,
  CriticalityLabel,
  FreedaLogo,
  HEALTH_CARD_COLORS,
  HealthLabel,
  InteriorSheet,
  IssueStatusLabel,
  PDF,
} from "@/pages/export/ReportSheets";
import {
  parseSections,
  reportFileName,
  type IssueGrouping,
  type ReportExportSearch,
} from "@/pages/export/reportOptions";
import { ScopeContent } from "@/pages/export/ScopeSheet";

/* ---------- Flowing content: blocks packed into pages after measuring ---------- */

/** A piece of content that is never split across two pages. */
type Block = {
  key: string;
  node: ReactNode;
  /** Space above it, dropped at the top of a page. */
  gap: number;
  /** Never the last block of a page: goes to the next page with the block after it. */
  keepWithNext?: boolean;
  /** A 1 px line and 24 px above it, except at the top of a page (between two issues). */
  rule?: boolean;
  /** A line repeated at the top of a page this block opens, when it continues something (an issue, a table). */
  continued?: ReactNode;
  /** The page header when this block opens a page (the issue group it belongs to); else the flow's. */
  header?: { left: ReactNode; right: string };
};

/** A run of pages sharing one header: an outcome's issues, the rules verified, the recap. */
type Flow = {
  key: string;
  headerLeft: ReactNode;
  headerRight: string;
  footer: string;
  blocks: Block[];
};

/** Height of the « continued » line at the top of a page. */
const CONTINUED_H = 30;

type Page = { flow: Flow; blocks: Block[]; continued?: ReactNode };

const paginate = (flows: Flow[], heights: Map<string, number>): Page[] => {
  const pages: Page[] = [];
  const height = (block: Block) => heights.get(block.key) ?? 0;
  for (const flow of flows) {
    let current: Page = { flow, blocks: [] };
    let used = 0;
    flow.blocks.forEach((block, index) => {
      const next = block.keepWithNext ? flow.blocks[index + 1] : undefined;
      const need = (current.blocks.length ? block.gap : 0) + height(block);
      const withNext = next ? next.gap + height(next) : 0;
      if (current.blocks.length && used + need + withNext > CONTENT_H) {
        pages.push(current);
        current = { flow, blocks: [], continued: block.continued };
        used = block.continued ? CONTINUED_H : 0;
      }
      used += (current.blocks.length ? block.gap : 0) + height(block);
      current.blocks.push(block);
    });
    if (current.blocks.length) pages.push(current);
  }
  return pages;
};

/* ---------- Grouping of the issue pages ---------- */

type IssueGroup = { key: string; label: string; issues: Issue[] };

/** Issue pages by theme (of the issue's first rule), status, or collaborator (first role to bring to the table). */
const groupIssues = (
  list: Issue[],
  by: IssueGrouping,
  state: State,
): IssueGroup[] => {
  const keyOf = (issue: Issue): string =>
    by === "status"
      ? issueStatusOf(issue, state).status
      : by === "collaborator"
        ? (issue.people[0] ?? "Aucun intervenant désigné")
        : themeOf(issue.rules[0]!.rule);
  const groups = new Map<string, Issue[]>();
  for (const issue of list)
    groups.set(keyOf(issue), [...(groups.get(keyOf(issue)) ?? []), issue]);
  const worst = (issues: Issue[]) =>
    Math.max(...issues.map((issue) => issue.g));
  return [...groups.entries()]
    .map(([key, issues]) => ({
      key,
      label: by === "status" ? PROGRESS_LABELS[key as Progress] : key,
      issues,
    }))
    .sort((a, b) =>
      by === "status"
        ? PROGRESS_ORDER.indexOf(a.key as Progress) -
          PROGRESS_ORDER.indexOf(b.key as Progress)
        : worst(b.issues) - worst(a.issues) ||
          b.issues.length - a.issues.length ||
          a.label.localeCompare(b.label),
    );
};

/* ---------- Small pieces ---------- */

const muted = { color: PDF.muted } as const;
const ink = { color: PDF.ink } as const;

/** `[words](I-01)` in the expert's text → « words ». */
const plainReading = (text: string) =>
  text.replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1");

const longDate = (iso: string) =>
  new Date(`${iso}T12:00:00`)
    .toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
    .replace(/^1 /, "1er ");

const priorityOrder = (list: Issue[]) => [...list].sort((a, b) => b.g - a.g);

const ProofCard = ({ issue, obs }: { issue: Issue; obs: Observation }) => (
  <figure className="flex min-w-0 flex-col gap-1.5">
    <span
      className="relative block overflow-hidden rounded-[8px]"
      style={{
        height: 112,
        border: `1px solid ${PDF.borderLight}`,
        background: PDF.soft,
      }}
    >
      <ObservationCrop e={obs} issue={issue} />
    </span>
    <span className="text-[11px] font-medium" style={muted}>
      {obs.letter} · {proofDocument(obs)} · {proofPage(obs)}
    </span>
    {obs.quote || obs.note ? (
      <span className="text-[12px] font-medium" style={ink}>
        {obs.quote ? `« ${obs.quote} »` : obs.note}
      </span>
    ) : null}
  </figure>
);

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="grid grid-cols-[150px_1fr] gap-3 text-[12px]">
    <span className="font-medium" style={muted}>
      {label}
    </span>
    <span className="font-medium" style={ink}>
      {children}
    </span>
  </div>
);

const Continued = ({ children }: { children: ReactNode }) => (
  <span
    className="block truncate text-[11px] font-medium"
    style={{ ...muted, height: CONTINUED_H }}
  >
    {children}
  </span>
);

const EvaluationHead = ({ finding, n }: { finding: Finding; n: number }) => {
  const rule = ruleById[finding.ruleId];
  const info = rule ? ruleInfo(rule) : undefined;
  const why = finding.consequence ?? info?.whyItMatters ?? "";
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-start gap-2.5">
        <span
          className="flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold"
          style={{ background: PDF.soft, color: PDF.ink }}
        >
          {n}
        </span>
        <h4 className="text-[14px] font-semibold" style={ink}>
          {finding.title}
        </h4>
      </div>
      <div className="flex flex-col gap-1.5 pl-[30px]">
        {why ? <Row label="Pourquoi c'est important">{why}</Row> : null}
        {rule ? <Row label="Règle">{rule.t}</Row> : null}
        <Row label="Source">
          {finding.ref ?? info?.article ?? rule?.s ?? "–"}
        </Row>
      </div>
    </div>
  );
};

const CommentLine = ({ who, d, t }: { who: string; d: string; t: string }) => {
  const [name, role] = splitWho(who);
  return (
    <div className="flex flex-col gap-0.5 text-[12px]">
      <span>
        <b className="font-semibold" style={ink}>
          {name}
        </b>
        <span className="font-medium" style={muted}>
          {role ? ` ${role.trim()}` : ""} · {timeLabel({ d })}
        </span>
      </span>
      <span className="font-medium whitespace-pre-line" style={ink}>
        {t}
      </span>
    </div>
  );
};

/** The soft comments box, cut into blocks (a comment is never split; the box can continue on the next page). */
const softPiece = (first: boolean, last: boolean) => ({
  background: PDF.soft,
  padding: `${first ? 14 : 6}px 16px ${last ? 14 : 6}px`,
  borderTopLeftRadius: first ? 8 : 0,
  borderTopRightRadius: first ? 8 : 0,
  borderBottomLeftRadius: last ? 8 : 0,
  borderBottomRightRadius: last ? 8 : 0,
});

/* ---------- The page ---------- */

/**
 * `/export/report`: the PDF report as A4 sheets (cover, summary, issue pages by outcome, rules verified, recap),
 * laid out as real HTML so the text stays selectable. Flowing sections are measured, then packed into pages so a
 * proof, a comment or a row is never cut; page numbers are computed after that. Opened in a hidden iframe by the
 * export dialog, which prints it (« Save as PDF ») once it posts `radar-report-ready`.
 */
export const ReportPdfPage = () => {
  const search = useSearch({ strict: false }) as ReportExportSearch;
  const { state } = useStore();
  const project = useProject();
  const client = (search.client && clients[search.client]) || clientOf(project);
  const report =
    reportById[search.analysis ?? state.report] ?? reportById.first;
  const sections = parseSections(search.options);
  const groupBy: IssueGrouping =
    search.group === "status" || search.group === "collaborator"
      ? search.group
      : "theme";
  const scope = search.scope === "all" ? "all" : "open";
  const fileName = reportFileName(project.name, report.name);
  const analysisLine = `${project.name} · ${report.name}`;

  // The selection bar of Risques relevés exports only the selected risks.
  const wanted = search.issues ? new Set(search.issues.split(",")) : undefined;
  const chosen = issues.filter(
    (issue) =>
      (!wanted || wanted.has(issue.id)) &&
      (scope === "all" || isOpen(issue, report.id, state)),
  );
  const analysedDocuments = documents.filter(
    (doc) => doc.state === "Analysed",
  ).length;
  const openOf = (list: Issue[]) =>
    list.filter((issue) => isOpen(issue, report.id, state));
  const health = projectHealth(state, report.id);
  const outcomeRows = outcomeHealth(state, report.id).sort(
    (a, b) =>
      TONE_ORDER[a.tone] - TONE_ORDER[b.tone] || b.openIssues - a.openIssues,
  );
  const ranked = priorityOrder(chosen);

  /* Flows */
  const flows = useMemo<Flow[]>(() => {
    const list: Flow[] = [];

    if (sections.has("issues")) {
      // One flow: a group starts where the previous one ends, under its own title (no page per group).
      const issueBlocks: Block[] = [];
      groupIssues(chosen, groupBy, state).forEach((issueGroup, groupIndex) => {
        const group = priorityOrder(issueGroup.issues);
        const open = openOf(issueGroup.issues).length;
        const openLabel = plural(open, "risque ouvert", "risques ouverts");
        const blocks: Block[] = [
          {
            key: `group-${issueGroup.key}`,
            gap: groupIndex ? 40 : 0,
            keepWithNext: true,
            node: (
              <div
                className="flex items-baseline justify-between pb-2"
                style={{ borderBottom: `2px solid ${PDF.ink}` }}
              >
                <span className="text-[16px] font-semibold" style={ink}>
                  {issueGroup.label}
                </span>
                <span className="text-[12px] font-medium" style={muted}>
                  {openLabel}
                </span>
              </div>
            ),
          },
        ];
        group.forEach((issue, issueIndex) => {
          const status = issueStatusOf(issue, state).status;
          const continued = <Continued>{issue.title} · suite</Continued>;
          blocks.push({
            key: `${issue.id}-head`,
            gap: issueIndex ? 28 : 18,
            rule: issueIndex > 0,
            keepWithNext: true,
            node: (
              <div className="flex flex-col gap-2">
                <span className="flex items-center gap-4">
                  <CriticalityLabel g={issue.g} />
                  <IssueStatusLabel status={status} />
                </span>
                <h3
                  className="text-[18px] font-semibold"
                  style={{ ...ink, letterSpacing: "-0.01em" }}
                >
                  {issue.title}
                </h3>
              </div>
            ),
          });
          const paragraphs = issue.summary.split(/\n\n+/);
          paragraphs.forEach((paragraph, index) =>
            blocks.push({
              key: `${issue.id}-reading-${index}`,
              gap: index ? 8 : 14,
              continued,
              node: (
                <div className="flex flex-col gap-1.5">
                  {index === 0 ? (
                    <span
                      className="text-[11px] font-semibold tracking-[0.06em] uppercase"
                      style={muted}
                    >
                      Lecture de l’expert · {expert.fullName}
                    </span>
                  ) : null}
                  <p
                    className="text-[12.5px] leading-[1.55] font-medium"
                    style={ink}
                  >
                    {plainReading(paragraph)}
                  </p>
                </div>
              ),
            }),
          );
          issue.findings.forEach((finding, index) => {
            blocks.push({
              key: `${issue.id}-${finding.id}-head`,
              gap: 22,
              keepWithNext: finding.docs.length > 0,
              continued,
              node: <EvaluationHead finding={finding} n={index + 1} />,
            });
            const shown = finding.docs.slice(0, 4);
            for (let at = 0; at < shown.length; at += 2) {
              blocks.push({
                key: `${issue.id}-${finding.id}-proofs-${at}`,
                gap: 12,
                continued,
                node: (
                  <div className="grid grid-cols-2 gap-4 pl-[30px]">
                    {shown.slice(at, at + 2).map((obs) => (
                      <ProofCard key={obs.id} issue={issue} obs={obs} />
                    ))}
                  </div>
                ),
              });
            }
            if (finding.docs.length > 4)
              blocks.push({
                key: `${issue.id}-${finding.id}-more`,
                gap: 8,
                continued,
                node: (
                  <span
                    className="block pl-[30px] text-[11px] font-medium"
                    style={muted}
                  >
                    +
                    {plural(
                      finding.docs.length - 4,
                      "autre preuve",
                      "autres preuves",
                    )}{" "}
                    dans Radar
                  </span>
                ),
              });
          });
          if (issue.people.length)
            blocks.push({
              key: `${issue.id}-people`,
              gap: 22,
              continued,
              node: (
                <p className="text-[12px] font-medium" style={ink}>
                  <span style={muted}>Qui réunir autour de la table · </span>
                  {issue.people.join(" · ")}
                </p>
              ),
            });
          if (sections.has("comments")) {
            const threads = issueComments(issue.id, state);
            if (threads.length) {
              const count = threads.reduce(
                (sum, thread) =>
                  sum + 1 + threadReplies(thread.id, state).length,
                0,
              );
              const pieces: { key: string; node: ReactNode }[] = [];
              threads.forEach((thread, index) => {
                const replies = threadReplies(thread.id, state);
                const last = replies.at(-1);
                pieces.push({
                  key: `${issue.id}-c-${thread.id ?? index}`,
                  node: (
                    <div
                      style={
                        index
                          ? {
                              borderTop: `1px solid ${PDF.border}`,
                              paddingTop: 10,
                            }
                          : undefined
                      }
                    >
                      <CommentLine who={thread.who} d={thread.d} t={thread.t} />
                    </div>
                  ),
                });
                if (last)
                  pieces.push({
                    key: `${issue.id}-c-${thread.id ?? index}-last`,
                    node: (
                      <div
                        className="flex flex-col gap-1.5 pl-4"
                        style={{ borderLeft: `2px solid ${PDF.border}` }}
                      >
                        {replies.length > 1 ? (
                          <span
                            className="text-[11px] font-medium"
                            style={muted}
                          >
                            {plural(
                              replies.length - 1,
                              "autre réponse",
                              "autres réponses",
                            )}{" "}
                            dans Radar
                          </span>
                        ) : null}
                        <CommentLine who={last.who} d={last.d} t={last.t} />
                      </div>
                    ),
                  });
              });
              blocks.push({
                key: `${issue.id}-comments`,
                gap: 22,
                keepWithNext: true,
                continued,
                node: (
                  <div style={softPiece(true, false)} className="pb-1.5">
                    <span className="text-[12px] font-semibold" style={ink}>
                      Commentaires · {count}
                    </span>
                  </div>
                ),
              });
              pieces.forEach((piece, index) =>
                blocks.push({
                  key: piece.key,
                  gap: 0,
                  continued,
                  node: (
                    <div style={softPiece(false, index === pieces.length - 1)}>
                      {piece.node}
                    </div>
                  ),
                }),
              );
            }
          }
        });
        issueBlocks.push(
          ...blocks.map((block) => ({
            ...block,
            header: { left: issueGroup.label, right: openLabel },
          })),
        );
      });
      const totalOpen = openOf(chosen).length;
      list.push({
        key: "issues",
        headerLeft: "Risques",
        headerRight: plural(totalOpen, "risque ouvert", "risques ouverts"),
        footer: analysisLine,
        blocks: issueBlocks,
      });
    }

    if (sections.has("rules")) {
      const verified = ruleChecks.filter((check) => check.status !== "issue");
      const count = (status: RuleCheck["status"]) =>
        verified.filter((check) => check.status === status).length;
      const blocks: Block[] = [
        {
          key: "rules-title",
          gap: 0,
          node: (
            <div className="flex flex-col gap-1.5">
              <h2
                className="text-[24px] font-semibold"
                style={{ ...ink, letterSpacing: "-0.02em" }}
              >
                Règles vérifiées
              </h2>
              <span className="text-[13px] font-medium" style={ink}>
                {[
                  plural(
                    verified.length,
                    "règle sans risque",
                    "règles sans risque",
                  ),
                  plural(count("compliant"), "conforme", "conformes"),
                  count("na")
                    ? plural(count("na"), "non applicable", "non applicables")
                    : "",
                  count("unchecked")
                    ? plural(
                        count("unchecked"),
                        "non vérifiée",
                        "non vérifiées",
                      )
                    : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </div>
          ),
        },
      ];
      for (const row of outcomeRows) {
        const outcome = outcomeById[row.id]!;
        const group = verified.filter((check) => check.rule.o === row.id);
        if (!group.length) continue;
        const continued = <Continued>{outcome.protects} · suite</Continued>;
        blocks.push({
          key: `rules-${row.id}`,
          gap: 24,
          keepWithNext: true,
          node: (
            <div
              className="flex items-baseline justify-between pb-1"
              style={{ borderBottom: `1px solid ${PDF.border}` }}
            >
              <span className="text-[14px] font-semibold" style={ink}>
                {outcome.protects}
              </span>
              <span className="text-[11px] font-medium" style={muted}>
                {plural(group.length, "règle", "règles")}
              </span>
            </div>
          ),
        });
        group.forEach((check) => {
          const detail =
            check.status === "unchecked"
              ? `Document manquant : ${check.missing}`
              : (evaluationsOfRule(check)[0]?.text ?? "");
          const info = ruleInfo(check.rule);
          blocks.push({
            key: `rule-${check.rule.id}`,
            gap: 0,
            continued,
            node: (
              <div
                className="flex flex-col gap-1 py-2.5"
                style={{ borderBottom: `1px solid ${PDF.borderLight}` }}
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="text-[12.5px] font-semibold" style={ink}>
                    {check.rule.t}
                  </span>
                  <span
                    className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium"
                    style={ink}
                  >
                    <StatusIcon
                      kind={
                        check.status === "compliant"
                          ? "verified"
                          : check.status === "issue"
                            ? "risk"
                            : check.status
                      }
                      className="size-3.5"
                    />
                    {RULE_CHECK_LABELS[check.status]}
                  </span>
                </div>
                <span className="text-[11px] font-medium" style={muted}>
                  {info.article} · {check.theme}
                </span>
                {detail ? (
                  <span className="text-[12px] font-medium" style={ink}>
                    {detail}
                  </span>
                ) : null}
              </div>
            ),
          });
        });
      }
      list.push({
        key: "rules",
        headerLeft: "Règles vérifiées",
        headerRight: plural(
          verified.length,
          "règle sans risque",
          "règles sans risque",
        ),
        footer: analysisLine,
        blocks,
      });
    }

    if (sections.has("recap")) {
      const open = openOf(chosen);
      const bySeverity = (key: string) =>
        open.filter((issue) => severityOf(issue.g).key === key).length;
      const columns = "grid grid-cols-[24px_92px_1fr_190px] gap-3";
      const tableHead = (
        <div
          className={`${columns} pb-2 text-[11px] font-semibold tracking-[0.04em] uppercase`}
          style={{
            ...muted,
            borderBottom: `1px solid ${PDF.border}`,
            height: CONTINUED_H,
          }}
        >
          <span>#</span>
          <span>Priorité</span>
          <span>Risque · règle · source</span>
          <span>Documents</span>
        </div>
      );
      const blocks: Block[] = [
        {
          key: "recap-title",
          gap: 0,
          node: (
            <div className="flex flex-col gap-1.5">
              <h2
                className="text-[24px] font-semibold"
                style={{ ...ink, letterSpacing: "-0.02em" }}
              >
                Récapitulatif des risques
              </h2>
              <span className="text-[13px] font-medium" style={ink}>
                {plural(open.length, "risque ouvert", "risques ouverts")} ·{" "}
                {plural(bySeverity("critical"), "critique", "critiques")} ·{" "}
                {plural(bySeverity("major"), "majeur", "majeurs")} ·{" "}
                {plural(bySeverity("minor"), "mineur", "mineurs")}
              </span>
            </div>
          ),
        },
        { key: "recap-head", gap: 20, keepWithNext: true, node: tableHead },
        ...ranked.map((issue, index): Block => ({
          key: `recap-${issue.id}`,
          gap: 0,
          continued: tableHead,
          node: (
            <div
              className={`${columns} py-2.5`}
              style={{ borderBottom: `1px solid ${PDF.borderLight}` }}
            >
              <span
                className="text-[12px] font-semibold tabular-nums"
                style={ink}
              >
                {index + 1}
              </span>
              <span>
                <CriticalityLabel g={issue.g} />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-[12px] font-semibold" style={ink}>
                  {issue.title}
                </span>
                <span className="text-[11px] font-medium" style={muted}>
                  {issue.rules
                    .map((r) => `${r.rule.t} (${ruleInfo(r.rule).article})`)
                    .join(" · ")}
                </span>
              </span>
              <span
                className="flex flex-col gap-0.5 text-[11px] font-medium"
                style={ink}
              >
                {documentsOfIssue(issue).map((doc) => (
                  <span key={doc}>{doc}</span>
                ))}
              </span>
            </div>
          ),
        })),
        {
          key: "recap-documents",
          gap: 24,
          node: (
            <div
              className="flex items-center justify-between rounded-[8px] px-4 py-3.5"
              style={{ background: PDF.soft }}
            >
              <span className="text-[13px] font-semibold" style={ink}>
                Documents analysés
              </span>
              <span className="text-[13px] font-medium" style={ink}>
                {plural(
                  analysedDocuments,
                  "document analysé",
                  "documents analysés",
                )}{" "}
                dans Radar
              </span>
            </div>
          ),
        },
      ];
      list.push({
        key: "recap",
        headerLeft: "Récapitulatif des risques",
        headerRight: plural(chosen.length, "risque", "risques"),
        footer: analysisLine,
        blocks,
      });
    }
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    search.options,
    search.scope,
    search.group,
    search.issues,
    project.id,
    report.id,
    state,
  ]);

  /* Measure, then paginate */
  const measureRef = useRef<HTMLDivElement>(null);
  const [heights, setHeights] = useState<Map<string, number>>();
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    document.title = fileName;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=block";
    document.head.appendChild(link);
    const style = document.createElement("style");
    style.textContent = "@page { size: A4; margin: 0; }";
    document.head.appendChild(style);
    let done = false;
    const ready = () => {
      if (!done) setFontsReady(true);
      done = true;
    };
    link.onload = () =>
      void Promise.all(
        ["400", "500", "600"].map((weight) =>
          document.fonts.load(`${weight} 12px Inter`),
        ),
      )
        .catch(() => {})
        .then(ready);
    link.onerror = ready;
    // Offline: lay out with the fallback font.
    const timer = window.setTimeout(ready, 4000);
    return () => {
      window.clearTimeout(timer);
      link.remove();
      style.remove();
    };
  }, [fileName]);

  useLayoutEffect(() => {
    if (!fontsReady || !measureRef.current) return;
    const next = new Map<string, number>();
    measureRef.current
      .querySelectorAll<HTMLElement>("[data-block]")
      .forEach((el) => {
        next.set(el.dataset.block!, el.getBoundingClientRect().height);
      });
    setHeights(next);
  }, [fontsReady, flows]);

  const pages = heights ? paginate(flows, heights) : [];
  // Fixed sheets before the flowing pages: the Summary, then the scope page.
  const fixedCount =
    (sections.has("summary") ? 1 : 0) + (sections.has("sources") ? 1 : 0);
  const interiorCount = fixedCount + pages.length;
  const pageLabel = (n: number) => `${n} / ${interiorCount}`;

  // Tell the export dialog (parent window) the document is ready to print, once the images are in.
  useEffect(() => {
    if (!heights) return;
    let cancelled = false;
    const images = [...document.images].map((img) =>
      img.complete ? Promise.resolve() : img.decode().catch(() => {}),
    );
    void Promise.all(images).then(() => {
      if (cancelled) return;
      document.documentElement.dataset.reportReady = "true";
      if (window.parent !== window)
        window.parent.postMessage(
          { type: "radar-report-ready", fileName },
          window.location.origin,
        );
    });
    return () => {
      cancelled = true;
    };
  }, [heights, fileName]);

  /* Summary */
  const top = ranked.slice(0, 5);
  const fixedHeader = {
    headerLeft: client.branding ? (
      <ClientLogo client={client} height={26} />
    ) : (
      <FreedaLogo height={18} color={PDF.ink} />
    ),
    headerRight: `Rapport d’analyse · ${longDate(report.date)}`,
    footer: `${analysisLine} · Préparé avec Freeda`,
  };
  const summary = sections.has("summary") ? (
    <InteriorSheet {...fixedHeader} page={pageLabel(1)}>
      <div className="flex flex-col gap-1">
        <span className="text-[12px] font-medium" style={muted}>
          {client.name} · {project.place}
        </span>
        <h1
          className="text-[30px] font-semibold"
          style={{ ...ink, letterSpacing: "-0.025em", lineHeight: 1.15 }}
        >
          {project.name}
        </h1>
        <span className="text-[14px] font-medium" style={ink}>
          {report.name} · {plural(rules.length, "règle", "règles")} ·{" "}
          {plural(analysedDocuments, "document", "documents")}
        </span>
      </div>

      <div className="mt-7 grid grid-cols-[220px_1fr] gap-4">
        <div
          className="flex flex-col gap-2 rounded-[12px] p-5 text-white"
          style={{ background: HEALTH_CARD_COLORS[health.tone] }}
        >
          <span
            className="text-[12px] font-semibold tracking-[0.06em] uppercase"
            style={{ opacity: 0.8 }}
          >
            {HEALTH_LABELS[health.tone]}
          </span>
          <span
            className="mt-auto text-[44px] leading-none font-semibold tabular-nums"
            style={{ letterSpacing: "-0.03em" }}
          >
            {health.atRisk} sur {health.total}
          </span>
          <span className="text-[13px] font-medium" style={{ opacity: 0.85 }}>
            enjeux à risque
          </span>
        </div>
        <figure
          className="flex flex-col gap-2.5 rounded-[12px] p-5"
          style={{ border: `1px solid ${PDF.border}` }}
        >
          <span className="text-[12px] font-medium" style={muted}>
            Le mot de votre expert
          </span>
          <blockquote
            className="text-[13px] leading-[1.55] font-medium"
            style={ink}
          >
            {expert.wordFirstReview}
          </blockquote>
          <figcaption className="text-[12px] font-semibold" style={ink}>
            {expert.fullName}{" "}
            <span className="font-medium" style={muted}>
              · expert Freeda
            </span>
          </figcaption>
        </figure>
      </div>

      <h2 className="mt-8 text-[16px] font-semibold" style={ink}>
        Enjeux protégés
      </h2>
      <div className="mt-3 flex flex-col text-[12px]">
        <div
          className="grid grid-cols-[1fr_130px_90px] gap-3 pb-2 text-[11px] font-semibold tracking-[0.04em] uppercase"
          style={{ ...muted, borderBottom: `1px solid ${PDF.border}` }}
        >
          <span>Enjeu</span>
          <span>Statut</span>
          <span className="text-right">Risques ouverts</span>
        </div>
        {outcomeRows.map((row) => (
          <div
            key={row.id}
            className="grid grid-cols-[1fr_130px_90px] items-center gap-3 py-2.5"
            style={{ borderBottom: `1px solid ${PDF.borderLight}` }}
          >
            <span className="font-medium" style={ink}>
              {outcomeById[row.id]!.protects}
            </span>
            <HealthLabel tone={row.tone} />
            <span className="text-right font-semibold tabular-nums" style={ink}>
              {row.openIssues}
            </span>
          </div>
        ))}
      </div>

      <h2 className="mt-8 text-[16px] font-semibold" style={ink}>
        À traiter en priorité
      </h2>
      <ol className="mt-3 flex flex-col">
        {top.map((issue, index) => (
          <li
            key={issue.id}
            className="grid grid-cols-[24px_1fr_auto] items-center gap-3 py-2.5 text-[12.5px]"
            style={{ borderBottom: `1px solid ${PDF.borderLight}` }}
          >
            <span className="font-semibold tabular-nums" style={muted}>
              {index + 1}
            </span>
            <span className="font-medium" style={ink}>
              {issue.title}
            </span>
            <CriticalityLabel g={issue.g} />
          </li>
        ))}
      </ol>
    </InteriorSheet>
  ) : null;

  const scopeSheet = sections.has("sources") ? (
    <InteriorSheet
      {...fixedHeader}
      page={pageLabel(sections.has("summary") ? 2 : 1)}
    >
      <div data-scope-page="">
        <ScopeContent />
      </div>
    </InteriorSheet>
  ) : null;

  const firstFlowPage = fixedCount + 1;

  return (
    <div className="pdf-doc">
      <style>{PDF_CSS}</style>
      <CoverSheet
        client={client}
        projectName={project.name}
        place={project.place}
        analysisName={report.name}
        analysisDate={longDate(report.date)}
        expertName={expert.fullName}
      />
      {summary}
      {scopeSheet}
      {pages.map((page, index) => (
        <InteriorSheet
          key={`${page.flow.key}-${index}`}
          headerLeft={page.blocks[0]?.header?.left ?? page.flow.headerLeft}
          headerRight={page.blocks[0]?.header?.right ?? page.flow.headerRight}
          footer={page.flow.footer}
          page={pageLabel(firstFlowPage + index)}
        >
          {page.continued ?? null}
          {page.blocks.map((block, blockIndex) => (
            <div
              key={block.key}
              style={{
                marginTop: blockIndex ? block.gap : 0,
                ...(block.rule && blockIndex ? TOP_RULE : null),
              }}
            >
              {block.node}
            </div>
          ))}
        </InteriorSheet>
      ))}

      {/* Hidden: every block at the content width, measured once the fonts are in. */}
      <div
        ref={measureRef}
        className="pdf-measure"
        aria-hidden="true"
        style={{ width: CONTENT_W }}
      >
        {flows.map((flow) => (
          <Fragment key={flow.key}>
            {flow.blocks.map((block) => (
              <div
                key={block.key}
                data-block={block.key}
                style={block.rule ? TOP_RULE : undefined}
              >
                {block.node}
              </div>
            ))}
          </Fragment>
        ))}
      </div>
    </div>
  );
};

const TOP_RULE = { borderTop: `1px solid ${PDF.border}`, paddingTop: 24 };

const PDF_CSS = `
.pdf-doc { font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif; color: ${PDF.ink}; background: #e9e4dc; padding: 24px 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; font-feature-settings: "cv11", "ss01"; }
.pdf-doc * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.pdf-sheet { position: relative; box-sizing: border-box; width: 210mm; height: 297mm; overflow: hidden; margin: 0 auto 24px; background: #fff; box-shadow: 0 1px 3px rgba(20, 38, 42, 0.12); break-after: page; page-break-after: always; }
.pdf-sheet:last-of-type { break-after: auto; page-break-after: auto; }
.pdf-measure { position: absolute; left: -10000px; top: 0; visibility: hidden; }
@media print {
  html, body { margin: 0 !important; background: #fff !important; }
  .pdf-doc { background: #fff; padding: 0; }
  .pdf-sheet { margin: 0; box-shadow: none; }
  .pdf-measure { display: none; }
  [data-sonner-toaster] { display: none; }
}
`;
