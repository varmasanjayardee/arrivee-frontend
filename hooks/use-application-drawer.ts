import { useSearchParams } from "next/navigation";

// The open child stays in the address, so a reload or a shared link opens the same drawer.
export function useApplicationDrawer() {
  const params = useSearchParams();

  function replaceParams(change: (next: URLSearchParams) => void) {
    const next = new URLSearchParams(params);
    change(next);
    window.history.replaceState(
      null,
      "",
      next.size > 0 ? `?${next}` : window.location.pathname,
    );
  }

  return {
    familyId: Number(params.get("family")),
    childId: Number(params.get("child")),
    open: (familyId: number, childId: number) =>
      replaceParams((next) => {
        next.set("family", String(familyId));
        next.set("child", String(childId));
      }),
    close: () =>
      replaceParams((next) => {
        next.delete("family");
        next.delete("child");
      }),
  };
}
