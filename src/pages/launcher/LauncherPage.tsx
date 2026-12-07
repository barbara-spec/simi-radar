import { useEffect, type ReactNode } from "react";
import { Link, type LinkProps } from "@tanstack/react-router";
import { LogIn, Mail, Share2, UserPlus } from "lucide-react";
import { useStore } from "@/shared/store";
import { PageTitle, TYPE } from "@/shared/ui";

/** `/`: « How do you arrive in Radar? ». Each choice plays its flow from the start. */
export const LauncherPage = () => {
  const { setFirstSession } = useStore();

  // Back on the launcher: the full demo comes back.
  useEffect(() => setFirstSession(false), []);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col justify-center gap-8 px-4 py-12">
      <img
        src="/freeda-logo.svg"
        alt="Freeda"
        className="h-7 w-auto self-start"
      />
      <div className="flex flex-col gap-2">
        <PageTitle>Comment arrivez-vous dans Radar ?</PageTitle>
        <p className={TYPE.lead}>
          Chaque choix rejoue son parcours depuis le début. Vous pouvez revenir ici
          depuis n'importe quel écran.
        </p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2">
        <FlowCard
          icon={<UserPlus />}
          title="Première connexion"
          text="L'e-mail de bienvenue, la connexion, puis votre première arrivée."
        >
          <FlowLink to="/email/$kind" params={{ kind: "welcome" }}>
            Ouvrir l'e-mail de bienvenue
          </FlowLink>
        </FlowCard>
        <FlowCard
          icon={<Mail />}
          title="Depuis un e-mail"
          text="Rachid vous écrit au sujet de votre projet."
        >
          <FlowLink to="/email/$kind" params={{ kind: "documents" }}>
            Demande de documents
          </FlowLink>
          <FlowLink to="/email/$kind" params={{ kind: "report" }}>
            Nouvelle analyse publiée
          </FlowLink>
        </FlowCard>
        <FlowCard
          icon={<LogIn />}
          title="Visite habituelle"
          text="Vous vous connectez et arrivez sur vos projets."
        >
          <FlowLink to="/signin" search={{ next: "home" }}>
            Se connecter
          </FlowLink>
        </FlowCard>
        <FlowCard
          icon={<Share2 />}
          title="Lien partagé"
          text="Un client partage des risques avec vous, intervenant du projet."
        >
          <FlowLink to="/shared-text">Ouvrir le message reçu</FlowLink>
        </FlowCard>
      </ul>
    </main>
  );
};

const FlowCard = ({
  icon,
  title,
  text,
  children,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  children: ReactNode;
}) => (
  <li className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5">
    <span className="flex items-center gap-2 text-base font-bold text-foreground-strong [&_svg]:size-4 [&_svg]:text-muted-foreground">
      {icon}
      {title}
    </span>
    <p className="text-base font-medium text-foreground">{text}</p>
    <div className="mt-auto flex flex-col gap-2">{children}</div>
  </li>
);

type FlowLinkProps = Pick<LinkProps, "to" | "params" | "search"> & {
  children: ReactNode;
};

/** A flow's entry: resets the stored state to the demo's starting state, then opens the flow's first screen. */
const FlowLink = ({ to, params, search, children }: FlowLinkProps) => {
  const { reset } = useStore();
  return (
    <Link
      onClick={reset}
      to={to}
      params={params}
      search={search}
      className="flex items-center rounded-md bg-inset px-3 py-2 text-base font-bold text-foreground-strong transition-colors hover:bg-foreground-strong/[0.09]"
    >
      {children}
    </Link>
  );
};
