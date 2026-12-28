import type { ComponentProps } from "react";
import { Plus, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Section from "../../_components/Section";

export type StepMessage = {
  id: number;
  text: string;
  when: string;
  isOn: boolean;
  badge: string;
  variant: ComponentProps<typeof Badge>["variant"];
};

export default function StepMessages({
  title,
  noun,
  icon: Icon,
  messages,
  onOpen,
}: {
  title: string;
  noun: string;
  icon: LucideIcon;
  messages: StepMessage[];
  onOpen: (id?: number) => void;
}) {
  return (
    <Section
      title={title}
      action={
        <Button
          variant="outline"
          size="sm"
          aria-label={`Add ${noun}, ${title}`}
          onClick={() => onOpen()}
        >
          <Plus />
          Add {noun}
        </Button>
      }
    >
      {messages.length > 0 ? (
        <ul className="-mx-2 -mb-2 divide-y">
          {messages.map(({ id, text, when, isOn, badge, variant }) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => onOpen(id)}
                className="group flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left outline-none hover:bg-muted/50"
              >
                <Icon className="size-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block truncate text-sm font-semibold group-hover:underline group-focus-visible:underline",
                      !isOn && "text-muted-foreground",
                    )}
                  >
                    {text}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {when}
                  </span>
                </span>
                <Badge variant={variant}>{badge}</Badge>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground">No {noun}s for this step.</p>
      )}
    </Section>
  );
}
