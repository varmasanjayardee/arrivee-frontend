import type { ReactNode } from "react";

export default function AuthHeading({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight text-balance md:text-[2.875rem] md:leading-tight">
        {title}
      </h1>
      {children && (
        <p className="mt-3 max-w-[26em] text-muted-foreground">{children}</p>
      )}
    </>
  );
}
