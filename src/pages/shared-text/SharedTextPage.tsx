import { Link } from "@tanstack/react-router";
import { MailOpen } from "lucide-react";
import { CLIENT_NAME, user } from "@/shared/data";
import { SHARED_DEMO_IDS, projectInState } from "@/shared/demo";
import { buildShareText, shareLink } from "@/shared/share/ShareProvider";
import { useStore } from "@/shared/store";

/** `/shared-text`: the share text as received by a contributor; its link opens the shared-link page. */
export const SharedTextPage = () => {
  const project = projectInState("published");
  const { state } = useStore();
  const link = shareLink(SHARED_DEMO_IDS.join(","));
  const text = buildShareText(SHARED_DEMO_IDS, project.name, link, state);
  const [beforeLink, afterLink] = text.split(link);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-10">
      <div className="flex flex-col gap-1 rounded-lg border border-border bg-card px-5 py-4 text-sm font-medium text-foreground">
        <span>
          <b className="font-bold text-foreground-strong">De</b> {user.first ? `${user.first} (${CLIENT_NAME})` : CLIENT_NAME}
        </span>
        <span>
          <b className="font-bold text-foreground-strong">À</b> vous
        </span>
        <span className="flex items-center gap-2 text-base">
          <MailOpen aria-hidden="true" className="size-4 text-muted-foreground" />
          <b className="font-bold text-foreground-strong">Objet</b>
          {" Risques à corriger sur "}
          {project.name}
        </span>
      </div>
      <article className="rounded-lg border border-border bg-card px-8 py-8 text-base leading-relaxed font-medium whitespace-pre-wrap text-foreground-strong">
        {beforeLink}
        <Link
          to="/s/$ids"
          params={{ ids: SHARED_DEMO_IDS.join(",") }}
          className="font-bold break-all text-primary underline"
        >
          {link}
        </Link>
        {afterLink}
      </article>
    </div>
  );
};
