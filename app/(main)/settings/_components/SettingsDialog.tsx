import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import SettingsRow, { IconTile, ROW_CLASS } from "./SettingsRow";

export default function SettingsDialog({
  icon,
  title,
  description,
  children,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Dialog>
      <DialogTrigger className={`${ROW_CLASS} cursor-pointer hover:bg-muted`}>
        <SettingsRow icon={icon} title={title} />
      </DialogTrigger>
      <DialogContent className="gap-0 rounded-3xl p-0 sm:max-w-2xl">
        <DialogHeader className="flex-row items-center gap-3 border-b px-6 py-5 pr-12">
          <IconTile icon={icon} />
          <div>
            <DialogTitle className="text-lg leading-tight font-semibold">
              {title}
            </DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </div>
        </DialogHeader>
        <div className="flex flex-col gap-4 p-6">{children}</div>
      </DialogContent>
    </Dialog>
  );
}
