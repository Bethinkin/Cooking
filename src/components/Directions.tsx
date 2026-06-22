import { parseSteps } from "../lib/normalize";

export function Directions({ instructions }: { instructions: string }) {
  const steps = parseSteps(instructions);
  if (steps.length === 0) {
    return <p className="text-sm text-slate-500">No directions provided.</p>;
  }
  return (
    <ol className="space-y-5">
      {steps.map((step, i) => (
        <li key={i} className="flex gap-4">
          <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-sage-100 text-sm font-bold text-sage-700">
            {i + 1}
          </span>
          <p className="pt-1 text-[15px] leading-relaxed text-slate-600">{step}</p>
        </li>
      ))}
    </ol>
  );
}
