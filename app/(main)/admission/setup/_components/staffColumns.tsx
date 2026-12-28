import Image from "next/image";
import { UserRound } from "lucide-react";
import type { DataTableColumn } from "@/app/(main)/_components/DataTable";
import type { StaffKind, StaffType } from "@/lib/types";
import StaffActions from "./StaffActions";
import { COUNSELLOR_TYPES, getStaffName } from "./staff";

const nameColumn: DataTableColumn<StaffType> = {
  id: "name",
  header: "Name",
  cell: ({ row: { original: staff } }) => (
    <div className="flex items-center gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-muted text-muted-foreground">
        {staff.photo ? (
          <Image
            src={staff.photo}
            alt=""
            width={36}
            height={36}
            unoptimized
            className="size-full object-cover"
          />
        ) : (
          <UserRound className="size-4" />
        )}
      </div>
      <div className="max-w-60 min-w-0">
        <p
          className="truncate text-sm font-semibold"
          title={getStaffName(staff)}
        >
          {getStaffName(staff)}
        </p>
        {staff.employee_id && (
          <p className="truncate text-xs text-muted-foreground">
            ID {staff.employee_id}
          </p>
        )}
      </div>
    </div>
  ),
};

const typeColumn: DataTableColumn<StaffType> = {
  id: "type",
  header: "Type",
  cell: ({ row }) =>
    COUNSELLOR_TYPES.find(
      ({ value }) => value === String(row.original.staff_type),
    )?.label ?? "Not set",
};

const gateColumn: DataTableColumn<StaffType> = {
  id: "gate",
  header: "Gate",
  cell: ({ row }) => row.original.gate_name || "No gate",
};

const sharedColumns: DataTableColumn<StaffType>[] = [
  {
    id: "campus",
    header: "Campus",
    cell: ({ row }) => row.original.campus_name,
  },
  {
    id: "contact",
    header: "Contact",
    cell: ({ row: { original: staff } }) => (
      <div className="max-w-60">
        <p className="truncate" title={staff.email}>
          {staff.email}
        </p>
        <p className="text-xs text-muted-foreground">{staff.phone_number}</p>
      </div>
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => <StaffActions staff={row.original} />,
  },
];

export const staffColumns: Record<StaffKind, DataTableColumn<StaffType>[]> = {
  counsellor: [nameColumn, typeColumn, ...sharedColumns],
  guard: [nameColumn, gateColumn, ...sharedColumns],
  reception: [nameColumn, ...sharedColumns],
  finance: [nameColumn, ...sharedColumns],
};
