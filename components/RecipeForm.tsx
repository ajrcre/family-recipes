"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Recipe } from "@/lib/types";
import {
  ingredientsToText,
  textToIngredients,
  linesToText,
  textToLines,
} from "@/lib/format";
import { requestPin, saveRecipes } from "./pin";

const blank: Recipe = {
  id: "",
  title: "",
  category: "עיקריות",
  status: "draft",
  image: null,
  ingredients: [{ section: "מצרכים", items: [] }],
  steps: [],
  notes: "",
};

export default function RecipeForm({ id }: { id: string }) {
  const isNew = id === "new";
  const router = useRouter();
  const [all, setAll] = useState<Recipe[] | null>(null);
  const [form, setForm] = useState<Recipe>(blank);
  const [ingredientsText, setIngredientsText] = useState("");
  const [stepsText, setStepsText] = useState("");
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const pin = await requestPin();
      if (!pin) {
        router.push("/");
        return;
      }
      const res = await fetch("/api/recipes");
      const data = await res.json();
      const recipes: Recipe[] = data.recipes || [];
      setAll(recipes);
      if (!isNew) {
        const found = recipes.find((r) => r.id === id);
        if (!found) {
          window.alert("המתכון לא נמצא.");
          router.push("/");
          return;
        }
        setForm(found);
        setIngredientsText(ingredientsToText(found.ingredients));
        setStepsText(linesToText(found.steps));
      }
      setReady(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!ready || !all) return <main className="container"><p>טוען…</p></main>;

  function buildRecipe(): Recipe {
    const newId =
      form.id ||
      `recipe-${Date.now().toString(36)}`;
    return {
      ...form,
      id: newId,
      title: form.title.trim() || "מתכון ללא שם",
      ingredients: textToIngredients(ingredientsText),
      steps: textToLines(stepsText),
    };
  }

  async function onSave() {
    setSaving(true);
    const recipe = buildRecipe();
    const next = isNew
      ? [...all!, recipe]
      : all!.map((r) => (r.id === id ? recipe : r));
    const ok = await saveRecipes(next);
    setSaving(false);
    if (ok) router.push(`/recipe/${recipe.id}`);
  }

  async function onDelete() {
    if (!window.confirm(`למחוק את "${form.title}"? אי אפשר לבטל.`)) return;
    setSaving(true);
    const ok = await saveRecipes(all!.filter((r) => r.id !== id));
    setSaving(false);
    if (ok) router.push("/");
  }

  return (
    <main className="container narrow">
      <Link href={isNew ? "/" : `/recipe/${id}`} className="back">
        ← חזרה
      </Link>
      <h1>{isNew ? "מתכון חדש" : "עריכת מתכון"}</h1>

      <label>
        שם המתכון
        <input
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
      </label>

      <div className="row">
        <label>
          קטגוריה
          <input
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            placeholder="עיקריות / קינוחים / מרקים…"
          />
        </label>
        <label>
          סטטוס
          <select
            value={form.status}
            onChange={(e) =>
              setForm({ ...form, status: e.target.value as Recipe["status"] })
            }
          >
            <option value="draft">טיוטה ממתינה לאישור</option>
            <option value="approved">מאושר</option>
          </select>
        </label>
      </div>

      <label>
        מצרכים (שורה לכל מצרך; כותרת חלק מתחילה ב־##, למשל ## לרוטב)
        <textarea
          rows={14}
          value={ingredientsText}
          onChange={(e) => setIngredientsText(e.target.value)}
        />
      </label>

      <label>
        אופן ההכנה (שורה לכל שלב)
        <textarea
          rows={8}
          value={stepsText}
          onChange={(e) => setStepsText(e.target.value)}
        />
      </label>

      <label>
        הערות
        <textarea
          rows={3}
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
        />
      </label>

      <label>
        קישור לצילום העמוד המקורי (אופציונלי)
        <input
          value={form.image || ""}
          onChange={(e) =>
            setForm({ ...form, image: e.target.value.trim() || null })
          }
          placeholder="/scans/meatballs.jpg"
          dir="ltr"
        />
      </label>

      <div className="actions">
        <button className="btn" onClick={onSave} disabled={saving}>
          {saving ? "שומר…" : "💾 שמירה"}
        </button>
        {!isNew && (
          <button className="btn danger" onClick={onDelete} disabled={saving}>
            🗑 מחיקת מתכון
          </button>
        )}
      </div>
    </main>
  );
}
