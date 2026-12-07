import type { ReactNode } from "react";
import { SectionTitle, TYPE } from "@/shared/ui";

/** A part of the issue page: hairline divider, section heading with optional meta and action. */
export const Part = ({
  title,
  meta,
  aside,
  children,
}: {
  title: ReactNode;
  meta?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
}) => (
  <section className="flex flex-col gap-4 border-t border-border pt-7">
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <div className="flex flex-wrap items-baseline gap-x-3">
        <SectionTitle>{title}</SectionTitle>
        {meta ? <span className={TYPE.meta}>{meta}</span> : null}
      </div>
      {aside}
    </div>
    {children}
  </section>
);
