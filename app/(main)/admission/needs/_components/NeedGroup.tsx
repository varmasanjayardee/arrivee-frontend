import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { NeedGroupType } from "@/lib/types";
import Section from "../../_components/Section";
import { formatCount } from "../../_components/format";
import NeedRow from "./NeedRow";

const SHOWN = 6;

export default function NeedGroup({
  group: { title, items },
  canEmail,
}: {
  group: NeedGroupType;
  canEmail: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Section title={title} description={formatCount(items.length, "item")}>
      <ul className="divide-y">
        {(isOpen ? items : items.slice(0, SHOWN)).map((item, index) => (
          <NeedRow
            key={`${item.application}-${index}`}
            item={item}
            canEmail={canEmail}
          />
        ))}
      </ul>
      {items.length > SHOWN && (
        <Button
          variant="outline"
          className="self-start"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? "Show fewer" : `Show all ${items.length}`}
        </Button>
      )}
    </Section>
  );
}
