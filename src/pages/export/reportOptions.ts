/** What the PDF report holds, chosen in the export dialog and passed to the print route in its URL. */
export type ReportSection =
  "summary" | "sources" | "issues" | "rules" | "recap" | "comments";

/** Every section, in the report's order. */
export const ALL_SECTIONS: ReportSection[] = [
  "summary",
  "sources",
  "issues",
  "rules",
  "recap",
  "comments",
];

/** « Issues only » or « Rules and issues » (adds the scope page and the rules verified). */
export type ReportContent = "issues" | "rules";

export const REPORT_CONTENTS: { key: ReportContent; label: string }[] = [
  { key: "issues", label: "Risques uniquement" },
  { key: "rules", label: "Règles et risques" },
];

export type IssueScope = "open" | "all";

/** How the issue pages are grouped. */
export type IssueGrouping = "theme" | "status" | "collaborator";

export const ISSUE_GROUPINGS: { key: IssueGrouping; label: string }[] = [
  { key: "theme", label: "Thème" },
  { key: "status", label: "Statut" },
  { key: "collaborator", label: "Intervenant" },
];

/** Search of `/export/report`. */
export type ReportExportSearch = {
  /** Report id (`first`); the selected report when absent. */
  analysis?: string;
  /** Comma-separated sections; every section when absent. */
  options?: string;
  /** Open issues (the dialog's choice); `all` is kept for previews. */
  scope?: IssueScope;
  /** Grouping of the issue pages; theme when absent. */
  group?: IssueGrouping;
  /** Comma-separated risk ids: only these risks (the selection bar of Risques relevés); every risk when absent. */
  issues?: string;
  /** Project to export (Archives); the selected project when absent. Never changes the selected project. */
  project?: string;
  /** Client key in `data/clients.json`, to preview another client's cover; the project's client when absent. */
  client?: string;
};

export const parseSections = (
  options: string | undefined,
): Set<ReportSection> =>
  new Set(
    options === undefined
      ? ALL_SECTIONS
      : (options
          .split(",")
          .filter((key) =>
            ALL_SECTIONS.includes(key as ReportSection),
          ) as ReportSection[]),
  );

const slug = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/** « galerie-les-portes-du-sud_first-analysis_Freeda » (the browser adds « .pdf »). */
export const reportFileName = (projectName: string, analysisName: string) =>
  `${slug(projectName)}_${slug(analysisName)}_Freeda`;

export const reportExportUrl = (
  search: Required<Pick<ReportExportSearch, "analysis" | "scope" | "group">> &
    Pick<ReportExportSearch, "issues" | "project"> & {
      sections: ReportSection[];
    },
) => {
  const params = new URLSearchParams({
    analysis: search.analysis,
    scope: search.scope,
    group: search.group,
    options: search.sections.join(","),
  });
  if (search.issues) params.set("issues", search.issues);
  if (search.project) params.set("project", search.project);
  return `/export/report?${params}`;
};
