import { DATES, reportById, withProject, type Project } from "@/shared/data";
import { formatDay } from "@/shared/format";

export type ProjectSummary = { latest: string; next: string; when: string; hasReport: boolean };

/** Home / project cards: latest report and next step of a project, read from its own reports. */
export const projectSummary = (project: Pick<Project, "id" | "state">): ProjectSummary =>
  withProject(project.id, () => {
    const first = reportById.first;
    const second = reportById.second;
    switch (project.state) {
      case "new":
        return {
          latest: "Aucune analyse pour l'instant",
          next: "Déposer vos documents",
          when: `documents : ${DATES.documentsDue}`,
          hasReport: false,
        };
      case "analysis":
        return { latest: `${first.name} en cours`, next: first.name, when: DATES.publication, hasReport: false };
      case "published":
        return {
          latest: `${first.name} · ${formatDay(first.date)}`,
          next: second.name,
          when: `${formatDay(second.date)} · documents pour le ${formatDay(second.documentsDue ?? second.date)}`,
          hasReport: true,
        };
      default:
        return {
          latest: `${first.name} · ${formatDay(first.date)}`,
          next: `${second.name} en préparation`,
          when: `documents pour le ${formatDay(second.documentsDue ?? second.date)}`,
          hasReport: true,
        };
    }
  });
