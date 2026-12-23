import { useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetTrigger } from "@/components/ui/sheet";
import FormSheetContent from "./FormSheetContent";

export default function SheetButton({
  title,
  description,
  label,
  disabled,
  children,
  ...props
}: Omit<ComponentProps<typeof Button>, "title" | "children"> & {
  title: string;
  description: string;
  label: ReactNode;
  children: (close: () => void) => ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger disabled={disabled} render={<Button {...props} />}>
        {label}
      </SheetTrigger>
      <FormSheetContent title={title} description={description}>
        {children(() => setIsOpen(false))}
      </FormSheetContent>
    </Sheet>
  );
}
