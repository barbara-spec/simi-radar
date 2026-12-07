import { CriticalPoints } from "./CriticalPoints";
import { NextReviewReminder } from "./NextReviewReminder";
import { ProjectActivity } from "./ProjectActivity";
import { ProjectStatusIntro } from "./ProjectStatusIntro";
import { WhatWeProtect } from "./WhatWeProtect";

/** Overview of a published report: status and expert's word, the critical points, what we protect, the next analysis, then the project activity. */
export const ReportOverview = () => (
  <div className="cascade flex flex-col gap-10">
    <ProjectStatusIntro />
    <CriticalPoints />
    <WhatWeProtect />
    <NextReviewReminder />
    <ProjectActivity />
  </div>
);
