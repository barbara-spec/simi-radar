import {
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from "@tanstack/react-router";
import { ArchivesPage } from "@/pages/archives/ArchivesPage";
import { DocumentViewerPage } from "@/pages/documents/DocumentViewerPage";
import { EmailPage } from "@/pages/email/EmailPage";
import { HomePage } from "@/pages/home/HomePage";
import { InboxPage } from "@/pages/inbox/InboxPage";
import { ReportIntroPage } from "@/pages/intro/ReportIntroPage";
import { IssuePage } from "@/pages/issue/IssuePage";
import { LauncherPage } from "@/pages/launcher/LauncherPage";
import { DocumentsPage } from "@/pages/project/documents/DocumentsPage";
import { IssuesPage } from "@/pages/project/issues/IssuesPage";
import { RulesVerifiedPage } from "@/pages/project/rules/RulesVerifiedPage";
import { OverviewPage } from "@/pages/project/overview/OverviewPage";
import { ProjectLayout } from "@/pages/project/ProjectLayout";
import { RootLayout } from "@/pages/root/RootLayout";
import { SharedLinkPage } from "@/pages/shared-link/SharedLinkPage";
import { ReportPdfPage } from "@/pages/export/ReportPdfPage";
import type { ReportExportSearch } from "@/pages/export/reportOptions";
import { SharedTextPage } from "@/pages/shared-text/SharedTextPage";
import { SignInPage } from "@/pages/signin/SignInPage";

type RawSearch = Record<string, unknown>;

// Search params are optional when navigating; validateSearch normalises them.
export type HomeSearch = { first?: true; view?: "list" | "timeline" };
export type SignInSearch = { next?: "first" | "home" };
export type IntroSearch = { report?: "first" };
export type IssuesSearch = { outcome?: string; rule?: string };
export type DocumentViewerSearch = { issue?: string; page?: string };
export type RulesSearch = { rule?: string };

const rootRoute = createRootRoute({ component: RootLayout });

const launcherRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  // Client test: no launcher, the app opens on the projects.
  beforeLoad: () => {
    throw redirect({ to: "/home" });
  },
  component: LauncherPage,
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/home",
  validateSearch: (search: RawSearch): HomeSearch => ({
    first:
      search.first === true || search.first === "true"
        ? (true as const)
        : undefined,
    view:
      search.view === "timeline" || search.view === "list"
        ? search.view
        : undefined,
  }),
  component: HomePage,
});

const signInRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/signin",
  validateSearch: (search: RawSearch): SignInSearch => ({
    next: search.next === "first" ? ("first" as const) : ("home" as const),
  }),
  component: SignInPage,
});

const emailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/email/$kind",
  component: EmailPage,
});

const introRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/intro",
  validateSearch: (search: RawSearch): IntroSearch => ({
    report: search.report === "first" ? ("first" as const) : undefined,
  }),
  component: ReportIntroPage,
});

const sharedTextRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/shared-text",
  component: SharedTextPage,
});

const sharedLinkRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/s/$ids",
  component: SharedLinkPage,
});

const reportExportRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/export/report",
  validateSearch: (search: RawSearch): ReportExportSearch => ({
    analysis: typeof search.analysis === "string" ? search.analysis : undefined,
    options: typeof search.options === "string" ? search.options : undefined,
    scope:
      search.scope === "all"
        ? "all"
        : search.scope === "open"
          ? "open"
          : undefined,
    client: typeof search.client === "string" ? search.client : undefined,
    group:
      search.group === "theme" ||
      search.group === "status" ||
      search.group === "collaborator"
        ? search.group
        : undefined,
    issues: typeof search.issues === "string" ? search.issues : undefined,
    project: typeof search.project === "string" ? search.project : undefined,
  }),
  component: ReportPdfPage,
});

const inboxRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/inbox",
  component: InboxPage,
});

const projectRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/project",
  component: ProjectLayout,
});

const overviewRoute = createRoute({
  getParentRoute: () => projectRoute,
  path: "/",
  component: OverviewPage,
});

const issuesRoute = createRoute({
  getParentRoute: () => projectRoute,
  path: "/issues",
  validateSearch: (search: RawSearch): IssuesSearch => ({
    outcome: typeof search.outcome === "string" ? search.outcome : undefined,
    rule: typeof search.rule === "string" ? search.rule : undefined,
  }),
  component: IssuesPage,
});

const rulesRoute = createRoute({
  getParentRoute: () => projectRoute,
  path: "/rules",
  validateSearch: (search: RawSearch): RulesSearch => ({
    rule: typeof search.rule === "string" ? search.rule : undefined,
  }),
  component: RulesVerifiedPage,
});

const documentsRoute = createRoute({
  getParentRoute: () => projectRoute,
  path: "/documents",
  component: DocumentsPage,
});

/** The former « Activité du projet » tab: its history is now the last section of Overview. */
const updatesRoute = createRoute({
  getParentRoute: () => projectRoute,
  path: "/updates",
  beforeLoad: () => {
    throw redirect({ to: "/project", replace: true });
  },
});

const archivesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/archives",
  component: ArchivesPage,
});

const issueRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/issues/$issueId",
  component: IssuePage,
});

const documentViewerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/documents/$slug",
  validateSearch: (search: RawSearch): DocumentViewerSearch => ({
    issue: typeof search.issue === "string" ? search.issue : undefined,
    page: typeof search.page === "string" ? search.page : undefined,
  }),
  component: DocumentViewerPage,
});

const routeTree = rootRoute.addChildren([
  launcherRoute,
  homeRoute,
  signInRoute,
  emailRoute,
  introRoute,
  sharedTextRoute,
  sharedLinkRoute,
  reportExportRoute,
  inboxRoute,
  projectRoute.addChildren([
    overviewRoute,
    issuesRoute,
    rulesRoute,
    documentsRoute,
    updatesRoute,
  ]),
  archivesRoute,
  issueRoute,
  documentViewerRoute,
]);

export const router = createRouter({
  routeTree,
  scrollRestoration: true,
  defaultViewTransition: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
