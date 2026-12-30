import { useState } from "react";
import {
  CalendarClock,
  CircleX,
  Hand,
  MoreVertical,
  Pencil,
  Phone,
  RotateCcw,
  UserPlus,
  UserRoundCog,
} from "lucide-react";
import FormSheetContent from "@/app/(main)/_components/FormSheetContent";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet } from "@/components/ui/sheet";
import { useAuthContext } from "@/context/auth-provider";
import { useAdmissionMutation } from "@/hooks/use-admission-mutation";
import { reopenLeadMutationFn, takeLeadMutationFn } from "@/lib/api";
import type { LeadFamilyType } from "@/lib/types";
import { getFamilyName } from "./options";
import { SHEETS } from "./sheets";

export default function LeadActions({ family }: { family: LeadFamilyType }) {
  const { data: auth } = useAuthContext();
  const [sheet, setSheet] = useState<keyof typeof SHEETS>("call");
  const [isOpen, setIsOpen] = useState(false);
  const reopen = useAdmissionMutation(() => reopenLeadMutationFn(family.id));
  const take = useAdmissionMutation(() => takeLeadMutationFn(family.id));

  const { lead } = family;
  const name = getFamilyName(family);
  const isAdmin = auth?.user.desk === "admin";
  const isDropped = lead.status === "dropped";
  const isJoined = lead.status === "joined";
  const isActive = !isDropped && !isJoined;
  const isLocked = !lead.can_work;
  const error = reopen.error ?? take.error;
  const { title, Form } = SHEETS[sheet];

  function openSheet(next: keyof typeof SHEETS) {
    setSheet(next);
    setIsOpen(true);
  }

  return (
    <div className="flex flex-col items-end">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Actions for ${name}`}
              disabled={reopen.isPending || take.isPending}
            />
          }
        >
          <MoreVertical />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          {isLocked && (
            <p className="px-3 py-2 text-xs text-muted-foreground">
              This is {lead.counsellor_name}&apos;s lead. Ask your admin to
              reassign it.
            </p>
          )}
          {isActive && (
            <DropdownMenuItem
              disabled={isLocked}
              onClick={() => openSheet("call")}
            >
              <Phone />
              Log a call
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            disabled={isLocked}
            onClick={() => openSheet("child")}
          >
            <UserPlus />
            Add a child
          </DropdownMenuItem>
          {isAdmin && !isJoined && (
            <DropdownMenuItem onClick={() => openSheet("assign")}>
              <UserRoundCog />
              {lead.counsellor ? "Reassign" : "Assign"}
            </DropdownMenuItem>
          )}
          {!isAdmin && !isJoined && !lead.counsellor && (
            <DropdownMenuItem onClick={() => take.mutate()}>
              <Hand />
              Take this lead
            </DropdownMenuItem>
          )}
          {isActive && (
            <DropdownMenuItem
              disabled={isLocked}
              onClick={() => openSheet("later")}
            >
              <CalendarClock />
              Interested later
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            disabled={isLocked}
            onClick={() => openSheet("edit")}
          >
            <Pencil />
            Edit
          </DropdownMenuItem>
          {isDropped && (
            <DropdownMenuItem
              disabled={isLocked}
              onClick={() => reopen.mutate()}
            >
              <RotateCcw />
              Reopen the lead
            </DropdownMenuItem>
          )}
          {isActive && (
            <DropdownMenuItem
              variant="destructive"
              disabled={isLocked}
              onClick={() => openSheet("drop")}
            >
              <CircleX />
              Drop the lead
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {error && (
        <p
          role="alert"
          className="max-w-48 text-xs whitespace-normal text-destructive"
        >
          {error.message}
        </p>
      )}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <FormSheetContent title={title} description={name}>
          <Form families={[family]} onSaved={() => setIsOpen(false)} />
        </FormSheetContent>
      </Sheet>
    </div>
  );
}
