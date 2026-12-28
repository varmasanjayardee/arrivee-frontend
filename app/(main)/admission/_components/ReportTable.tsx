import type { ReactNode } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export type ReportRow = {
  key: string;
  cells: ReactNode[];
  isHeading?: boolean;
};

export default function ReportTable({
  head,
  rows,
  isText = false,
}: {
  head: ReactNode[];
  rows: ReportRow[];
  isText?: boolean;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {head.map((cell, index) => (
            <TableHead
              key={index}
              className={cn(index > 0 && !isText && "text-right")}
            >
              {cell}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow
            key={row.key}
            className={cn(row.isHeading && "bg-muted/60 text-sm font-semibold")}
          >
            {row.cells.map((cell, index) => (
              <TableCell
                key={index}
                className={cn(
                  "tabular-nums",
                  index === 0 && "text-sm font-semibold",
                  index > 0 && !isText && "text-right",
                  cell === 0 && "text-muted-foreground",
                )}
              >
                {cell}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
