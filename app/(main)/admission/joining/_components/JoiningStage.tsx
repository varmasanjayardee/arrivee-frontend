import type { UseQueryResult } from "@tanstack/react-query";
import FormLoader from "@/app/(main)/_components/FormLoader";
import type { ApplicationType, Paged } from "@/lib/types";
import FamilyLink from "../../_components/FamilyLink";
import Section from "../../_components/Section";
import { formatAge } from "../../_components/format";

export default function JoiningStage({
  title,
  description,
  emptyMessage,
  query,
}: {
  title: string;
  description: string;
  emptyMessage: string;
  query: UseQueryResult<Paged<ApplicationType>>;
}) {
  return (
    <Section title={title} description={description}>
      <FormLoader query={query}>
        {({ count, results }) => (
          <>
            <ul className="flex flex-col gap-3">
              {results.map((application) => (
                <li
                  key={application.id}
                  className="flex items-center justify-between gap-3"
                >
                  <FamilyLink
                    familyId={application.family}
                    childId={application.id}
                    name={application.child_name || application.family_name}
                    description={[
                      application.grade_name,
                      application.family_name,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  />
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatAge(application.created_at)}
                  </span>
                </li>
              ))}
            </ul>
            {count === 0 && (
              <p className="rounded-lg bg-secondary px-4 py-6 text-center text-muted-foreground">
                {emptyMessage}
              </p>
            )}
            {count > results.length && (
              <p className="text-xs text-muted-foreground">
                Showing the latest {results.length} of {count}. See the rest
                under Applications.
              </p>
            )}
          </>
        )}
      </FormLoader>
    </Section>
  );
}
