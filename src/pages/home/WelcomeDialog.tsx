import { CirclePlay } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@repo/ui/components/button";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@repo/ui/components/dialog";
import { expert } from "@/shared/data";
import { TYPE } from "@/shared/ui";

const STEPS = [
  "Vous déposez les documents de votre projet.",
  `${expert.name}, votre expert Freeda, les analyse.`,
  "Vous recevez une analyse : où vous en êtes, et ce qu'il faut corriger en premier.",
  "Vous partagez chaque risque avec les personnes qui peuvent le corriger.",
  "À chaque nouvelle analyse, Freeda examine vos corrections et vous indique où en est le projet.",
];

/** « Welcome to Freeda » pop-up, on the first arrival on Home (`?first`). */
export const WelcomeDialog = ({ open, onClose }: { open: boolean; onClose: () => void }) => (
  <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
    <DialogContent className="sm:max-w-lg">
      <DialogHeader>
        <img src="/freeda-logo.svg" alt="Freeda" className="mb-2 h-6 w-auto self-start" />
        <DialogTitle className={TYPE.section}>Bienvenue chez Freeda</DialogTitle>
      </DialogHeader>
      <DialogBody className="flex flex-col gap-4 text-base font-medium text-foreground-strong">
        <p>
          Radar est l'espace où vous suivez l'analyse de vos projets par Freeda. À chaque analyse, votre expert compare
          vos documents aux règles qui s'appliquent et vous indique ce qu'il faut corriger.
        </p>
        <ol className="flex flex-col gap-2">
          {STEPS.map((step, index) => (
            <li key={step} className="flex gap-3">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-tint text-sm font-bold text-primary">
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={() => toast.info("La visite guidée n'est pas incluse dans le prototype")}
          className="flex cursor-pointer items-center gap-2 self-start text-base font-bold text-primary hover:underline"
        >
          <CirclePlay aria-hidden="true" className="size-5" />
          Voir la visite guidée de Radar en 2 minutes
        </button>
      </DialogBody>
      <DialogFooter>
        <Button onClick={onClose}>Commencer</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);
