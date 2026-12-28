import Image from "next/image";
import { Building2, ExternalLink } from "lucide-react";
import type { DataTableColumn } from "@/app/(main)/_components/DataTable";
import type { CampusType } from "@/lib/types";
import CampusActions from "./CampusActions";

function getMissingDetails(campus: CampusType) {
  return [
    !campus.logo && "logo",
    !campus.photo && "photo",
    !campus.address && "address",
    !campus.latitude && "map pin",
    !campus.vr_link && "virtual tour",
  ].filter(Boolean);
}

function Dash() {
  return <span className="text-muted-foreground">—</span>;
}

function TableLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 underline underline-offset-4"
    >
      {children}
      <ExternalLink className="size-3.5" />
    </a>
  );
}

export const columns: DataTableColumn<CampusType>[] = [
  {
    id: "campus",
    header: "Campus",
    accessorFn: (campus) => `${campus.name} ${campus.address}`,
    cell: ({ row: { original: campus } }) => (
      <div className="flex items-center gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted text-muted-foreground">
          {campus.logo ? (
            <Image
              src={campus.logo}
              alt=""
              width={36}
              height={36}
              unoptimized
              className="size-full object-contain"
            />
          ) : (
            <Building2 className="size-4" />
          )}
        </div>
        <div className="max-w-72 min-w-0">
          <p className="truncate text-sm font-semibold" title={campus.name}>
            {campus.name}
          </p>
          <p
            className="truncate text-xs text-muted-foreground"
            title={campus.address}
          >
            {campus.address || "No address added"}
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "photo",
    header: "Photo",
    cell: ({ row: { original: campus } }) =>
      campus.photo ? (
        <Image
          src={campus.photo}
          alt={`${campus.name} photo`}
          width={56}
          height={36}
          unoptimized
          className="h-9 w-14 rounded-md border object-cover"
        />
      ) : (
        <Dash />
      ),
  },
  {
    id: "location",
    header: "Location",
    cell: ({ row: { original: campus } }) =>
      campus.latitude && campus.longitude ? (
        <TableLink
          href={`https://www.google.com/maps?q=${campus.latitude},${campus.longitude}`}
        >
          Map
        </TableLink>
      ) : (
        <Dash />
      ),
  },
  {
    id: "tour",
    header: "Virtual tour",
    cell: ({ row: { original: campus } }) =>
      campus.vr_link ? (
        <TableLink href={campus.vr_link}>Open</TableLink>
      ) : (
        <Dash />
      ),
  },
  {
    id: "details",
    header: "Family details",
    cell: ({ row: { original: campus } }) => {
      const missing = getMissingDetails(campus);
      return missing.length > 0 ? (
        <p className="w-44 text-xs whitespace-normal text-muted-foreground">
          Missing {missing.join(", ")}
        </p>
      ) : (
        "Complete"
      );
    },
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row, table }) => (
      <CampusActions
        campus={row.original}
        canDelete={table.options.data.length > 1}
      />
    ),
  },
];
