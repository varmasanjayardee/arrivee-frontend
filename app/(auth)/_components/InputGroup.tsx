import type { ComponentProps, ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export const GROUP_FIELD_CLASS =
  "h-14 rounded-none border-0 px-4 text-base hover:bg-muted focus:bg-transparent md:text-base";

export function InputGroup({ children }: { children: ReactNode }) {
  return (
    <div className="divide-y-[1.5px] overflow-hidden rounded-[1.25rem] border-[1.5px] focus-within:border-ring has-aria-invalid:border-destructive">
      {children}
    </div>
  );
}

export function GroupInput({
  label,
  className,
  children,
  ...props
}: ComponentProps<typeof Input> & { label: string; children?: ReactNode }) {
  return (
    <div className="relative">
      <Input
        aria-label={label}
        placeholder={label}
        className={cn(GROUP_FIELD_CLASS, className)}
        {...props}
      />
      {children}
    </div>
  );
}

export function GroupError({
  id,
  children,
}: {
  id: string;
  children?: ReactNode;
}) {
  return (
    <p id={id} role="alert" className="mt-2 min-h-5 text-sm text-destructive">
      {children}
    </p>
  );
}
