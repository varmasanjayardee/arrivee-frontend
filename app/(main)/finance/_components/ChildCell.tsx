import UserAvatar from "@/app/(main)/_components/UserAvatar";

export default function ChildCell({
  name,
  description,
}: {
  name: string;
  description: string;
}) {
  return (
    <div className="flex max-w-72 min-w-0 items-center gap-3">
      <UserAvatar name={name} photoUrl={null} />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">
          {name || "Child not named yet"}
        </p>
        <p className="truncate text-xs text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
