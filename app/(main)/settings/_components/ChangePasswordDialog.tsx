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
import SecurityOption from "./SecurityOption";

export default function ChangePasswordDialog() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger
        render={
          <SecurityOption
            icon={KeyRound}
            title="Change password"
            description="We email you a code first"
          />
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Change password</DialogTitle>
        </DialogHeader>
        <ChangePasswordForm onDone={() => setIsOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
