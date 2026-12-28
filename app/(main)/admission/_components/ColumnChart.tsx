import { useState } from "react";
import { getPercent } from "./format";
import Section from "./Section";

type Column = { key: string; label: string; value: number; text: string };

export default function ColumnChart({
  title,
  summary,
  columns,
}: {
  title: string;
  summary: string;
  columns: Column[];
}) {
  const [activeKey, setActiveKey] = useState<string>();
  const active = columns.find(({ key }) => key === activeKey);
  const max = Math.max(...columns.map(({ value }) => value));
  const last = columns.length - 1;
  const labelled = last < 4 ? [0, 1, 2, 3] : [0, Math.round(last / 2), last];

  return (
    <Section
      title={title}
      description={active ? `${active.label}: ${active.text}` : summary}
    >
      <div>
        <ul
          className="flex h-44 items-stretch border-b"
          onPointerLeave={() => setActiveKey(undefined)}
        >
          {columns.map(({ key, label, value, text }) => (
            <li
              key={key}
              onPointerEnter={() => setActiveKey(key)}
              onPointerDown={() => setActiveKey(key)}
              className="group flex min-w-0 flex-1 items-end justify-center px-px"
            >
              <span className="sr-only">
                {label}: {text}
              </span>
              <span
                aria-hidden
                className="w-full max-w-8 rounded-t bg-highlight transition-opacity group-hover:opacity-70"
                style={{
                  height: getPercent(value, max),
                  minHeight: value ? 3 : 0,
                }}
              />
            </li>
          ))}
        </ul>
        <div aria-hidden className="mt-2 flex text-xs text-muted-foreground">
          {columns.map(({ key, label }, index) => (
            <span
              key={key}
              className="flex min-w-0 flex-1 justify-center whitespace-nowrap"
            >
              {labelled.includes(index) && label}
            </span>
          ))}
        </div>
      </div>
    </Section>
  );
}
