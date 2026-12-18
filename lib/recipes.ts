import data from "@/data/recipes.json";
import type { Recipe } from "./types";

export function getRecipes(): Recipe[] {
  return data as Recipe[];
}

export function getRecipe(id: string): Recipe | undefined {
  return getRecipes().find((r) => r.id === id);
}
