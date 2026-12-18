"use client";

const KEY = "family-recipes-pin";

export function getStoredPin(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(KEY);
}

export async function requestPin(): Promise<string | null> {
  const stored = getStoredPin();
  if (stored) return stored;
  const pin = window.prompt("הזן קוד עריכה:");
  if (!pin) return null;
  const res = await fetch("/api/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pin }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    window.alert(data.error || "קוד שגוי.");
    return null;
  }
  sessionStorage.setItem(KEY, pin);
  return pin;
}

export async function saveRecipes(recipes: unknown): Promise<boolean> {
  const pin = await requestPin();
  if (!pin) return false;
  const res = await fetch("/api/recipes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pin, recipes }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) sessionStorage.removeItem(KEY);
    window.alert(data.error || "השמירה נכשלה.");
    return false;
  }
  window.alert(data.message || "נשמר.");
  return true;
}
