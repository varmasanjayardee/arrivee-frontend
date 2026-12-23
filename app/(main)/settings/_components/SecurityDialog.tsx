import { LogOut, Shield } from "lucide-react";
import { useLogout } from "@/hooks/use-logout";
import ChangePasswordDialog from "./ChangePasswordDialog";
import SecurityOption from "./SecurityOption";
import SettingsDialog from "./SettingsDialog";

export default function SecurityDialog() {
  const { mutate, isPending, error } = useLogout();

  return (
    <SettingsDialog
      icon={Shield}
      title="Sign-in & security"
      description="Manage your password and this session"
    >
      <ChangePasswordDialog />
      <SecurityOption
        icon={LogOut}
        title={isPending ? "Logging out..." : "Log out"}
        description="Sign out of Arrivee on this device"
        isDestructive
        disabled={isPending}
        onClick={() => mutate()}
      />
      {error && (
        <p role="alert" className="text-destructive">
          {error.message}
        </p>
      )}
    </SettingsDialog>
  );
}
