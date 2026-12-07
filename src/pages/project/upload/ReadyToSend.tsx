import { FileText, X } from "lucide-react";
import { uploadsOf, useStore } from "@/shared/store";
import { IconButton, SubTitle } from "@/shared/ui";

/** Files added but not sent yet; each can be removed. Hidden while empty. */
export const ReadyToSend = () => {
  const { state, removeUpload } = useStore();
  const uploads = uploadsOf(state);
  const count = uploads.length;
  if (!count) return null;
  return (
    <section className="overflow-hidden rounded-lg border border-border-subtle bg-card">
      <header className="flex items-center justify-between border-b border-border-subtle px-4 py-2.5">
        <SubTitle>Prêts à envoyer</SubTitle>
        <span className="text-xs font-medium text-foreground tabular-nums">{count}</span>
      </header>
      <ul>
        {uploads.map((file) => (
          <li
            key={file}
            className="flex items-center gap-3 border-b border-border-subtle px-4 py-2 text-sm font-medium last:border-b-0"
          >
            <FileText aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 truncate">{file}</span>
            <IconButton label={`Retirer ${file}`} icon={<X />} onClick={() => removeUpload(file)} />
          </li>
        ))}
      </ul>
    </section>
  );
};
