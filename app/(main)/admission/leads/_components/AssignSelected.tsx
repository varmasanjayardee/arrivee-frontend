import { useState } from "react";
import { UserRoundCog } from "lucide-react";
import FormSheetContent from "@/app/(main)/_components/FormSheetContent";
import { Button } from "@/components/ui/button";
import { Sheet, SheetTrigger } from "@/components/ui/sheet";
import type { LeadFamilyType } from "@/lib/types";
import { formatCount } from "../../_components/format";
import AssignForm from "./AssignForm";

export default function AssignSelected({
  families,
}: {
  families: LeadFamilyType[];
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger render={<Button variant="outline" />}>
        <UserRoundCog />
        Assign {formatCount(families.length, "lead")}
      </SheetTrigger>
      <FormSheetContent
        title={`Assign ${formatCount(families.length, "lead")}`}
        description="Their follow-ups and history move with them."
      >
        <AssignForm families={families} onSaved={() => setIsOpen(false)} />
      </FormSheetContent>
    </Sheet>
  );
}
