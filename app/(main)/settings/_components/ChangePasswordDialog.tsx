import { useState } from "react";
import { KeyRound } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import ChangePasswordForm from "./ChangePasswordForm";
import SettingsRow, { rowClassName } from "./SettingsRow";

export default function ChangePasswordDialog() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger className={`${rowClassName} hover:bg-muted`}>
        <SettingsRow
          icon={KeyRound}
          title="Change password"
          description="We email you a code first."
        />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Change password</DialogTitle>
        </DialogHeader>
        <ChangePasswordForm onDone={() => setIsOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
