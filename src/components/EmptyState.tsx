import type { ReactNode } from "react";
import { ChefIcon } from "./icons";

export function EmptyState({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center px-6 py-16 text-center">
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-100 text-sage-600">
        <ChefIcon width={28} height={28} />
      </span>
      <h3 className="text-lg font-bold text-slate-900">{title}</h3>
      {children && <div className="mt-1.5 max-w-md text-sm text-slate-500">{children}</div>}
    </div>
  );
}
