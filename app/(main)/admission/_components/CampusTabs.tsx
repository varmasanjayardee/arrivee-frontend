import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import SegmentedControl from "@/app/(main)/_components/SegmentedControl";
import { useCampus } from "@/hooks/use-campus";
import { campusesQueryFn } from "@/lib/api";

export default function CampusTabs() {
  const router = useRouter();
  const pathname = usePathname();
  const campus = useCampus();
  const { data } = useQuery({
    queryKey: ["campuses"],
    queryFn: campusesQueryFn,
    staleTime: 5 * 60 * 1000,
  });

  if (!data) return null;
  if (data.length < 2) {
    return <p className="truncate text-sm font-semibold">{data[0]?.name}</p>;
  }
  return (
    <SegmentedControl
      label="Campus"
      value={campus}
      onChange={(id) =>
        router.replace(id ? `${pathname}?campus=${id}` : pathname)
      }
      options={[
        { value: "", label: "All campuses" },
        ...data.map(({ id, name }) => ({ value: String(id), label: name })),
      ]}
    />
  );
}
