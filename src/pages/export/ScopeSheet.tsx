import type { ReactNode } from "react";
import { CircleCheck } from "lucide-react";
import {
  allRuleCounts,
  highlightedCompliant,
  sourceCounts,
} from "@/shared/ruleSources";
import { PDF } from "@/pages/export/ReportSheets";

/** « Périmètre et sujets conformes »: the page right after the Summary (its header, footer and margins). */

const ISSUE_RED = "#5c0a05";
const COMPLIANT_GREEN = "#1f3b2c";
/** At most this many highlighted subjects, then « +N autres règles conformes dans Radar ». */
const MAX_SUBJECTS = 8;

const muted = { color: PDF.muted } as const;
const ink = { color: PDF.ink } as const;

const FigureCard = ({
  value,
  label,
  text,
  dark,
}: {
  value: number;
  label: string;
  text: string;
  dark?: boolean;
}) => (
  <div
    className="flex flex-col rounded-[8px]"
    style={{
      padding: 14,
      background: dark ? PDF.critical : PDF.soft,
      color: dark ? "#ffffff" : PDF.ink,
    }}
  >
    <span
      className="text-[26px] leading-none font-semibold tabular-nums"
      style={{ letterSpacing: "-0.02em" }}
    >
      {value}
    </span>
    <span className="mt-1.5 text-[10px] font-semibold">{label}</span>
    <span
      className="mt-0.5 text-[9px] leading-[1.35] font-medium"
      style={dark ? { opacity: 0.8 } : muted}
    >
      {text}
    </span>
  </div>
);

const SOURCE_COLUMNS = "grid grid-cols-[1fr_44px_66px_66px_66px_76px] gap-2.5";
const SUBJECT_COLUMNS = "grid grid-cols-[120px_1fr_84px] gap-4";

const HeadCell = ({
  children,
  right,
}: {
  children: ReactNode;
  right?: boolean;
}) => <span className={right ? "text-right" : undefined}>{children}</span>;

export const ScopeContent = () => {
  const totals = allRuleCounts();
  const rows = sourceCounts();
  const subjects = highlightedCompliant();
  const shown = subjects.slice(0, MAX_SUBJECTS);
  const more = subjects.length - shown.length;

  return (
    <>
      <div className="flex flex-col">
        <span className="text-[12px] font-medium" style={muted}>
          Périmètre de l’analyse
        </span>
        <h2
          className="mt-1 text-[22px] font-semibold"
          style={{ ...ink, letterSpacing: "-0.02em", lineHeight: 1.2 }}
        >
          Le projet, vérifié au regard de {rows.length} sources
        </h2>
        <p
          className="mt-1.5 text-[14px] leading-[1.4] font-medium"
          style={muted}
        >
          Chaque exigence des sources ci-dessous a été traduite en règles, puis
          vérifiée une à une dans les documents du projet.
        </p>
      </div>

      <div className="mt-4 grid grid-cols-5 gap-2.5">
        <FigureCard
          value={totals.total}
          label={totals.total === 1 ? "règle vérifiée" : "règles vérifiées"}
          text="Selon les sources ci-dessous."
        />
        <FigureCard
          value={totals.compliant}
          label={totals.compliant === 1 ? "conforme" : "conformes"}
          text="Le projet suit la règle."
        />
        <FigureCard
          value={totals.issue}
          label="avec un risque"
          text="Le projet s’écarte de la règle."
          dark
        />
        <FigureCard
          value={totals.unchecked}
          label={totals.unchecked === 1 ? "non vérifiée" : "non vérifiées"}
          text="Les documents ne suffisent pas."
        />
        <FigureCard
          value={totals.na}
          label={totals.na === 1 ? "non applicable" : "non applicables"}
          text="Sans objet pour ce projet."
        />
      </div>

      <div className="mt-4 flex flex-col text-[11.5px] leading-[1.3]">
        <div
          className={`${SOURCE_COLUMNS} items-end pb-1 text-[10px] leading-[1.25] font-semibold tracking-[0.03em] uppercase`}
          style={{ ...muted, borderBottom: `1px solid ${PDF.border}` }}
        >
          <HeadCell>Source</HeadCell>
          <HeadCell right>Règles</HeadCell>
          <HeadCell right>Conformes</HeadCell>
          <HeadCell right>Avec un risque</HeadCell>
          <HeadCell right>Non vérifiées</HeadCell>
          <HeadCell right>Non applicables</HeadCell>
        </div>
        {rows.map((row) => (
          <div
            key={row.source.id}
            className={`${SOURCE_COLUMNS} items-baseline py-[4px]`}
            style={{ borderBottom: `1px solid ${PDF.borderLight}` }}
          >
            <span className="flex flex-col gap-0.5">
              <span className="font-semibold" style={ink}>
                {row.source.name}
              </span>
              <span className="text-[10px] font-medium" style={muted}>
                {row.source.ref}
              </span>
            </span>
            <span className="text-right font-medium tabular-nums" style={ink}>
              {row.total}
            </span>
            <span className="text-right font-medium tabular-nums" style={ink}>
              {row.compliant}
            </span>
            <span
              className="text-right font-semibold tabular-nums"
              style={{ color: ISSUE_RED }}
            >
              {row.issue}
            </span>
            <span className="text-right font-medium tabular-nums" style={ink}>
              {row.unchecked}
            </span>
            <span className="text-right font-medium tabular-nums" style={ink}>
              {row.na}
            </span>
          </div>
        ))}
        <div
          className={`${SOURCE_COLUMNS} py-1.5 font-semibold tabular-nums`}
          style={ink}
        >
          <span>Total</span>
          <span className="text-right">{totals.total}</span>
          <span className="text-right">{totals.compliant}</span>
          <span className="text-right" style={{ color: ISSUE_RED }}>
            {totals.issue}
          </span>
          <span className="text-right">{totals.unchecked}</span>
          <span className="text-right">{totals.na}</span>
        </div>
      </div>

      {shown.length ? (
        <>
          <h3 className="mt-3.5 text-[15px] font-semibold" style={ink}>
            Sujets majeurs conformes
          </h3>
          <div className="mt-1.5 flex flex-col text-[11.5px] leading-[1.3]">
            <div
              className={`${SUBJECT_COLUMNS} pb-1 text-[10px] font-semibold tracking-[0.03em] whitespace-nowrap uppercase`}
              style={{ ...muted, borderBottom: `1px solid ${PDF.border}` }}
            >
              <span>Sujet</span>
              <span>Ce que prévoit le projet</span>
              <span>Statut</span>
            </div>
            {shown.map((check) => (
              <div
                key={check.rule.id}
                className={`${SUBJECT_COLUMNS} items-baseline py-[4px]`}
                style={{ borderBottom: `1px solid ${PDF.borderLight}` }}
              >
                <span className="font-semibold" style={ink}>
                  {check.rule.subject ?? check.rule.t}
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="font-medium" style={ink}>
                    {check.rule.provides}
                  </span>
                  {check.rule.providesRef ? (
                    <span className="text-[10px] font-medium" style={muted}>
                      {check.rule.providesRef}
                    </span>
                  ) : null}
                </span>
                <span
                  className="inline-flex items-center gap-1.5 self-start font-medium"
                  style={ink}
                >
                  <CircleCheck
                    aria-hidden="true"
                    className="size-3.5 shrink-0 translate-y-[2px]"
                    style={{ color: COMPLIANT_GREEN }}
                  />
                  Conforme
                </span>
              </div>
            ))}
            {more > 0 ? (
              <span className="pt-2 text-[11px] font-medium" style={muted}>
                +{more}{" "}
                {more === 1
                  ? "autre règle conforme"
                  : "autres règles conformes"}{" "}
                dans Radar
              </span>
            ) : null}
          </div>
        </>
      ) : null}
    </>
  );
};
