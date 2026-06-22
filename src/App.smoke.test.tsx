// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

// The app calls TheMealDB on mount (suggestions). Stub fetch so the render is
// deterministic and offline — we only care that the tree mounts without throwing.
beforeEach(() => {
  cleanup();
  localStorage.clear();
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({
      ok: true,
      json: async () => ({ meals: null }),
    })) as unknown as typeof fetch,
  );
});

describe("App renders (no blank screen)", () => {
  it("mounts the home page with the title and CTA", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getAllByText(/What's for Dinner/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Find dinner ideas/i)).toBeInTheDocument();
    expect(screen.getByText(/Diet & restrictions/i)).toBeInTheDocument();
  });

  it("renders a recipe route without crashing", () => {
    render(
      <MemoryRouter initialEntries={["/recipe/52772"]}>
        <App />
      </MemoryRouter>,
    );
    // Either the spinner or the not-found state — just must not throw.
    expect(document.body.textContent).toBeTruthy();
  });
});
