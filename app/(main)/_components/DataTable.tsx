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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import Pager from "./Pager";
import SearchInput from "./SearchInput";

export const PAGE_SIZE = 10;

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

// The row buttons stay in view while a wide table scrolls.
const getPinnedClass = (columnId: string) =>
  columnId === "actions" && "sticky right-0 bg-card";

export default function DataTable<TData extends { id: number }>({
  data,
  columns,
  searchLabel,
  filters,
  apiSearch,
  apiPages,
  emptyMessage = "No results found.",
  selectionActions,
  onRowClick,
}: {
  data: TData[];
  columns: DataTableColumn<TData>[];
  searchLabel: string;
  filters?: ReactNode;
  apiSearch?: { value: string; onChange: (value: string) => void };
  apiPages?: {
    pageIndex: number;
    count: number;
    onChange: (pageIndex: number) => void;
  };
  emptyMessage?: string;
  selectionActions?: (selected: TData[]) => ReactNode;
  onRowClick?: (row: TData) => void;
}) {
  const table = useTable({
    features,
    data,
    columns,
    getRowId: (row) => String(row.id),
    globalFilterFn: "includesString",
    initialState: { pagination: { pageIndex: 0, pageSize: PAGE_SIZE } },
    ...(apiPages && {
      manualPagination: true,
      rowCount: apiPages.count,
      state: {
        pagination: { pageIndex: apiPages.pageIndex, pageSize: PAGE_SIZE },
      },
    }),
  });
  const { rows } = table.getRowModel();
  const total = apiPages?.count ?? table.getFilteredRowModel().rows.length;
  const { pageIndex } = table.state.pagination;
  const selected = table.getSelectedRowModel().rows.map((row) => row.original);
  const search = apiSearch ?? {
    value: table.state.globalFilter ?? "",
    onChange: table.setGlobalFilter,
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput label={searchLabel} {...search} />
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
                  <TableHead
                    key={header.id}
                    className={cn("px-3", getPinnedClass(header.column.id))}
                  >
                    <table.FlexRender header={header} />
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow
                key={row.id}
                className={onRowClick && "cursor-pointer"}
                onClick={
                  onRowClick &&
                  ((event) => {
                    const target = event.target as Element;
                    // Clicks in a drawer opened from the row bubble up here too.
                    if (
                      event.currentTarget.contains(target) &&
                      !target.closest("a, button, input")
                    ) {
                      onRowClick(row.original);
                    }
                  })
                }
              >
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
                  <TableCell
                    key={cell.id}
                    className={cn("px-3", getPinnedClass(cell.column.id))}
                  >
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
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <Pager
        pageIndex={pageIndex}
        pageCount={table.getPageCount()}
        onChange={apiPages?.onChange ?? table.setPageIndex}
      />
    </div>
  );
}
