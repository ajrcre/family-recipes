export type RecipeStatus = "draft" | "approved";

export interface IngredientSection {
  section: string;
  items: string[];
}

export interface Recipe {
  id: string;
  title: string;
  category: string;
  status: RecipeStatus;
  image: string | null;
  ingredients: IngredientSection[];
  steps: string[];
  notes: string;
}
