import type { ReactNode } from "react";
import { Camera, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { Answers, JourneyField, VisitSlotType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { isMissing } from "../../../families/[id]/_components/steps";
import {
  formatRupees,
  getTotal,
  getYearlyAmount,
} from "../../fees/_components/fees";
import { formatDay, formatTime } from "../../visit-slots/_components/time";
import {
  FEE_KINDS,
  findFeePlan,
  getOpenGrades,
  getOpenSlots,
  getOpenYears,
  type SchoolChoices,
} from "./definition";

export type PreviewSchool = {
  choices: SchoolChoices;
  campusId?: number;
  yearId?: number;
  gradeId?: number;
};

const PAY_METHODS = ["UPI", "Bank transfer"];
const inputClassName = "h-11 rounded-lg";
const boxClassName = "rounded-xl bg-muted px-4 py-3 text-sm";

function Pills({
  label,
  options,
  selected,
  onPick,
}: {
  label: string;
  options: { value: string; label: string }[];
  selected: string[];
  onPick: (value: string) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <Button
          key={option.value}
          variant={selected.includes(option.value) ? "default" : "outline"}
          aria-pressed={selected.includes(option.value)}
          className="h-auto min-h-10 py-1.5 whitespace-normal"
          onClick={() => onPick(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}

function PreviewSlots({
  label,
  slots,
  value,
  onChange,
}: {
  label: string;
  slots: VisitSlotType[];
  value: string;
  onChange: (value: string) => void;
}) {
  if (slots.length === 0) {
    return (
      <p className={boxClassName}>No visit slots open at this campus yet.</p>
    );
  }
  const chosen = slots.find(({ id }) => String(id) === value);
  const days = [...new Set(slots.map(({ date }) => date))].sort();
  const day = chosen?.date ?? days[0];
  const times = slots
    .filter(({ date }) => date === day)
    .sort((a, b) => a.start_time.localeCompare(b.start_time));

  return (
    <>
      <Pills
        label="Day"
        options={days.map((date) => ({ value: date, label: formatDay(date) }))}
        selected={[day]}
        onPick={(date) =>
          onChange(String(slots.find((slot) => slot.date === date)?.id))
        }
      />
      <Pills
        label={label}
        options={times.map(({ id, start_time }) => ({
          value: String(id),
          label: formatTime(start_time),
        }))}
        selected={[value]}
        onPick={onChange}
      />
      {chosen && (
        <p className="text-sm text-success">
          Booked for {formatDay(chosen.date)} at {formatTime(chosen.start_time)}
        </p>
      )}
    </>
  );
}

function PreviewPayment({
  field,
  school: { choices, campusId, yearId, gradeId },
  value,
  onChange,
}: {
  field: JourneyField;
  school: PreviewSchool;
  value: string;
  onChange: (value: string) => void;
}) {
  const kind = field.source && FEE_KINDS[field.source];
  const plan = findFeePlan(choices, kind, campusId, yearId, gradeId);
  if (!plan) {
    return (
      <p className={boxClassName}>
        No {field.label.toLowerCase()} plan for this campus, year and grade yet.
        Add one under Fees.
      </p>
    );
  }
  const method = value || PAY_METHODS[0];

  return (
    <div className="flex flex-col gap-3">
      <dl className="divide-y rounded-xl border text-sm">
        {plan.items
          .filter((item) => !item.is_optional)
          .map((item) => (
            <div key={item.id} className="flex justify-between gap-4 px-4 py-3">
              <dt>{item.label}</dt>
              <dd className="tabular-nums">
                {formatRupees(getYearlyAmount(item, plan.terms_per_year))}
              </dd>
            </div>
          ))}
        <div className="flex justify-between gap-4 px-4 py-3 font-semibold">
          <dt>Amount payable</dt>
          <dd className="tabular-nums">
            {formatRupees(getTotal(plan.items, plan.terms_per_year))}
          </dd>
        </div>
      </dl>
      <Pills
        label="How you'll pay"
        options={PAY_METHODS.map((item) => ({ value: item, label: item }))}
        selected={[method]}
        onPick={onChange}
      />
      <p className={boxClassName}>
        {method === "UPI"
          ? "Pay the school's UPI ID with any UPI app, then add the reference below."
          : "Use the account details your counsellor shares, then add the reference below."}
      </p>
    </div>
  );
}

function getSchoolOptions(
  { source }: JourneyField,
  { choices, campusId }: PreviewSchool,
) {
  const toOptions = (items: { id: number; name: string; label?: string }[]) =>
    items.map(({ id, name, label }) => ({
      value: String(id),
      label: label || name,
    }));
  if (source === "campus") return toOptions(choices.campuses ?? []);
  if (source === "academic_year") {
    return toOptions(getOpenYears(choices, campusId));
  }
  return toOptions(getOpenGrades(choices, campusId));
}

export default function PreviewField({
  id,
  field,
  answers,
  showErrors,
  school,
  onChange,
}: {
  id: string;
  field: JourneyField;
  answers: Answers;
  showErrors: boolean;
  school: PreviewSchool;
  onChange: (value: unknown) => void;
}) {
  const { type, label, help, required, placeholder, source } = field;
  const value = answers[field.key];
  const text = typeof value === "string" ? value : "";
  const list = Array.isArray(value) ? value.map(String) : [];
  const isInvalid = showErrors && required && isMissing(value);
  const star = required && <span className="text-destructive"> *</span>;
  const inputProps = {
    id,
    value: text,
    placeholder,
    "aria-invalid": isInvalid,
  };

  if (type === "note") {
    return (
      <div className={boxClassName}>
        <p className="font-semibold">{label}</p>
        <p className="text-muted-foreground">{help}</p>
      </div>
    );
  }
  if (type === "payment") {
    return (
      <PreviewPayment
        field={field}
        school={school}
        value={text}
        onChange={onChange}
      />
    );
  }

  function renderSelect(
    options: { value: string; label: string }[],
    emptyMessage = "No choices yet",
  ) {
    return (
      <select
        id={id}
        value={text}
        disabled={options.length === 0}
        aria-invalid={isInvalid}
        onChange={({ target }) => onChange(target.value)}
        className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring disabled:opacity-60 aria-invalid:border-destructive"
      >
        <option value="">
          {options.length ? placeholder || "Choose" : emptyMessage}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  }

  function renderInput(): ReactNode {
    const options = field.options.map((option) => ({
      value: option,
      label: option,
    }));
    if (type === "slot") {
      return (
        <PreviewSlots
          label={label}
          slots={getOpenSlots(school.choices, school.campusId)}
          value={text}
          onChange={onChange}
        />
      );
    }
    if (source) {
      const needsCampus = source !== "campus" && !school.campusId;
      return renderSelect(
        getSchoolOptions(field, school),
        needsCampus ? "Choose the campus first" : undefined,
      );
    }
    switch (type) {
      case "select":
        return renderSelect(options);
      case "seg":
        return (
          <Pills
            label={label}
            options={options}
            selected={[text]}
            onPick={onChange}
          />
        );
      case "chips":
        return (
          <Pills
            label={label}
            options={options}
            selected={list}
            onPick={(option) => {
              if (list.includes(option)) {
                onChange(list.filter((item) => item !== option));
              } else if (option === "None") {
                onChange([option]);
              } else {
                onChange([...list.filter((item) => item !== "None"), option]);
              }
            }}
          />
        );
      case "tags": {
        const addTag = (input: HTMLInputElement) => {
          const tag = input.value.trim();
          input.value = "";
          if (tag && !list.includes(tag)) onChange([...list, tag]);
        };
        return (
          <>
            {list.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {list.map((tag) => (
                  <Button
                    key={tag}
                    aria-label={`Remove ${tag}`}
                    onClick={() =>
                      onChange(list.filter((item) => item !== tag))
                    }
                  >
                    {tag}
                    <X />
                  </Button>
                ))}
              </div>
            )}
            <Input
              id={id}
              aria-invalid={isInvalid}
              placeholder="Type and press Enter"
              className={inputClassName}
              onKeyDown={(event) => {
                if (event.key === "Enter") addTag(event.currentTarget);
              }}
              onBlur={(event) => addTag(event.currentTarget)}
            />
          </>
        );
      }
      case "file":
        return (
          <label
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-xl border border-dashed p-3 has-focus-visible:border-ring",
              isInvalid && "border-destructive",
            )}
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              {text ? (
                <Check className="size-4" />
              ) : (
                <Camera className="size-4" />
              )}
            </span>
            <span className="min-w-0 flex-1 text-sm">
              <span className="block truncate font-semibold">
                {text || "Take a photo or choose a file"}
              </span>
              <span className="block text-xs text-muted-foreground">
                {field.accept}, up to {field.maxMb} MB
              </span>
            </span>
            {!text && (
              <Button
                variant="link"
                size="sm"
                onClick={(event) => {
                  event.preventDefault();
                  onChange(`${field.key}-sample.pdf`);
                }}
              >
                Use sample
              </Button>
            )}
            <input
              id={id}
              type="file"
              className="sr-only"
              onChange={({ target }) => onChange(target.files?.[0]?.name ?? "")}
            />
          </label>
        );
      case "textarea":
        return (
          <Textarea
            {...inputProps}
            onChange={({ target }) => onChange(target.value)}
          />
        );
      default:
        return (
          <Input
            {...inputProps}
            type={type}
            min={field.min || undefined}
            max={field.max || undefined}
            className={inputClassName}
            onChange={({ target }) => onChange(target.value)}
          />
        );
    }
  }

  const error = isInvalid && (
    <p role="alert" className="text-sm text-destructive">
      Answer this to continue
    </p>
  );
  const hint = help && <p className="text-sm text-muted-foreground">{help}</p>;

  if (type === "toggle") {
    return (
      <div className="flex flex-col gap-1">
        <div className="flex items-start justify-between gap-4">
          <label htmlFor={id} className="text-sm font-medium">
            {label}
            {star}
          </label>
          <Switch
            id={id}
            checked={value === true}
            aria-invalid={isInvalid}
            onCheckedChange={onChange}
          />
        </div>
        {hint}
        {error}
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-2">
      {["seg", "chips", "slot"].includes(type) ? (
        <p className="text-sm font-medium">
          {label}
          {star}
        </p>
      ) : (
        <label htmlFor={id} className="text-sm font-medium">
          {label}
          {star}
        </label>
      )}
      {renderInput()}
      {hint}
      {error}
    </div>
  );
}
