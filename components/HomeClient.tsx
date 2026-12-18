"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Recipe } from "@/lib/types";
import { requestPin } from "./pin";

export default function HomeClient({ recipes }: { recipes: Recipe[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("הכל");
  const router = useRouter();

  const categories = useMemo(
    () => ["הכל", ...Array.from(new Set(recipes.map((r) => r.category)))],
    [recipes]
  );

  const filtered = recipes.filter((r) => {
    if (category !== "הכל" && r.category !== category) return false;
    if (!query.trim()) return true;
    const haystack = [
      r.title,
      r.category,
      ...r.ingredients.flatMap((s) => s.items),
    ].join(" ");
    return haystack.includes(query.trim());
  });

  async function addRecipe() {
    const pin = await requestPin();
    if (pin) router.push("/edit/new");
  }

  return (
    <main className="container">
      <header className="hero">
        <h1>📖 מחברת המתכונים המשפחתית</h1>
        <p>מתכונים ישנים בכתב יד, מועתקים לאט לאט לאתר.</p>
      </header>

      <div className="toolbar">
        <input
          type="search"
          placeholder="חיפוש לפי שם או מצרך…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="חיפוש מתכונים"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="סינון לפי קטגוריה"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button className="btn secondary" onClick={addRecipe}>
          ➕ מתכון חדש
        </button>
      </div>

      {filtered.length === 0 ? (
        <p className="empty">לא נמצאו מתכונים.</p>
      ) : (
        <div className="grid">
          {filtered.map((r) => (
            <Link key={r.id} href={`/recipe/${r.id}`} className="card">
              <div className="card-top">
                <span className="category">{r.category}</span>
                <span className={`badge ${r.status}`}>
                  {r.status === "approved" ? "מאושר" : "טיוטה ממתינה לאישור"}
                </span>
              </div>
              <h2>{r.title}</h2>
              <p className="card-meta">
                {r.ingredients.reduce((n, s) => n + s.items.length, 0)} מצרכים ·{" "}
                {r.steps.length} שלבי הכנה
              </p>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
