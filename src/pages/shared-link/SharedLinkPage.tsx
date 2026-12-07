import { useParams } from "@tanstack/react-router";
import { cn } from "@repo/ui/lib/utils";
import { CLIENT_NAME, issueById, reportById, user } from "@/shared/data";
import { projectInState } from "@/shared/demo";
import { useStore } from "@/shared/store";
import { PageTitle, TYPE, formatDay, plural } from "@/shared/ui";
import { FREEDA_URL, FreedaSiteLink } from "./FreedaSiteLink";
import { SharedPoint } from "./SharedPoint";
import { VisitorGate } from "./VisitorGate";

/** `/s/<ids>`: the points a client shared with a contributor (no account). */
export const SharedLinkPage = () => {
  const { ids } = useParams({ from: "/s/$ids" });
  const { state } = useStore();
  const identified = !!state.linkVisitor;
  const project = projectInState("published");
  const sender = user.first ? `${user.first} (${CLIENT_NAME})` : CLIENT_NAME;
  const secondName = reportById.second.name;
  // A share code (« 7Kq2 ») stands for the issue ids it was generated for; the demo email links the ids directly.
  const key = Object.entries(state.shareLinks).find(([, code]) => code === ids)?.[0] ?? ids;
  const points = key
    .split(",")
    .map((id) => issueById[id])
    .filter(Boolean)
    .sort((a, b) => b.g - a.g);

  return (
    <div className="min-h-screen bg-background">
      {identified ? null : <VisitorGate sharedCount={points.length} />}
      <div
        inert={!identified}
        aria-hidden={!identified || undefined}
        className={cn("transition-[filter] duration-300", !identified && "pointer-events-none blur-md select-none")}
      >
        <header className="flex items-center justify-between gap-4 border-b border-border px-4 py-4 sm:px-12">
          <a href={FREEDA_URL} target="_blank" rel="noopener noreferrer">
            <img src="/freeda-logo.svg" alt="Site de Freeda" className="h-6 w-auto" />
          </a>
          <FreedaSiteLink className="text-sm">Qu'est-ce que Freeda ?</FreedaSiteLink>
        </header>
        <main className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-4 py-10 sm:px-12">
          <div className="flex flex-col gap-3">
            <span className="text-base font-medium text-foreground">
              {project.name} · {project.place}
            </span>
            <PageTitle>
              {sender} a partagé {plural(points.length, "risque")} avec vous
            </PageTitle>
            <p className={TYPE.lead}>
              {points.length === 1 ? "Ce risque doit être traité" : "Ces risques doivent être traités"} avant{" "}
              {`l'${secondName.charAt(0).toLowerCase()}${secondName.slice(1)}`} du {formatDay(reportById.second.date)}. Une fois
              un risque corrigé, marquez-le comme corrigé : {user.first || CLIENT_NAME} le vérifiera.
            </p>
          </div>
          {points.map((issue) => (
            <SharedPoint key={issue.id} issue={issue} />
          ))}
        </main>
      </div>
    </div>
  );
};
