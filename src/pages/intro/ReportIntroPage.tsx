import { useEffect } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useStore } from "@/shared/store";
import { projectHealth, StorySlides } from "@/shared/ui";
import { AttentionFirstSlide } from "./AttentionFirstSlide";
import { TONE_BG } from "./storyKit";
import { WhatWeCheckedSlide } from "./WhatWeCheckedSlide";
import { WhereYouStandSlide } from "./WhereYouStandSlide";

/** `/intro`: the report intro (3 slides), then the project's Overview. */
export const ReportIntroPage = () => {
  const { report } = useSearch({ from: "/intro" });
  const navigate = useNavigate();
  const { state, markIntroSeen } = useStore();
  const reportId = report ?? "first";
  useEffect(() => markIntroSeen(reportId), [reportId]); // eslint-disable-line react-hooks/exhaustive-deps
  const tone = projectHealth(state, reportId).tone;
  const openProject = () => {
    navigate({ to: "/project" });
  };

  return (
    <StorySlides
      immersive
      glows={["bg-primary", TONE_BG[tone], "bg-primary"]}
      doneLabel="Ouvrir l'analyse"
      onDone={openProject}
      slides={[
        <WhatWeCheckedSlide key="1" />,
        <WhereYouStandSlide key="2" r={reportId} />,
        <AttentionFirstSlide key="3" r={reportId} />,
      ]}
    />
  );
};
