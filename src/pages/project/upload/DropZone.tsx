import { useRef, useState, type DragEvent } from "react";
import { Upload } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import { uploadsOf, useStore } from "@/shared/store";
import { nextDemoUpload } from "./uploadState";

/**
 * Drop zone, the main action of the upload page: `large` on the upload page (alone at the first upload,
 * in the wide sticky column when Rachid is waiting for specific documents); `compact` is kept for smaller places.
 */
export const DropZone = ({ size }: { size: "large" | "compact" }) => {
  const { state, addUploads } = useStore();
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const count = uploadsOf(state).length;

  const onDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setDragging(false);
    addUploads([...event.dataTransfer.files].map((file) => file.name));
  };

  // Mock: each click adds the next demo file; once they're all in, the real file picker opens.
  const onBrowse = () => {
    const next = nextDemoUpload(uploadsOf(state));
    if (next) addUploads([next]);
    else fileInput.current?.click();
  };

  return (
    <>
      <button
        type="button"
        onClick={onBrowse}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "flex w-full cursor-pointer rounded-lg border-2 border-dashed border-border bg-card transition-colors hover:border-border-strong hover:bg-accent",
          size === "large"
            ? "flex-col items-center gap-2 px-6 py-16 text-center"
            : "items-center gap-3 px-4 py-4 text-left",
          dragging && "border-primary bg-primary-tint",
        )}
      >
        <Upload aria-hidden="true" className={cn("shrink-0 text-muted-foreground", size === "large" ? "size-6" : "size-5")} />
        <span className="flex flex-col gap-0.5">
          <span className="font-medium text-foreground-strong">
            {count ? "Ajouter d'autres documents" : "Déposez vos documents ici"}
          </span>
          <span className="text-xs font-medium text-foreground">ou parcourez vos fichiers · PDF et dossiers acceptés</span>
        </span>
      </button>
      <input
        ref={fileInput}
        type="file"
        multiple
        hidden
        onChange={(event) => addUploads([...(event.target.files ?? [])].map((file) => file.name))}
      />
    </>
  );
};
