import type {
  Answers,
  ApplicationDetailType,
  JourneyField,
  JourneySection,
} from "@/lib/types";
import { getAnswerText, getQuestions, getRows } from "./steps";

function Answer({
  application,
  field,
  value,
}: {
  application: ApplicationDetailType;
  field: JourneyField;
  value: unknown;
}) {
  const document =
    field.type === "file" &&
    application.documents.find(({ id }) => id === value);
  if (document) {
    return (
      <a
        href={document.url}
        target="_blank"
        rel="noopener"
        className="text-highlight underline underline-offset-4"
      >
        {document.original_name || "Uploaded file"}
      </a>
    );
  }
  return (
    getAnswerText(application, field, value) || (
      <span className="text-muted-foreground">Not given</span>
    )
  );
}

export default function SectionAnswers({
  application,
  section,
  answers,
}: {
  application: ApplicationDetailType;
  section: JourneySection;
  answers: Answers;
}) {
  const rows = section.repeat ? getRows(section, answers) : [answers];

  if (rows.length === 0) {
    return <p className="text-muted-foreground">None added yet.</p>;
  }
  return (
    <div className="flex flex-col gap-4">
      {rows.map((row, index) => (
        <div key={index}>
          {section.repeat && (
            <p className="mb-2 font-semibold">
              {section.repeat.one || "Entry"} {index + 1}
            </p>
          )}
          <dl className="grid grid-cols-5 gap-x-3 gap-y-2">
            {getQuestions(section, { ...answers, ...row }).map((field) => (
              <div key={field.id} className="contents">
                <dt className="col-span-2 text-muted-foreground">
                  {field.label}
                </dt>
                <dd className="col-span-3 min-w-0 break-words">
                  <Answer
                    application={application}
                    field={field}
                    value={row[field.key]}
                  />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}
