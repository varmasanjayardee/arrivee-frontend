export default function ProfileDetails({
  title,
  description,
  details,
}: {
  title: string;
  description?: string;
  details: [label: string, value: string | null][];
}) {
  return (
    <section className="rounded-xl border bg-card p-5">
      <h2 className="card-label">{title}</h2>
      {description && (
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      )}
      <dl className="mt-4 flex flex-col gap-3 text-sm">
        {details.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="shrink-0 text-muted-foreground">{label}</dt>
            <dd
              className={`min-w-0 text-right wrap-anywhere ${value ? "text-sm font-semibold" : "text-muted-foreground"}`}
            >
              {value || "Not set"}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
