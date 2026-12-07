import { CalendarClock } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import { REPORT_LABELS, lowerFirst } from "@/pages/project/reviewTrack";
import { reportById } from "@/shared/data";
import { useStore } from "@/shared/store";
import { formatDay, SectionTitle } from "@/shared/ui";

/** « To expect in the next analysis »: a one-line reminder; « Prepare analysis » selects the second review. */
export const NextReviewReminder = () => {
  const { setReport } = useStore();
  const second = reportById.second;
  return (
    <section className="flex flex-col gap-3">
      <SectionTitle>À prévoir pour la prochaine analyse</SectionTitle>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg bg-inset px-4 py-2.5">
        <CalendarClock aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        <p className="min-w-0 flex-1 text-sm font-medium text-foreground-strong">
          <b className="font-bold">
            {REPORT_LABELS.second} le {formatDay(second.date)}
          </b>{" "}
          · envoyez vos documents avant le {formatDay(second.documentsDue ?? "")}
        </p>
        <Button size="sm" onClick={() => setReport("second")}>
          Préparer l'{lowerFirst(REPORT_LABELS.second)}
        </Button>
      </div>
    </section>
  );
};
