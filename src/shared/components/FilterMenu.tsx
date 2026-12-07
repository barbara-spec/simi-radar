import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@repo/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@repo/ui/components/dropdown-menu";

/** [value, label, count] */
export type FilterMenuOption<V extends string> = [value: V, label: string, count: ReactNode];

/** Soft button with the filter's name, the chosen values in bold once filtered; nothing checked = no filter. */
export const FilterMenu = <V extends string>({
  label,
  selected,
  options,
  onChange,
}: {
  label: string;
  selected: V[];
  options: FilterMenuOption<V>[];
  onChange: (selected: V[]) => void;
}) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant="outline" size="sm" data-active={selected.length > 0 || undefined}>
        {label}
        {selected.length ? (
          <span className="font-bold">
            {":"} {selected.map((value) => options.find((option) => option[0] === value)?.[1]).join(", ")}
          </span>
        ) : null}
        <ChevronDown aria-hidden="true" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" className="w-auto min-w-56">
      <DropdownMenuLabel>{label}</DropdownMenuLabel>
      {options.map(([value, optionLabel, count]) => (
        <DropdownMenuCheckboxItem
          key={value}
          checked={selected.includes(value)}
          onSelect={(event) => event.preventDefault()}
          onCheckedChange={() =>
            onChange(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value])
          }
        >
          <span className="flex-1">{optionLabel}</span>
          <span className="text-xs font-medium text-foreground tabular-nums">{count}</span>
        </DropdownMenuCheckboxItem>
      ))}
    </DropdownMenuContent>
  </DropdownMenu>
);
