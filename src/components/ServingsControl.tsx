import type { UnitSystem } from "../lib/measures";
import { MinusIcon, PlusIcon } from "./icons";

interface Props {
  servings: number;
  onServings: (n: number) => void;
  system: UnitSystem;
  onSystem: (s: UnitSystem) => void;
}

export function ServingsControl({ servings, onServings, system, onSystem }: Props) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="inline-flex rounded-full bg-slate-100 p-1 text-sm font-semibold">
        <button
          type="button"
          onClick={() => onSystem("metric")}
          className={
            "rounded-full px-4 py-1.5 transition " +
            (system === "metric" ? "bg-sage-600 text-white" : "text-slate-500")
          }
        >
          Metric
        </button>
        <button
          type="button"
          onClick={() => onSystem("us")}
          className={
            "rounded-full px-4 py-1.5 transition " +
            (system === "us" ? "bg-sage-600 text-white" : "text-slate-500")
          }
        >
          US
        </button>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-sage-700">
          {servings} serving{servings > 1 ? "s" : ""}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Fewer servings"
            onClick={() => onServings(Math.max(1, servings - 1))}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <MinusIcon width={16} height={16} />
          </button>
          <button
            type="button"
            aria-label="More servings"
            onClick={() => onServings(servings + 1)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <PlusIcon width={16} height={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
