import { ConciergeBell, Headset, Route } from "lucide-react";
import UserAvatar from "@/app/(main)/_components/UserAvatar";
import { Button } from "@/components/ui/button";

const MENU = [
  { title: "Journey builder", icon: Route },
  { title: "Counsellors", icon: Headset },
  { title: "Reception", icon: ConciergeBell },
];

const pillClassName = "rounded-full px-2.5 py-0.5 text-xs font-semibold";

export default function PreferencesPreview({
  name,
  role,
}: {
  name: string;
  role: string;
}) {
  return (
    <figure className="overflow-hidden rounded-xl border bg-card lg:col-span-7">
      <figcaption className="border-b px-5 py-3 text-sm font-semibold text-muted-foreground">
        Preview
      </figcaption>
      <div inert className="flex min-h-96">
        <div className="flex w-44 shrink-0 flex-col gap-1 bg-sidebar-blend p-3 text-xs text-sidebar-foreground max-sm:hidden">
          <span className="mb-2 flex items-center gap-2 rounded-full bg-sidebar-accent px-2 py-1.5 font-semibold">
            <UserAvatar
              name={name}
              photoUrl={null}
              className="size-6 bg-sidebar-primary text-[0.625rem] text-sidebar-primary-foreground"
            />
            <span className="truncate">{name}</span>
          </span>
          {MENU.map(({ title, icon: Icon }, index) => (
            <span
              key={title}
              className={`flex items-center gap-2 rounded-full px-2 py-1.5 ${index === 0 ? "bg-sidebar-primary font-semibold text-sidebar-primary-foreground" : ""}`}
            >
              <Icon className="size-3.5" />
              {title}
            </span>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-4 bg-background p-5">
          <span className="text-xs text-muted-foreground">{role}</span>
          <span className="truncate text-xl font-bold">
            Good morning, {name.split(/[\s@]/)[0]}
          </span>
          <div className="flex flex-col gap-3 rounded-xl border bg-card p-4">
            <span className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-highlight-soft text-highlight">
                <Route className="size-4" />
              </span>
              <span>
                <span className="block text-sm font-semibold">
                  Admissions journey
                </span>
                <span className="block text-xs text-muted-foreground">
                  11 steps, version 3 is live
                </span>
              </span>
            </span>
            <span className="flex flex-wrap gap-2">
              <span
                className={`${pillClassName} bg-highlight-soft text-highlight`}
              >
                Selected
              </span>
              <span
                className={`${pillClassName} bg-(--arv-green)/15 text-(--arv-green-700) dark:text-(--arv-green)`}
              >
                Ready
              </span>
              <span
                className={`${pillClassName} bg-(--arv-orange)/15 text-(--arv-orange-700) dark:text-(--arv-orange)`}
              >
                To do
              </span>
            </span>
          </div>
          <span className="flex gap-2">
            <Button>Publish</Button>
            <Button variant="outline">Preview</Button>
          </span>
        </div>
      </div>
    </figure>
  );
}
