import { Link, useLocation } from "react-router-dom";
import { ChefIcon, HeartIcon } from "./icons";

export function Header({ favoriteCount }: { favoriteCount: number }) {
  const { pathname } = useLocation();
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/60 bg-cream/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-600 text-white">
            <ChefIcon width={20} height={20} />
          </span>
          <div className="leading-tight">
            <p className="text-base font-bold text-slate-900">What&apos;s for Dinner</p>
            <p className="text-xs text-slate-500">Cook with what you have</p>
          </div>
        </Link>

        {pathname !== "/" && (
          <Link to="/" className="btn-ghost">
            New search
          </Link>
        )}
        {pathname === "/" && favoriteCount > 0 && (
          <span className="chip">
            <HeartIcon width={16} height={16} filled className="text-rose-500" />
            {favoriteCount} saved
          </span>
        )}
      </div>
    </header>
  );
}
