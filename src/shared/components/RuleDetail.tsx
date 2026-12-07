import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Dialog, DialogBody, DialogContent, DialogTitle } from "@repo/ui/components/dialog";
import { ruleInfo, type Rule } from "@/shared/data";
import { SubTitle } from "@/shared/type";

/**
 * Rule detail: three parts, in this order, the same everywhere a client reads a rule:
 * 1. « Why it matters » (why Freeda checks it here, what happens if it is not met, the outcome it serves);
 * 2. « Legal text », the official description, as a quote collapsed after about 5 lines;
 * 3. « Article », the exact source article.
 * The rule title and the protected outcome are already shown where the detail opens, so they are not repeated.
 * The governing document is never here: it belongs to the issue.
 */
export const RuleDetail = ({ rule }: { rule: Rule }) => {
  const info = ruleInfo(rule);
  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <RulePart title="Pourquoi c'est important">
        <p className="text-sm font-medium text-foreground-strong">{info.whyItMatters}</p>
      </RulePart>
      <RulePart title="Texte réglementaire">
        <LegalText text={rule.d} />
      </RulePart>
      <RulePart title="Article">
        <p className="text-sm font-medium text-foreground-strong">{info.article}</p>
      </RulePart>
    </div>
  );
};

/**
 * The rule detail in a dialog, for places where it cannot open inline (issue page « Rule info »,
 * document viewer « Rule information »). The rule title is already on those pages: here it is for screen readers only.
 */
export const RuleDetailDialog = ({
  rule,
  open,
  onOpenChange,
}: {
  rule: Rule;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent aria-describedby={undefined} className="gap-0 overflow-hidden sm:max-w-xl">
      <DialogTitle className="sr-only">{rule.t}</DialogTitle>
      <DialogBody className="-mx-5 -my-5 min-h-0 overflow-y-auto px-5 pt-5 pr-12 pb-6 scrollbar-thin">
        <RuleDetail rule={rule} />
      </DialogBody>
    </DialogContent>
  </Dialog>
);

/** A part of the rule detail: a small heading (`sub`), then the content (`small`, dark). */
const RulePart = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="flex flex-col gap-1">
    <SubTitle>{title}</SubTitle>
    {children}
  </section>
);

/** The official description as a quote (left rule, neutral colours), collapsed after about 5 lines. */
const LegalText = ({ text }: { text: string }) => {
  const ref = useRef<HTMLQuoteElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (el && !expanded) setOverflows(el.scrollHeight > el.clientHeight + 1);
  }, [text, expanded]);

  return (
    <div className="flex flex-col gap-1.5">
      <blockquote
        ref={ref}
        className={`border-l-2 border-border-strong pl-3 text-sm font-medium text-foreground-strong ${expanded ? "" : "line-clamp-5"}`}
      >
        {text}
      </blockquote>
      {overflows || expanded ? (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          className="cursor-pointer self-start pl-3 text-sm font-bold text-foreground-strong underline-offset-2 hover:underline"
        >
          {expanded ? "Voir moins" : "Voir plus"}
        </button>
      ) : null}
    </div>
  );
};
