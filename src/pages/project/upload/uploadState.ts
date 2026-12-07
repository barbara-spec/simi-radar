import { DATES, reportById, scenario } from "@/shared/data";
import { formatDay } from "@/shared/format";
import { REPORT_LABELS, lowerFirst } from "@/pages/project/reviewTrack";
import { uploadsOf, useStore } from "@/shared/store";
import { DEMO_UPLOADS, DOCUMENTS_IN_FILE } from "./fileFolders";

/** The documents Rachid needs for a later analysis, in the order the page lists them. */
export const neededDocuments = () => {
  const { newRequests, missingAtPreviousCheck } = scenario.documentsRachidNeeds;
  return [...newRequests, ...missingAtPreviousCheck].map(([name]) => name);
};

/**
 * The analysis the uploaded documents are for: the first one for a project waiting for its first documents,
 * else the second one. Name as set inside a sentence (« analyse DCE »), display dates.
 */
export const uploadTarget = (first: boolean) =>
  first
    ? { name: lowerFirst(REPORT_LABELS.first), date: DATES.publication, due: DATES.documentsDue }
    : {
        name: lowerFirst(REPORT_LABELS.second),
        date: formatDay(reportById.second.date),
        due: formatDay(reportById.second.documentsDue ?? ""),
      };

/** The file a row's « Déposer » adds to « Prêts à envoyer » (mock: one file per requested document). */
export const fileFor = (documentName: string) => `${documentName}.pdf`;

/**
 * Where the dossier stands: documents already provided, documents Rachid still needs
 * (not yet ready to send), and the total expected.
 */
export function useDossierProgress(first: boolean) {
  const { state } = useStore();
  const uploads = uploadsOf(state);
  if (first) return { provided: 0, stillNeeded: 0, total: 0, ready: uploads.length };
  const needed = neededDocuments();
  const stillNeeded = needed.filter((name) => !uploads.includes(fileFor(name))).length;
  return {
    provided: DOCUMENTS_IN_FILE,
    stillNeeded,
    total: DOCUMENTS_IN_FILE + needed.length,
    ready: uploads.length,
  };
}

/** Next demo file for a click on the drop zone (mock), skipping files already added. */
export const nextDemoUpload = (uploads: string[]) => DEMO_UPLOADS.find((file) => !uploads.includes(file));
