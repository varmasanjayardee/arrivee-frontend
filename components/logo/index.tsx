import Link from "next/link";

export default function Logo({ url = "/" }: { url?: string }) {
  return (
    <Link href={url} className="text-xl font-bold">
      Arrivee
    </Link>
  );
}
