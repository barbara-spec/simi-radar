import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { Archive, Building2, Check, ChevronDown, Inbox, LifeBuoy, RotateCcw, UserRound } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@repo/ui/lib/utils";
import { Button } from "@repo/ui/components/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@repo/ui/components/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@repo/ui/components/dropdown-menu";
import { CLIENT_NAME, PROJECT_STATE_LABELS, useProject, useVisibleProjects, user } from "@/shared/data";
import { useStore, type ProjectState } from "@/shared/store";
import { useInboxTodoCount } from "@/shared/inbox";
import { PersonAvatar } from "@/shared/components/People";

/** Company → project breadcrumb (project switcher), Inbox and account menu. */
export const TopBar = () => {
  const { pathname } = useLocation();
  const inProject = pathname.startsWith("/project") || pathname.startsWith("/issues") || pathname.startsWith("/documents");
  const todoCount = useInboxTodoCount();
  return (
    <nav
      className="sticky top-0 z-30 flex h-(--topbar-h) items-center gap-4 border-b border-border bg-secondary px-4 sm:px-12"
      style={{ viewTransitionName: "navbar" }}
    >
      <div className="min-w-0 flex-auto">
        <Breadcrumb aria-label="Fil d'Ariane">
          <BreadcrumbList className="flex-nowrap text-base">
            <BreadcrumbItem className="min-w-0 shrink-0">
              <BreadcrumbLink asChild className="inline-flex h-7 items-center font-bold text-foreground-strong">
                <Link to="/home">{CLIENT_NAME}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {inProject ? (
              <>
                <BreadcrumbSeparator>/</BreadcrumbSeparator>
                <BreadcrumbItem className="min-w-0">
                  <ProjectSwitcher />
                </BreadcrumbItem>
              </>
            ) : null}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-2">
        {pathname !== "/home" ? (
          <Button
            asChild
            variant="ghost"
            size="sm"
            className={cn("gap-1.5 text-sm font-medium", pathname === "/inbox" && "bg-inset text-foreground-strong")}
          >
            <Link to="/inbox" aria-current={pathname === "/inbox" ? "page" : undefined}>
              <Inbox aria-hidden="true" />
              Boîte de réception
              {todoCount ? (
                <span className="rounded-xs bg-primary px-1.5 py-px text-2xs font-medium text-primary-foreground tabular-nums">
                  {todoCount}
                </span>
              ) : null}
            </Link>
          </Button>
        ) : null}
        <AccountMenu />
      </div>
    </nav>
  );
};

/** Last breadcrumb level: the current project, opening the list of projects. */
export const ProjectSwitcher = () => {
  const project = useProject();
  const projects = useVisibleProjects();
  const { openProject } = useStore();
  const navigate = useNavigate();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="max-w-80 min-w-0 shrink gap-2 px-1 text-base font-normal text-foreground-strong"
        >
          <Building2 aria-hidden="true" className="hidden sm:block" />
          <span className="truncate">{project.name}</span>
          <ChevronDown aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-auto min-w-72">
        <DropdownMenuLabel>Projets</DropdownMenuLabel>
        {projects.map((p) => (
          <DropdownMenuItem
            key={p.id}
            onSelect={() => {
              openProject(p.id, p.state as ProjectState);
              navigate({ to: "/project" });
            }}
          >
            <Building2 aria-hidden="true" />
            <span className="flex flex-col">
              <span className="truncate">{p.name}</span>
              <span className="text-xs font-medium text-foreground">
                {PROJECT_STATE_LABELS[p.state as ProjectState]}
              </span>
            </span>
            {p.id === project.id ? <Check aria-hidden="true" className="ml-auto" /> : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

/** Email, Archives, Your profile, Help, Reset the prototype. */
export const AccountMenu = () => {
  const { reset } = useStore();
  const navigate = useNavigate();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" aria-label="Menu du compte" className="gap-1 px-1">
          <PersonAvatar initials={user.initials} />
          <ChevronDown aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto min-w-56">
        <DropdownMenuLabel className="truncate text-xs font-medium tracking-normal normal-case">
          {user.email}
        </DropdownMenuLabel>
        <DropdownMenuItem asChild>
          <Link to="/archives">
            <Archive />
            Archives
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => toast.info("Non disponible dans le prototype")}>
          <UserRound />
          Votre profil
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => toast.info("Non disponible dans le prototype")}>
          <LifeBuoy />
          Aide
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => {
            reset();
            navigate({ to: "/" });
            toast.success("Prototype réinitialisé");
          }}
        >
          <RotateCcw />
          Réinitialiser le prototype
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
