import { FileText, Globe, Shield } from "lucide-react";
import { LogoMark } from "@/components/logo";
import SettingsDialog from "./SettingsDialog";
import SettingsRow, { ROW_CLASS } from "./SettingsRow";

export default function AboutDialog() {
  return (
    <SettingsDialog
      icon={Globe}
      title="About Arrivee"
      description="The way in."
    >
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <LogoMark className="h-16 text-highlight" />
        <p className="max-w-sm text-muted-foreground">
          Admissions, visitors and fees for schools, in one place.
        </p>
      </div>
      <ul className="divide-y rounded-2xl border">
        <li className={ROW_CLASS}>
          <SettingsRow icon={Shield} title="Privacy policy" isComingSoon />
        </li>
        <li className={ROW_CLASS}>
          <SettingsRow icon={FileText} title="Terms of service" isComingSoon />
        </li>
      </ul>
    </SettingsDialog>
  );
}
