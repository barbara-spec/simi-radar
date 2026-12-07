import { toast } from "sonner";
import { Button } from "@repo/ui/components/button";
import { expert, user } from "@/shared/data";
import { isSent, uploadsOf, useStore } from "@/shared/store";
import { PersonAvatar, plural, SectionTitle } from "@/shared/ui";
import { DocumentsRachidNeeds } from "./DocumentsRachidNeeds";
import { DropZone } from "./DropZone";
import { Provided } from "./Provided";
import { ReadyToSend } from "./ReadyToSend";
import { uploadTarget, useDossierProgress } from "./uploadState";
import { isDated } from "@/pages/project/reviewTrack";
import { WhatFreedaWillAnalyse } from "./WhatFreedaWillAnalyse";

/**
 * Overview of an analysis waiting for documents: the first one (`first`, nothing missing yet)
 * or a later one (Rachid lists the documents he still needs). The upload always comes first,
 * « What Freeda will analyse » last.
 */
export const UploadPage = ({ first = false }: { first?: boolean }) => {
  const { state } = useStore();
  const target = uploadTarget(first);
  const count = uploadsOf(state).length;

  if (isSent(state))
    return (
      <section className="mx-auto flex max-w-2xl items-center gap-4 rounded-lg border border-border-subtle bg-card p-6">
        <PersonAvatar initials={expert.initials} expert size="lg" />
        <span className="flex flex-col gap-1">
          <span className="font-medium text-foreground-strong">Merci{user.first ? `, ${user.first}` : ""}.</span>
          <span className="text-sm font-medium text-foreground">
            J'ai bien reçu vos {plural(count, "document")}. Je les parcours et vous dis s'il manque quelque chose avant
            l'{target.name}{isDated(target.date) ? ` du ${target.date}` : ""}.
          </span>
        </span>
      </section>
    );

  return (
    <div className="cascade flex flex-col gap-10">
      <UploadHeader first={first} />
      {first ? (
        // First upload: one column, a large drop zone, then the files ready to send.
        <section aria-label="Dépôt" className="flex flex-col gap-4">
          <DropZone size="large" />
          <ReadyToSend />
        </section>
      ) : (
        // Documents missing: the list Rachid needs | a wider sticky column to add files (the main action).
        <section aria-label="Dépôt" className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start gap-6">
          <DocumentsRachidNeeds />
          <div className="sticky top-(--project-sticky-top) flex flex-col gap-4">
            <DropZone size="large" />
            <ReadyToSend />
            <Provided />
          </div>
        </section>
      )}
      <WhatFreedaWillAnalyse />
    </div>
  );
};

/** Title, due date, dossier progress, and « Send to Freeda » on the right. */
const UploadHeader = ({ first }: { first: boolean }) => {
  const { state, send } = useStore();
  const target = uploadTarget(first);
  const count = uploadsOf(state).length;
  const progress = useDossierProgress(first);

  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-col gap-1">
          <SectionTitle>Déposer vos documents</SectionTitle>
          <span className="text-sm font-medium text-foreground">
            {isDated(target.date)
              ? `Pour l'${target.name} du ${target.date} · à envoyer avant le ${target.due}`
              : `Pour l'${target.name} · ${target.date}`}
          </span>
        </div>
        {first ? (
          <span className="text-sm font-medium text-foreground-strong">
            {count ? `${plural(count, "document prêt", "documents prêts")} à envoyer` : "Aucun document déposé pour l'instant"}
          </span>
        ) : (
          <DossierProgress {...progress} />
        )}
      </div>
      <Button
        size="lg"
        disabled={!count}
        onClick={() => {
          send();
          toast.success("Envoyé à Freeda");
        }}
      >
        Envoyer à Freeda{count ? ` · ${plural(count, "document")}` : ""}
      </Button>
    </header>
  );
};

/** « 84 sur 89 documents · 5 encore attendus », with a bar: provided, then the ones covered (ready to send). */
const DossierProgress = ({ provided, stillNeeded, total }: { provided: number; stillNeeded: number; total: number }) => {
  const covered = total - stillNeeded;
  return (
    <div className="flex items-center gap-3">
      <div
        role="progressbar"
        aria-label="Avancement du dossier"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={covered}
        className="relative h-1.5 w-40 overflow-hidden rounded-full bg-inset"
      >
        <span className="absolute inset-y-0 left-0 bg-primary/35" style={{ width: `${(covered / total) * 100}%` }} />
        <span className="absolute inset-y-0 left-0 bg-primary" style={{ width: `${(provided / total) * 100}%` }} />
      </div>
      <span className="text-sm font-medium text-foreground-strong tabular-nums">
        {provided} sur {total} documents
        {stillNeeded ? ` · ${stillNeeded} encore ${stillNeeded === 1 ? "attendu" : "attendus"}` : " · rien ne manque"}
      </span>
    </div>
  );
};
