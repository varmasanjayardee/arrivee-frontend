"use client";

import { useQuery } from "@tanstack/react-query";
import ListPage from "@/app/(main)/_components/ListPage";
import { CardsSkeleton } from "@/app/(main)/_components/Skeletons";
import { useAuthContext } from "@/context/auth-provider";
import { brandingQueryFn, campusesQueryFn } from "@/lib/api";
import CampusBrands from "./CampusBrands";
import SchoolBrandForm from "./SchoolBrandForm";

export default function Branding() {
  const { data: auth } = useAuthContext();
  const query = useQuery({ queryKey: ["branding"], queryFn: brandingQueryFn });
  const campusesQuery = useQuery({
    queryKey: ["campuses"],
    queryFn: campusesQueryFn,
  });
  const schoolName = auth?.school?.name ?? "";

  return (
    <ListPage
      title="Branding and portal"
      query={query}
      skeleton={<CardsSkeleton />}
    >
      {(branding) => (
        <div className="flex flex-col gap-6">
          <p className="max-w-prose text-sm text-muted-foreground">
            How the family portal and emails look, and the address families
            open. A campus can have its own look, and anything it leaves blank
            uses the school&apos;s.
          </p>
          <SchoolBrandForm
            branding={branding}
            schoolName={schoolName}
            campusNames={campusesQuery.data?.map(({ name }) => name) ?? []}
          />
          <CampusBrands
            branding={branding}
            schoolName={schoolName}
            campusesQuery={campusesQuery}
          />
        </div>
      )}
    </ListPage>
  );
}
