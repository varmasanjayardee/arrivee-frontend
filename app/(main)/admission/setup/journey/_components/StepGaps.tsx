import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { JourneySource, JourneyStep } from "@/lib/types";
import {
  createLinkedField,
  createSection,
  findStep,
  getGaps,
} from "./definition";
import { useJourney } from "./journey-store";
import { useSchoolChoices } from "./use-school-choices";

export default function StepGaps({ step }: { step: JourneyStep }) {
  const { edit } = useJourney();
  const gaps = getGaps(step, useSchoolChoices(step));
  if (gaps.length === 0) return null;

  const restore = (source: JourneySource) =>
    edit((draft) => {
      const { sections } = findStep(draft, step.id)!;
      let section = sections.find(({ repeat }) => !repeat);
      if (!section) {
        section = createSection("Details");
        sections.push(section);
      }
      section.fields.unshift(createLinkedField(source));
    });

  return (
    <section
      aria-label="Missing set-up"
      className="rounded-xl border border-warning/40 bg-warning/5 px-4 py-3 text-sm"
    >
      <p className="flex items-center gap-2 text-sm font-semibold">
        <TriangleAlert className="size-4 text-warning" />
        Families can get stuck on this step
      </p>
      <ul className="mt-2 flex flex-col gap-2 text-muted-foreground">
        {gaps.map(({ text, url, restore: source }) => (
          <li
            key={text}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1"
          >
            <span className="min-w-0 flex-1 basis-60">{text}</span>
            {source && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => restore(source)}
              >
                Put it back
              </Button>
            )}
            {url && (
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<Link href={url} />}
              >
                Fix it
              </Button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
