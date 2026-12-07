import { useState } from "react";
import { Button } from "@repo/ui/components/button";
import { Dialog, DialogContent, DialogTitle } from "@repo/ui/components/dialog";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import { CLIENT_NAME, user } from "@/shared/data";
import { useStore } from "@/shared/store";
import { plural, TYPE } from "@/shared/ui";
import { FreedaSiteLink } from "./FreedaSiteLink";

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Asks the visitor of a shared link for their work email and role before showing the points. */
export const VisitorGate = ({ sharedCount }: { sharedCount: number }) => {
  const { setLinkVisitor } = useStore();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const valid = EMAIL_PATTERN.test(email.trim()) && !!role.trim();

  return (
    <Dialog open>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        onEscapeKeyDown={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
        className="gap-5 p-6 sm:max-w-md"
      >
        <img src="/freeda-logo.svg" alt="Freeda" className="h-6 w-auto self-start" />
        <div className="flex flex-col gap-1.5">
          <DialogTitle className={TYPE.section}>
            {user.first ? `${user.first} (${CLIENT_NAME})` : CLIENT_NAME} a partagé {plural(sharedCount, "risque")} avec vous
          </DialogTitle>
        </div>
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (valid) setLinkVisitor({ email: email.trim(), role: role.trim() });
          }}
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="visitor-email" className="text-sm font-bold">
              E-mail professionnel
            </Label>
            <Input
              id="visitor-email"
              type="email"
              autoComplete="email"
              placeholder="nom@entreprise.fr"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="visitor-role" className="text-sm font-bold">
              Votre rôle sur le projet
            </Label>
            <Input
              id="visitor-role"
              placeholder="Architecte, bureau d'études sécurité incendie…"
              value={role}
              onChange={(event) => setRole(event.target.value)}
              required
            />
          </div>
          <Button type="submit" size="lg" disabled={!valid}>
            Voir les risques partagés
          </Button>
        </form>
        <p className="text-sm font-medium text-foreground">
          Vous découvrez Freeda ? <FreedaSiteLink>Découvrir ce que nous faisons</FreedaSiteLink>
        </p>
      </DialogContent>
    </Dialog>
  );
};
