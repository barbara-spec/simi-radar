import type { ReactNode } from "react";
import { Button } from "@repo/ui/components/button";
import { expert, user } from "@/shared/data";
import { PersonAvatar } from "@/shared/components/People";
import { TYPE } from "@/shared/type";

export type EmailTemplateProps = {
  subject: string;
  title: string;
  projectName: string;
  children: ReactNode;
  button: { label: string; onClick: () => void };
  beforeSignature?: ReactNode;
  afterSignature?: ReactNode;
};

/** An email from the expert, shown as received in a mail client (From, To, Subject). */
export const EmailTemplate = ({
  subject,
  title,
  projectName,
  children,
  button,
  beforeSignature,
  afterSignature,
}: EmailTemplateProps) => (
  <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-10">
    <div className="flex flex-col gap-1 rounded-lg border border-border bg-card px-5 py-4 text-sm font-medium text-foreground">
      <span>
        <b className="font-bold text-foreground-strong">De</b> {expert.name} via Freeda
      </span>
      <span>
        <b className="font-bold text-foreground-strong">À</b> {user.first} ·{" "}{user.email}
      </span>
      <span className="text-base">
        <b className="font-bold text-foreground-strong">Objet</b> {subject}
      </span>
    </div>
    <article className="flex flex-col gap-6 rounded-lg border border-border bg-card px-8 py-8 sm:px-12">
      <img src="/freeda-logo.svg" alt="Freeda" className="h-6 w-auto self-start" />
      <h1 className={TYPE.page}>{title}</h1>
      <div className="flex flex-col gap-3 text-base leading-relaxed font-medium text-foreground-strong">{children}</div>
      <Button size="lg" className="self-start" onClick={button.onClick}>
        {button.label}
      </Button>
      {beforeSignature ? <p className="text-base font-medium text-foreground">{beforeSignature}</p> : null}
      <div className="flex items-center gap-3">
        <PersonAvatar initials={expert.initials} expert size="lg" />
        <span className="text-base font-bold text-foreground-strong">{expert.name}, votre expert Freeda</span>
      </div>
      {afterSignature}
      <footer className="border-t border-border pt-4 text-sm font-medium text-foreground">{projectName}</footer>
    </article>
  </div>
);
