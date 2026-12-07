import { useEffect } from "react";
import { Outlet, useLocation } from "@tanstack/react-router";
import { Toaster } from "@repo/ui/components/sonner";
import { TooltipProvider } from "@repo/ui/components/tooltip";
import { ShareProvider } from "@/shared/share/ShareProvider";
import { TopBar } from "@/shared/ui";
import { useHashTarget } from "@/shared/useHashTarget";
import { activateProject, useProject } from "@/shared/data";
import { useStore } from "@/shared/store";

/** Screens outside the app (launcher, sign-in, emails, intro, share text, shared link) have no top bar. */
export const isOutsideApp = (pathname: string): boolean =>
  pathname === "/" ||
  pathname === "/signin" ||
  pathname === "/intro" ||
  pathname === "/shared-text" ||
  pathname.startsWith("/email/") ||
  pathname === "/export/report" ||
  pathname.startsWith("/s/");

/** Root layout: top bar (inside the app), page, « Back to the launcher » and toasts. */
export const RootLayout = () => {
  const { pathname } = useLocation();
  const outside = isOutsideApp(pathname);
  useHashTarget();
  // Every page below reads the data of the project it belongs to (an issue or document URL names it).
  const project = useProject();
  activateProject(project.id);
  // An issue or document of another project, opened from a link: that project becomes the selected one.
  const { state, openProject } = useStore();
  useEffect(() => {
    // The PDF report of another project (Archives) reads its data without changing the selected project.
    if (pathname === "/export/report") return;
    if (project.id !== state.projectId && project.state === "published")
      openProject(project.id, project.state);
  }, [project.id, project.state, state.projectId, openProject, pathname]);

  return (
    <TooltipProvider>
      <ShareProvider>
        <div className="flex min-h-screen flex-col bg-background">
          {outside ? null : <TopBar />}
          <Outlet />
        </div>
        <Toaster position="bottom-right" />
      </ShareProvider>
    </TooltipProvider>
  );
};
