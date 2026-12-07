import { createContext, use, useState, type ReactNode } from "react";
import { Copy, Link2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@repo/ui/components/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@repo/ui/components/dialog";
import { Input } from "@repo/ui/components/input";
import { Textarea } from "@repo/ui/components/textarea";
import { issueById, user, useProject } from "@/shared/data";
import { useStore, type StoreState } from "@/shared/store";
import { IconButton, plural } from "@/shared/ui";

/** The shared-link URL for a code (or, on the demo email page, issue ids joined by « , »). */
export const shareLink = (code: string) => `${window.location.origin}/s/${code}`;

/** « Wheelchair users cannot… » → « wheelchair users cannot… », for use inside a sentence. */
const inSentence = (title: string) => title.charAt(0).toLowerCase() + title.slice(1);

/** The message the client copies into their own email (in their voice, editable). */
export function buildShareText(issueIds: string[], projectName: string, link: string, _state: StoreState): string {
  const shared = issueIds.map((id) => issueById[id]).filter(Boolean);
  const intro =
    shared.length === 1
      ? `Je vous transmets un risque relevé par Freeda sur ${projectName} : ${inSentence(shared[0]!.title)}. Il regroupe ${plural(shared[0]!.findings.length, "évaluation")}, avec pour chacune les documents annotés.`
      : `Je vous transmets ${shared.length} risques relevés par Freeda sur ${projectName}, avec pour chaque évaluation les documents annotés :\n${shared
          .map(
            (issue) =>
              `- ${issue.title} (${plural(issue.findings.length, "évaluation")})`,
          )
          .join("\n")}`;
  return `Bonjour,

${intro}

Une fois les modifications faites, vous pouvez marquer le risque comme corrigé. N'hésitez pas à utiliser les commentaires si un risque n'est pas clair :
${link}

Bien cordialement,
${user.first}`;
}

type OpenShare = (issueIds: string[]) => void;

const ShareContext = createContext<OpenShare>(() => {});

/** Opens the Share dialog for these issues. */
export const useShare = () => use(ShareContext);

const copyToClipboard = async (value: string) => {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    /* clipboard unavailable: the prototype goes on */
  }
};

/**
 * Provides `useShare` and renders the Share dialog. Radar sends nothing: the client copies the message and the
 * link into their own mailbox. Opening it the first time generates the link; « Done and mark issue as Shared »
 * sets the issues to Shared.
 */
export const ShareProvider = ({ children }: { children: ReactNode }) => {
  const [issueIds, setIssueIds] = useState<string[] | null>(null);
  const [link, setLink] = useState("");
  const [text, setText] = useState("");
  const project = useProject();
  const { state, share, createShareLink } = useStore();

  const open: OpenShare = (ids) => {
    const url = shareLink(createShareLink(ids));
    setIssueIds(ids);
    setLink(url);
    setText(buildShareText(ids, project.name, url, state));
  };

  const several = (issueIds?.length ?? 0) > 1;

  return (
    <ShareContext value={open}>
      {children}
      <Dialog open={!!issueIds} onOpenChange={(isOpen) => !isOpen && setIssueIds(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{several ? `Partager ${issueIds?.length} risques` : "Partager le risque"}</DialogTitle>
            <DialogDescription>Copiez le message et envoyez-le depuis votre propre messagerie.</DialogDescription>
          </DialogHeader>
          <DialogBody className="flex flex-col gap-4">
            <div className="relative">
              <Textarea
                value={text}
                onChange={(event) => setText(event.target.value)}
                rows={11}
                aria-label="Message"
                className="pr-12 font-medium"
              />
              <span className="absolute top-2 right-2">
                <IconButton
                  label="Copier le message"
                  icon={<Copy />}
                  onClick={async () => {
                    await copyToClipboard(text);
                    toast.success("Message copié");
                  }}
                />
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Input
                readOnly
                value={link}
                onFocus={(event) => event.currentTarget.select()}
                aria-label="Lien"
                className="min-w-0 flex-1"
              />
              <Button
                variant="outline"
                onClick={async () => {
                  await copyToClipboard(link);
                  toast.success("Lien copié");
                }}
              >
                <Link2 aria-hidden="true" />
                Copier le lien
              </Button>
            </div>
          </DialogBody>
          <DialogFooter>
            <Button
              onClick={() => {
                if (issueIds) share(issueIds);
                setIssueIds(null);
                toast.success(several ? "Risques marqués comme partagés" : "Risque marqué comme partagé");
              }}
            >
              {several ? "Terminé, marquer les risques comme partagés" : "Terminé, marquer le risque comme partagé"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ShareContext>
  );
};
