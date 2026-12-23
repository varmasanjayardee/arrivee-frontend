import type { FeeItemType } from "@/lib/types";

type FeeAmount = Pick<FeeItemType, "amount" | "frequency" | "is_optional">;

export function getYearlyAmount(item: FeeAmount, termsPerYear: number) {
  const timesPerYear =
    { monthly: 12, term: termsPerYear }[item.frequency] ?? 1;
  return (Number(item.amount) || 0) * timesPerYear;
}

export function getTotal(items: FeeAmount[], termsPerYear: number) {
  return items
    .filter((item) => !item.is_optional)
    .reduce((total, item) => total + getYearlyAmount(item, termsPerYear), 0);
}

export function formatRupees(amount: number) {
  return amount.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    trailingZeroDisplay: "stripIfInteger",
  });
}
