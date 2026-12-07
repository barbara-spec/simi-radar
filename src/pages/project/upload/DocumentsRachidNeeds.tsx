import { CircleCheck, Upload } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { expert, scenario, type Pair } from "@/shared/data";
import { uploadsOf, useStore } from "@/shared/store";
import { PersonAvatar, SubTitle, TYPE } from "@/shared/ui";
import { fileFor } from "./uploadState";

/** « Documents Rachid needs »: each missing document with its reason and its own « Upload » action. */
export const DocumentsRachidNeeds = () => {
  const { newRequests, missingAtPreviousCheck } = scenario.documentsRachidNeeds;
  const count = newRequests.length + missingAtPreviousCheck.length;
  return (
    <section data-hash="documents-needed" className="flex flex-col overflow-hidden rounded-lg border border-border-subtle bg-card">
      <header className="flex items-center gap-3 border-b border-border-subtle px-4 py-3">
        <PersonAvatar initials={expert.initials} expert />
        <SubTitle className="flex-1">Documents dont Rachid a besoin</SubTitle>
        <span className="text-xs font-medium text-foreground tabular-nums">{count}</span>
      </header>
      <NeededGroup title="Nouvelles demandes" items={newRequests} />
      <NeededGroup title="Manquants à l'analyse précédente" items={missingAtPreviousCheck} />
    </section>
  );
};

const NeededGroup = ({ title, items }: { title: string; items: Pair[] }) => (
  <div className="flex flex-col px-4 py-3">
    <span className={TYPE.caption}>{title}</span>
    <ul className="mt-1">
      {items.map(([name, reason]) => (
        <NeededRow key={name} name={name} reason={reason} />
      ))}
    </ul>
  </div>
);

/** One requested document: Upload adds it to « Ready to send », which can be undone. */
const NeededRow = ({ name, reason }: { name: string; reason: string }) => {
  const { state, addUploads, removeUpload } = useStore();
  const file = fileFor(name);
  const ready = uploadsOf(state).includes(file);

  const undo = (label: string, onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="cursor-pointer text-xs font-medium text-foreground underline underline-offset-2 hover:text-foreground-strong"
    >
      Annuler
    </button>
  );

  return (
    <li className="flex flex-wrap items-start gap-x-4 gap-y-2 border-b border-border-subtle py-3 last:border-b-0">
      <span className="flex min-w-48 flex-1 flex-col gap-0.5">
        <span className="text-sm font-medium text-foreground-strong">{name}</span>
        <span className="text-xs font-medium text-foreground">{reason}</span>
      </span>
      {ready ? (
        <span className="flex shrink-0 items-center gap-3">
          <span className="flex items-center gap-1.5 text-sm font-bold text-foreground-strong">
            <CircleCheck aria-hidden="true" className="size-4 text-conform" />
            Prêt à envoyer
          </span>
          {undo(`Annuler : retirer ${name} des documents prêts à envoyer`, () => removeUpload(file))}
        </span>
      ) : (
        <Button variant="outline" size="sm" className="shrink-0" onClick={() => addUploads([file])}>
          <Upload aria-hidden="true" />
          Déposer
        </Button>
      )}
    </li>
  );
};
