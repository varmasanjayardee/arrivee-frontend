"use client";

import {
  columnFilteringFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  tableFeatures,
  useTable,
  type ColumnDef,
} from "@tanstack/react-table";
import type { ReactNode } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const features = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns: { includesString: filterFn_includesString },
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowSelectionFeature,
});

export type DataTableColumn<TData extends { id: number }> = ColumnDef<
  typeof features,
  TData
>;

export default function DataTable<TData extends { id: number }>({
  data,
  columns,
  searchLabel,
  filters,
  apiSearch,
  selectionActions,
}: {
  data: TData[];
  columns: DataTableColumn<TData>[];
  searchLabel: string;
  filters?: ReactNode;
  apiSearch?: { value: string; onChange: (value: string) => void };
  selectionActions?: (selected: TData[]) => ReactNode;
}) {
  const table = useTable({
    features,
    data,
    columns,
    getRowId: (row) => String(row.id),
    globalFilterFn: "includesString",
    initialState: { pagination: { pageIndex: 0, pageSize: 10 } },
  });
  const { rows } = table.getRowModel();
  const total = table.getFilteredRowModel().rows.length;
  const selected = table.getSelectedRowModel().rows.map((row) => row.original);
  const search = apiSearch ?? {
    value: table.state.globalFilter ?? "",
    onChange: table.setGlobalFilter,
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label={searchLabel}
            placeholder={searchLabel}
            className="pl-9"
            value={search.value}
            onChange={(event) => search.onChange(event.target.value)}
          />
        </div>
        {filters}
        {selected.length > 0 && selectionActions?.(selected)}
        <p role="status" className="ml-auto text-sm text-muted-foreground">
          {total} {total === 1 ? "result" : "results"}
        </p>
      </div>
      <div className="overflow-hidden rounded-xl border bg-card">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {selectionActions && (
                  <TableHead className="w-8 px-3">
                    <input
                      type="checkbox"
                      aria-label="Select every row on this page"
                      className="block size-4 accent-primary"
                      checked={table.getIsAllPageRowsSelected()}
                      onChange={table.getToggleAllPageRowsSelectedHandler()}
                    />
                  </TableHead>
                )}
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="px-3">
                    <table.FlexRender header={header} />
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                {selectionActions && (
                  <TableCell className="px-3">
                    <input
                      type="checkbox"
                      aria-label="Select this row"
                      className="block size-4 accent-primary"
                      checked={row.getIsSelected()}
                      onChange={row.getToggleSelectedHandler()}
                    />
                  </TableCell>
                )}
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id} className="px-3">
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={columns.length + (selectionActions ? 1 : 0)}
                  className="h-24 text-center text-muted-foreground"
                >
                  No results found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {table.getPageCount() > 1 && (
        <nav
          aria-label="Pages"
          className="flex items-center justify-end gap-2 text-sm"
        >
          <span className="mr-2 text-muted-foreground">
            Page {table.state.pagination.pageIndex + 1} of{" "}
            {table.getPageCount()}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            Next
          </Button>
        </nav>
      )}
    </div>
  );
}
