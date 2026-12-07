import { useState } from "react";
import { ChevronRight, CircleCheck, Folder } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { cn } from "@repo/ui/lib/utils";
import { Reveal } from "@/shared/components/Reveal";
import { documents } from "@/shared/data";
import { countDocuments, DOCUMENTS_IN_FILE, FILE_FOLDERS, type FileFolder } from "./fileFolders";

/** « Provided »: the documents already in the file, collapsed to their count, expandable to the folder tree. */
export const Provided = () => {
  const [open, setOpen] = useState(false);
  return (
    <section className="overflow-hidden rounded-lg border border-border-subtle bg-card">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full cursor-pointer items-center gap-2 px-4 py-2.5 text-left transition-colors hover:bg-accent"
      >
        <ChevronRight
          aria-hidden="true"
          className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-90")}
        />
        <CircleCheck aria-hidden="true" className="size-4 shrink-0 text-conform" />
        <span className="flex-1 text-sm font-bold text-foreground-strong">{DOCUMENTS_IN_FILE} documents fournis</span>
      </button>
      <Reveal open={open}>
        <ul className="flex flex-col border-t border-border-subtle px-2 py-2">
          {FILE_FOLDERS.map((folder) => (
            <FolderRow key={folder.name} folder={folder} />
          ))}
        </ul>
      </Reveal>
    </section>
  );
};

const FolderRow = ({ folder }: { folder: FileFolder }) => {
  const [open, setOpen] = useState(false);
  return (
    <li className="flex flex-col">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-accent"
      >
        <ChevronRight
          aria-hidden="true"
          className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-90")}
        />
        <Folder aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1 truncate text-sm font-bold text-foreground-strong">{folder.name}</span>
        <span className="shrink-0 text-xs font-medium text-foreground tabular-nums">{countDocuments(folder)}</span>
      </button>
      <Reveal open={open}>
        <ul className="ml-4 flex flex-col border-l border-border-subtle pl-2">
          {folder.items.map((item) =>
            typeof item == "string" ? (
              <DocumentRow key={item} name={item} />
            ) : (
              <FolderRow key={item.name} folder={item} />
            ),
          )}
        </ul>
      </Reveal>
    </li>
  );
};

/** A document in the file; it links to the viewer when Freeda has its pages. */
const DocumentRow = ({ name }: { name: string }) => {
  const document = documents.find((d) => d.name === name && d.keys.length);
  return (
    <li className="flex items-center gap-2 px-2 py-1.5">
      <CircleCheck aria-label="Dans le dossier" className="size-4 shrink-0 text-conform" />
      {document ? (
        <Link
          to="/documents/$slug"
          params={{ slug: document.slug }}
          className="min-w-0 flex-1 truncate text-sm font-medium text-foreground-strong hover:underline"
        >
          {name}
        </Link>
      ) : (
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground-strong">{name}</span>
      )}
    </li>
  );
};
