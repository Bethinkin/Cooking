import { useEffect, useMemo, useRef, useState } from "react";
import { ingredientImage, listIngredients } from "../api/mealdb";
import type { IngredientOption } from "../types";
import { PlusIcon, XIcon } from "./icons";

interface Props {
  items: string[];
  onAdd: (name: string) => void;
  onRemove: (name: string) => void;
}

export function IngredientInput({ items, onAdd, onRemove }: Props) {
  const [query, setQuery] = useState("");
  const [catalog, setCatalog] = useState<IngredientOption[]>([]);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  // Load the ingredient catalog once for autocomplete. Fails silently offline —
  // free typing still works.
  useEffect(() => {
    let active = true;
    listIngredients()
      .then((list) => active && setCatalog(list))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const have = new Set(items.map((i) => i.toLowerCase()));
    return catalog
      .filter(
        (c) => c.name.toLowerCase().includes(q) && !have.has(c.name.toLowerCase()),
      )
      .slice(0, 8);
  }, [query, catalog, items]);

  function add(name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (!items.some((i) => i.toLowerCase() === trimmed.toLowerCase())) {
      onAdd(trimmed);
    }
    setQuery("");
    setOpen(false);
  }

  return (
    <div ref={boxRef} className="relative">
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        What&apos;s in your kitchen?
      </label>

      <div className="flex flex-wrap items-center gap-2 rounded-xl2 border border-slate-200 bg-white p-2.5 focus-within:border-sage-600">
        {items.map((item) => (
          <span key={item} className="chip">
            <img
              src={ingredientImage(item)}
              alt=""
              className="h-5 w-5 rounded-full object-cover"
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
            {item}
            <button
              type="button"
              onClick={() => onRemove(item)}
              className="ml-0.5 text-sage-700/70 hover:text-sage-700"
              aria-label={`Remove ${item}`}
            >
              <XIcon width={14} height={14} />
            </button>
          </span>
        ))}

        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(suggestions[0]?.name ?? query);
            }
          }}
          placeholder={items.length ? "Add another…" : "e.g. chicken, rice, onion"}
          className="min-w-[8rem] flex-1 bg-transparent px-1.5 py-1 text-sm outline-none"
        />
      </div>

      {open && suggestions.length > 0 && (
        <ul className="absolute z-30 mt-1 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-soft">
          {suggestions.map((s) => (
            <li key={s.name}>
              <button
                type="button"
                onClick={() => add(s.name)}
                className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm hover:bg-sage-50"
              >
                <img
                  src={ingredientImage(s.name)}
                  alt=""
                  className="h-6 w-6 rounded-full object-cover"
                  onError={(e) => (e.currentTarget.style.visibility = "hidden")}
                />
                <span className="font-medium text-slate-700">{s.name}</span>
                <PlusIcon width={14} height={14} className="ml-auto text-slate-400" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
