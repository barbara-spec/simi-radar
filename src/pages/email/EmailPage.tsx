import { useNavigate, useParams } from "@tanstack/react-router";
import { toast } from "sonner";
import { DATES, expert, issues, reportById, scenario, user } from "@/shared/data";
import { projectInState } from "@/shared/demo";
import { useStore } from "@/shared/store";
import { EmailTemplate, formatDay, HEALTH_LABELS, isCritical, isOpen, outcomesAtRiskText, plural, projectHealth } from "@/shared/ui";

/** Report name inside a sentence: « Analyse DCE » → « analyse DCE ». */
const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** `/email/<kind>`: the emails Rachid sends (welcome, documents request, new report published). */
export const EmailPage = () => {
  const { kind } = useParams({ from: "/email/$kind" });
  const navigate = useNavigate();
  const { state, openProject, setReport, setFirstSession } = useStore();

  if (kind === "welcome") {
    const project = projectInState("new");
    return (
      <EmailTemplate
        subject="Votre espace projet Freeda est prêt"
        title={user.first ? `Bienvenue sur Radar, ${user.first}` : "Bienvenue sur Radar"}
        projectName={project.name}
        button={{
          label: "Ouvrir Radar",
          onClick: () => {
            setFirstSession(true);
            navigate({ to: "/signin", search: { next: "first" } });
          },
        }}
        afterSignature={
          <button
            type="button"
            onClick={() => toast.info("La visite guidée n'est pas incluse dans le prototype")}
            className="cursor-pointer self-start text-base font-bold text-primary hover:underline"
          >
            Voir la visite guidée de Radar en 2 minutes
          </button>
        }
      >
        <p>
          Radar est l'espace où vous suivez l'analyse de vos projets par Freeda : ce que nous analysons, ce que nous
          relevons, et ce qu'il faut corriger avant chaque analyse.
        </p>
        <p>
          Votre première étape : déposer les documents de {project.name} (échéance : {DATES.documentsDue}).
        </p>
        <p>Votre identifiant est {user.email}. Vous choisirez votre mot de passe à votre première connexion à Radar.</p>
      </EmailTemplate>
    );
  }

  if (kind === "documents") {
    const project = projectInState("prep");
    const { newRequests, missingAtPreviousCheck } = scenario.documentsRachidNeeds;
    const second = reportById.second;
    // The second review always has a due date for its documents.
    const due = formatDay(second.documentsDue!);
    return (
      <EmailTemplate
        subject={`Documents nécessaires pour l'${lowerFirst(second.name)} · à remettre avant le ${due}`}
        title={`J'ai besoin de vos documents pour l'${lowerFirst(second.name)}`}
        projectName={project.name}
        button={{
          label: "Déposer vos documents",
          onClick: () => {
            openProject(project.id, project.state);
            navigate({ to: "/project" });
          },
        }}
        beforeSignature="Si vous ne pouvez pas tenir cette date, merci de répondre à cet e-mail afin que nous puissions ajuster le plan d'action."
      >
        <p>
          L'{lowerFirst(second.name)} de {project.name} aura lieu le {formatDay(second.date)}. Merci d'envoyer vos documents
          mis à jour avant le {due}.
        </p>
        <p>
          J'ai besoin de {plural(newRequests.length + missingAtPreviousCheck.length, "document")} :{" "}
          {plural(newRequests.length, "nouvelle demande", "nouvelles demandes")} et {missingAtPreviousCheck.length}{" "}
          {missingAtPreviousCheck.length > 1 ? "qui manquaient" : "qui manquait"} lors de l'analyse précédente.
        </p>
      </EmailTemplate>
    );
  }

  const project = projectInState("published");
  const health = projectHealth(state, "first");
  const openIssues = issues.filter((issue) => isOpen(issue, "first"));
  const critical = openIssues.filter((issue) => isCritical(issue.g)).length;
  const analysisName = lowerFirst(reportById.first.name);
  return (
    <EmailTemplate
      subject={`Votre ${analysisName} est prête · ${plural(critical, "risque critique", "risques critiques")}`}
      title={`Votre ${analysisName} est prête`}
      projectName={project.name}
      button={{
        label: "Ouvrir l'analyse",
        onClick: () => {
          openProject(project.id, project.state);
          setReport("first");
          navigate({ to: "/intro", search: { report: "first" } });
        },
      }}
    >
      <p>
        Statut du projet : <b className="font-bold">{HEALTH_LABELS[health.tone]}</b>
        {`, ${outcomesAtRiskText(health).toLowerCase()}. J'ai relevé `}
        {plural(openIssues.length, "risque ouvert", "risques ouverts")}, dont {critical} {critical > 1 ? "critiques" : "critique"}.
      </p>
      <blockquote className="border-l-2 border-border-strong pl-4 text-foreground-strong">
        « {expert.wordFirstReview} »
      </blockquote>
    </EmailTemplate>
  );
};
