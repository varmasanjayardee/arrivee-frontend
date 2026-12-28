import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function SwitchField({
  name,
  label,
  description,
  ...props
}: {
  name: string;
  label: string;
  description: string;
  defaultChecked?: boolean;
  checked?: boolean;
  disabled?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <Label htmlFor={name}>{label}</Label>
        <p className="mt-1 text-muted-foreground">{description}</p>
      </div>
      <Switch id={name} name={name} {...props} />
    </div>
  );
}
