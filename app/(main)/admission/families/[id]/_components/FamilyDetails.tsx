import type { ReactNode } from "react";
import type {
  ApplicationDetailType,
  FamilyType,
  LeadFamilyType,
} from "@/lib/types";
import { formatDate, joinText } from "../../../_components/format";
import { CHANNELS, getFamilyName } from "../../../leads/_components/options";
import { getFormDetails } from "./steps";

function Detail({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold text-muted-foreground capitalize">
        {label}
      </dt>
      <dd className="break-words">
        {children}
        <span className="block text-muted-foreground">{description}</span>
      </dd>
    </div>
  );
}

export default function FamilyDetails({
  file,
  family,
  child,
}: {
  file: FamilyType;
  family: LeadFamilyType;
  child?: ApplicationDetailType;
}) {
  const name = getFamilyName(family);
  const { guardians, home, submittedAt } = getFormDetails(child);
  const siblings = file.applications.filter(({ id }) => id !== child?.id);
  const channel =
    CHANNELS.find(({ value }) => value === family.channel)?.label ??
    family.channel;

  return (
    <dl className="grid gap-4 border-t pt-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
      {(guardians.length
        ? guardians
        : [{ ...family, name, relationship: "Parent" }]
      ).map((guardian, index) => (
        <Detail
          key={index}
          label={guardian.relationship || "Parent"}
          description={
            joinText(guardian.phone, guardian.email) || "No contact given"
          }
        >
          {guardian.name}
        </Detail>
      ))}
      <Detail label="Home">{home || "Not given yet"}</Detail>
      <Detail
        label="Lead"
        description={submittedAt ? `Form sent ${formatDate(submittedAt)}` : ""}
      >
        {joinText(channel, formatDate(family.created_at))}
      </Detail>
      {siblings.length > 0 && (
        <Detail label="Siblings">
          {siblings
            .map(({ child_name, reference }) => child_name || reference)
            .join(", ")}
        </Detail>
      )}
    </dl>
  );
}
