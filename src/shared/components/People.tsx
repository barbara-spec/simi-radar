import type { ComponentProps } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@repo/ui/components/avatar";
import { Byline, BylineMeta, BylineName, BylineText } from "@repo/ui/components/byline";
import { expert } from "@/shared/data";

type AvatarSize = ComponentProps<typeof Avatar>["size"];

/** Initials avatar; Rachid (the expert) gets his photo. */
export const PersonAvatar = ({
  initials,
  expert: isExpert,
  size = "sm",
  className,
}: {
  initials: string;
  expert?: boolean;
  size?: AvatarSize;
  className?: string;
}) => (
  <Avatar size={size} tone={isExpert ? "accent" : "muted"} className={className}>
    {initials === expert.initials ? <AvatarImage src="/rachid.png" alt={expert.name} /> : null}
    <AvatarFallback>{initials}</AvatarFallback>
  </Avatar>
);

/** « Rachid · <role> · <date> » with his photo. */
export const ExpertByline = ({ date, size = "default" }: { date?: string; size?: AvatarSize }) => (
  <Byline>
    <PersonAvatar initials={expert.initials} expert size={size} />
    <BylineText>
      <BylineName>{expert.name}</BylineName>
      <BylineMeta>
        {expert.role}
        {date ? ` · ${date}` : ""}
      </BylineMeta>
    </BylineText>
  </Byline>
);
