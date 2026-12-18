import { getRecipes } from "@/lib/recipes";
import HomeClient from "@/components/HomeClient";

export default function Home() {
  return <HomeClient recipes={getRecipes()} />;
}
