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

export default function DataTable<TData extends { id: number }>({
  data,
  columns,
  searchLabel,
  filters,
  apiSearch,
  apiPages,
  emptyMessage = "No results found.",
  selectionActions,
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
