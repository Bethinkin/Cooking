import { useCallback, useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import { Header } from "./components/Header";
import { PlanPage } from "./pages/PlanPage";
import { RecipePage } from "./pages/RecipePage";
import { useProfile } from "./hooks/useProfile";
import { useFavorites } from "./hooks/useFavorites";
import { loadPantry, savePantry } from "./lib/storage";

export default function App() {
  const profile = useProfile();
  const favorites = useFavorites();
  const [pantry, setPantry] = useState<string[]>(() => loadPantry());

  useEffect(() => {
    savePantry(pantry);
  }, [pantry]);

  const addIngredient = useCallback((name: string) => {
    setPantry((cur) =>
      cur.some((i) => i.toLowerCase() === name.toLowerCase()) ? cur : [...cur, name],
    );
  }, []);

  const removeIngredient = useCallback((name: string) => {
    setPantry((cur) => cur.filter((i) => i !== name));
  }, []);

  return (
    <div className="min-h-full">
      <Header favoriteCount={favorites.favorites.length} />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <Routes>
          <Route
            path="/"
            element={
              <PlanPage
                pantry={pantry}
                onAddIngredient={addIngredient}
                onRemoveIngredient={removeIngredient}
                profile={profile}
                favorites={favorites}
              />
            }
          />
          <Route
            path="/recipe/:id"
            element={<RecipePage pantry={pantry} favorites={favorites} />}
          />
        </Routes>
      </main>
      <footer className="mx-auto max-w-6xl px-4 pb-10 pt-4 text-center text-xs text-slate-400 sm:px-6">
        Recipe data from{" "}
        <a
          href="https://www.themealdb.com"
          className="underline hover:text-slate-600"
          target="_blank"
          rel="noreferrer"
        >
          TheMealDB
        </a>
        . Prep time & difficulty are estimates.
      </footer>
    </div>
  );
}
