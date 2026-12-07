import { createContext, use, type ComponentProps, type ReactNode } from "react";
import { Search } from "lucide-react";
import { cn } from "@repo/ui/lib/utils";
import { Button } from "@repo/ui/components/button";
import { Checkbox } from "@repo/ui/components/checkbox";
import { InputGroup, InputGroupAddon, InputGroupControl } from "@repo/ui/components/input-group";
import { Label } from "@repo/ui/components/label";
import { Tooltip, TooltipContent, TooltipTrigger } from "@repo/ui/components/tooltip";
import { SubTitle } from "@/shared/type";

/** Left filter rail: title, Reset, keyword search, then the facets. */
export const FilterRail = ({
  query,
  onQuery,
  placeholder,
  canReset,
  onReset,
  className,
  children,
}: {
  query: string;
  onQuery: (query: string) => void;
  placeholder: string;
  canReset: boolean;
  onReset: () => void;
  className?: string;
  children?: ReactNode;
}) => (
  <aside className={cn("w-full shrink-0 md:sticky md:top-(--project-sticky-top) md:w-64", className)} aria-label="Filtres">
    <div className="flex items-center justify-between">
      <SubTitle>Filtres</SubTitle>
      <Button variant="link" size="xs" className="px-0" disabled={!canReset} onClick={onReset}>
        Réinitialiser
      </Button>
    </div>
    <InputGroup className="mt-3">
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
      <InputGroupControl
        type="search"
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
    </InputGroup>
    {children}
  </aside>
);

/** Unit of the counts of a group (« open issues »), shown in their tooltips. */
export const FilterUnitContext = createContext("");

export const FilterGroup = ({ legend, unit, children }: { legend: ReactNode; unit: string; children?: ReactNode }) => (
  <fieldset className="mt-6 min-w-0">
    <legend>
      <Label variant="eyebrow" className="px-0">
        {legend}
      </Label>
    </legend>
    <FilterUnitContext value={unit}>
      <ul className="mt-2 flex flex-col gap-1.5">{children}</ul>
    </FilterUnitContext>
  </fieldset>
);

export const FilterOption = ({
  checked,
  onCheckedChange,
  count,
  children,
}: {
  checked: ComponentProps<typeof Checkbox>["checked"];
  onCheckedChange: ComponentProps<typeof Checkbox>["onCheckedChange"];
  count: ReactNode;
  children?: ReactNode;
}) => {
  const unit = use(FilterUnitContext);
  return (
    <li>
      <Label className="flex cursor-pointer items-center justify-between gap-2 font-medium text-foreground">
        <span className="flex min-w-0 items-center gap-2">
          <Checkbox checked={checked} onCheckedChange={onCheckedChange} />
          {children}
        </span>
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="shrink-0 text-xs font-medium text-foreground tabular-nums">{count}</span>
          </TooltipTrigger>
          <TooltipContent side="right">
            {count} {unit}
          </TooltipContent>
        </Tooltip>
      </Label>
    </li>
  );
};
