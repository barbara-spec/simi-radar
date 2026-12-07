import { useState, type CSSProperties, type ReactNode } from "react";
import type { Client } from "@/shared/data";
import {
  HEALTH_LABELS,
  HealthIcon,
  SeverityIcon,
  StatusIcon,
  type HealthTone,
} from "@/shared/ui";
import type { Progress } from "@/shared/progress";
import { PROGRESS_LABELS } from "@/shared/progress";
import { severityOf } from "@/shared/severity";

/**
 * The PDF report's sheets and shared pieces. The template's own palette (not the app's tokens: the report is a
 * document with its own look), fonts Inter 400/500/600.
 */
export const PDF = {
  ink: "#14262a",
  muted: "#566366",
  border: "#e5dcd1",
  borderLight: "#efe7dc",
  soft: "#f6efe7",
  critical: "#460200",
  forest: "#0f362a",
} as const;

/** A4 at 96 dpi, and the template's margins. */
export const SHEET = {
  width: 794,
  height: 1122,
  top: 56,
  side: 60,
  bottom: 40,
  coverBottom: 44,
} as const;
/** Page header (44 px + 24 px under it) and footer (16 px above + 20 px). */
export const HEADER_H = 44 + 24;
export const FOOTER_H = 16 + 20;
/** Height left for the flowing content of an interior page. */
export const CONTENT_H =
  SHEET.height - SHEET.top - SHEET.bottom - HEADER_H - FOOTER_H;
export const CONTENT_W = SHEET.width - 2 * SHEET.side;

/** Freeda's cover when the client has no branding. */
const FREEDA_COVER = {
  primary: PDF.forest,
  accent: PDF.soft,
  text: PDF.soft,
} as const;

/** An SVG in `public/` painted in a colour (CSS mask), so one file serves dark and light versions. */
export const MaskedImage = ({
  src,
  width,
  height,
  color,
  style,
}: {
  src: string;
  width: number;
  height: number;
  color: string;
  style?: CSSProperties;
}) => (
  <span
    aria-hidden="true"
    style={{
      display: "block",
      width,
      height,
      backgroundColor: color,
      WebkitMaskImage: `url(${src})`,
      maskImage: `url(${src})`,
      WebkitMaskSize: "contain",
      maskSize: "contain",
      WebkitMaskRepeat: "no-repeat",
      maskRepeat: "no-repeat",
      WebkitMaskPosition: "center",
      maskPosition: "center",
      ...style,
    }}
  />
);

/** Freeda's logo (mark + wordmark, 475 × 86), `height` px high. */
export const FreedaLogo = ({
  height,
  color,
}: {
  height: number;
  color: string;
}) => (
  <MaskedImage
    src="/freeda-logo.svg"
    width={Math.round((height * 475.48) / 86.09)}
    height={height}
    color={color}
  />
);

/** The client's logo; its name in its primary colour until the image file is in `public/`. */
export const ClientLogo = ({
  client,
  height,
}: {
  client: Client;
  height: number;
}) => {
  const [missing, setMissing] = useState(false);
  const branding = client.branding;
  if (!branding) return null;
  return missing ? (
    <span
      style={{
        fontSize: height * 0.62,
        lineHeight: `${height}px`,
        fontWeight: 600,
        color: branding.primary,
        letterSpacing: "0.02em",
      }}
    >
      {client.name}
    </span>
  ) : (
    <img
      src={branding.logo}
      alt={client.name}
      style={{ height, width: "auto", display: "block" }}
      onError={() => setMissing(true)}
    />
  );
};

/** One A4 sheet. */
export const Sheet = ({
  children,
  style,
}: {
  children: ReactNode;
  style?: CSSProperties;
}) => (
  <section className="pdf-sheet" style={style}>
    {children}
  </section>
);

/** An interior sheet: header (left, right, bottom border), the content, footer (left, page number). */
export const InteriorSheet = ({
  headerLeft,
  headerRight,
  footer,
  page,
  children,
}: {
  headerLeft: ReactNode;
  headerRight: ReactNode;
  footer: string;
  page: string;
  children: ReactNode;
}) => (
  <Sheet
    style={{
      padding: `${SHEET.top}px ${SHEET.side}px ${SHEET.bottom}px`,
      display: "flex",
      flexDirection: "column",
    }}
  >
    <header
      style={{
        height: 44,
        marginBottom: 24,
        borderBottom: `1px solid ${PDF.border}`,
      }}
      className="flex shrink-0 items-center justify-between gap-6 pb-3"
    >
      <span
        className="flex min-w-0 items-center text-[13px] font-semibold"
        style={{ color: PDF.ink }}
      >
        {headerLeft}
      </span>
      <span
        className="shrink-0 text-[12px] font-medium"
        style={{ color: PDF.muted }}
      >
        {headerRight}
      </span>
    </header>
    <div
      style={{ height: CONTENT_H }}
      className="flex shrink-0 flex-col overflow-hidden"
    >
      {children}
    </div>
    <footer
      style={{ height: 20, marginTop: 16 }}
      className="flex shrink-0 items-end justify-between text-[11px] font-medium"
    >
      <span style={{ color: PDF.muted }}>{footer}</span>
      <span style={{ color: PDF.muted }} className="tabular-nums">
        {page}
      </span>
    </footer>
  </Sheet>
);

/** « CRITICAL » with its icon (Critical in #460200). */
export const CriticalityLabel = ({ g }: { g: number }) => {
  const level = severityOf(g);
  return (
    <span
      className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.06em] uppercase"
      style={{ color: level.key === "critical" ? PDF.critical : PDF.ink }}
    >
      <SeverityIcon tone={level.tone} className="size-3.5" />
      {level.label}
    </span>
  );
};

export const IssueStatusLabel = ({ status }: { status: Progress }) => (
  <span
    className="inline-flex items-center gap-1.5 text-[12px] font-medium"
    style={{ color: PDF.ink }}
  >
    <StatusIcon kind={status} className="size-3.5" />
    {PROGRESS_LABELS[status]}
  </span>
);

const HEALTH_COLORS: Record<HealthTone, string> = {
  nonconform: PDF.critical,
  uncertain: PDF.ink,
  conform: PDF.forest,
};

export const HealthLabel = ({ tone }: { tone: HealthTone }) => (
  <span
    className="inline-flex items-center gap-1.5 text-[12px] font-semibold"
    style={{ color: HEALTH_COLORS[tone] }}
  >
    <HealthIcon tone={tone} className="size-3.5" />
    {HEALTH_LABELS[tone]}
  </span>
);

export const HEALTH_CARD_COLORS = HEALTH_COLORS;

/** Page 1: the cover, in the client's colours (or Freeda's). */
export const CoverSheet = ({
  client,
  projectName,
  place,
  analysisName,
  analysisDate,
  expertName,
}: {
  client: Client;
  projectName: string;
  place: string;
  analysisName: string;
  analysisDate: string;
  expertName: string;
}) => {
  const branding = client.branding;
  const primary = branding?.primary ?? FREEDA_COVER.primary;
  const accent = branding?.accent ?? FREEDA_COVER.accent;
  const text = branding ? "#ffffff" : FREEDA_COVER.text;
  const soft = (alpha: number) =>
    `color-mix(in srgb, ${text} ${alpha}%, transparent)`;
  return (
    <Sheet
      style={{
        background: primary,
        color: text,
        padding: `${SHEET.top}px ${SHEET.side}px ${SHEET.coverBottom}px`,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: "0 0 auto 0",
          height: 8,
          background: accent,
        }}
      />
      <MaskedImage
        src="/freeda-mark-outline.svg"
        width={640}
        height={640}
        color={text}
        style={{
          position: "absolute",
          right: -190,
          bottom: -170,
          opacity: 0.14,
        }}
      />
      <div className="relative flex h-full flex-col">
        <div className="flex items-center gap-4">
          {branding ? (
            <>
              <span
                className="flex items-center rounded-[8px] bg-white px-4"
                style={{ height: 52 }}
              >
                <ClientLogo client={client} height={30} />
              </span>
              <span
                className="text-[20px] font-medium"
                style={{ color: soft(60) }}
              >
                ×
              </span>
            </>
          ) : null}
          <FreedaLogo height={20} color={text} />
        </div>

        <div className="flex flex-1 flex-col justify-center">
          <span
            className="text-[12px] font-medium tracking-[0.14em] uppercase"
            style={{ color: soft(75) }}
          >
            Rapport d’analyse
          </span>
          <h1
            className="mt-4 text-[58px] font-semibold"
            style={{ lineHeight: 1.02, letterSpacing: "-0.035em" }}
          >
            {projectName}
          </h1>
          <span
            aria-hidden="true"
            className="mt-7 block"
            style={{ width: 72, height: 6, background: accent }}
          />
          <span
            className="mt-6 text-[18px] font-medium"
            style={{ color: soft(80) }}
          >
            {place} · {client.name}
          </span>
        </div>

        <div
          className="flex flex-col gap-6 pt-5"
          style={{ borderTop: `1px solid ${soft(25)}` }}
        >
          <div className="flex flex-col gap-1">
            <span
              className="text-[12px] font-medium"
              style={{ color: soft(70) }}
            >
              {analysisName}
            </span>
            <span
              className="text-[30px] font-semibold"
              style={{ letterSpacing: "-0.02em" }}
            >
              {analysisDate}
            </span>
          </div>
          <div className="flex items-end justify-between">
            <span className="flex flex-col gap-0.5">
              <span
                className="text-[11px] font-medium"
                style={{ color: soft(70) }}
              >
                Préparé par
              </span>
              <span className="text-[14px] font-medium">
                {expertName}, expert Freeda
              </span>
            </span>
            <span
              className="text-[11px] font-medium"
              style={{ color: soft(70) }}
            >
              Confidentiel
            </span>
          </div>
        </div>
      </div>
    </Sheet>
  );
};
