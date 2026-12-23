"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import FormSheet from "@/app/(main)/_components/FormSheet";
import ListPage from "@/app/(main)/_components/ListPage";
import { CardsSkeleton } from "@/app/(main)/_components/Skeletons";
import Pager from "@/app/(main)/_components/Pager";
import SearchInput from "@/app/(main)/_components/SearchInput";
import { useCampus, useCampusHref } from "@/hooks/use-campus";
import { useDebounce } from "@/hooks/use-debounce";
import { usePagedQuery } from "@/hooks/use-paged-query";
import { familyCardsQueryFn } from "@/lib/api";
import LeadForm from "../../leads/_components/LeadForm";
import FamilyCard from "./FamilyCard";

const CARDS_PER_PAGE = 12;

export default function Families() {
  const router = useRouter();
  const campus = useCampus();
  const getHref = useCampusHref();
  const [search, setSearch] = useState("");
  const q = useDebounce(search.trim());
  const filters = { campus: campus || undefined, q: q || undefined };
  const { query, pages } = usePagedQuery(
    ["admissions", "family-cards", filters],
    (page) => familyCardsQueryFn(filters, page, CARDS_PER_PAGE),
  );

  return (
    <ListPage
      skeleton={<CardsSkeleton />}
      title="Families"
      description="Every family with a child applying or joined. Open a card to see the parents, each child, the journey step by step, payments and the visit."
      action={
        <FormSheet
          label="lead"
          description="A walk-in, a call or a message. You can add their child next."
        >
          {() => (
            <LeadForm
              onSaved={(id) =>
                router.push(getHref(`/admission/families/${id}`))
              }
            />
          )}
        </FormSheet>
      }
      query={query}
    >
      {({ count, children_total, results }) => (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              label="Search parent, child, phone or locality"
              value={search}
              onChange={setSearch}
            />
            <p role="status" className="ml-auto text-sm text-muted-foreground">
              {count} {count === 1 ? "family" : "families"}, {children_total}{" "}
              {children_total === 1 ? "child" : "children"}
            </p>
          </div>
          {count === 0 && (
            <p className="rounded-xl border bg-card px-4 py-12 text-center text-sm text-muted-foreground">
              {q
                ? "No family matches this search."
                : "No families yet. A family shows here once a child is added. Until then it is under Leads."}
            </p>
          )}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {results.map((family) => (
              <FamilyCard key={family.id} family={family} />
            ))}
          </div>
          <Pager
            pageIndex={pages.pageIndex}
            pageCount={Math.ceil(pages.count / CARDS_PER_PAGE)}
            onChange={pages.onChange}
          />
        </div>
      )}
    </ListPage>
  );
}
