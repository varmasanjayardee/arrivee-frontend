import { useState, type ReactNode } from "react";
import { Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export default function FormSheet({
  label,
  editName,
  description,
  children,
}: {
  label: string;
  editName?: string;
  description: string;
  children: (close: () => void) => ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      {editName ? (
        <SheetTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Edit ${editName}`}
            />
          }
        >
          <Pencil />
        </SheetTrigger>
      ) : (
        <SheetTrigger render={<Button />}>
          <Plus />
          Add {label}
        </SheetTrigger>
      )}
      <SheetContent className="data-[side=right]:w-full data-[side=right]:sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>
            {editName ? "Edit" : "Add"} {label}
          </SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>
        {children(() => setIsOpen(false))}
      </SheetContent>
    </Sheet>
  );
}
