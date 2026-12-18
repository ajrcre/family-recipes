import Link from "next/link";
import { notFound } from "next/navigation";
import { getRecipe, getRecipes } from "@/lib/recipes";

export function generateStaticParams() {
  return getRecipes().map((r) => ({ id: r.id }));
}

export default async function RecipePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const recipe = getRecipe(id);
  if (!recipe) notFound();

  return (
    <main className="container narrow">
      <Link href="/" className="back">
        ← כל המתכונים
      </Link>

      <div className="card-top">
        <span className="category">{recipe.category}</span>
        <span className={`badge ${recipe.status}`}>
          {recipe.status === "approved" ? "מאושר" : "טיוטה ממתינה לאישור"}
        </span>
      </div>
      <h1 className="recipe-title">{recipe.title}</h1>

      {recipe.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={recipe.image}
          alt="צילום העמוד המקורי מהמחברת"
          className="scan"
        />
      )}

      <section className="paper">
        <h2>מצרכים</h2>
        {recipe.ingredients.map((section) => (
          <div key={section.section}>
            {recipe.ingredients.length > 1 && <h3>{section.section}</h3>}
            <ul>
              {section.items.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        ))}

        <h2>אופן ההכנה</h2>
        <ol>
          {recipe.steps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>

        {recipe.notes && (
          <>
            <h2>הערות</h2>
            <p className="notes">{recipe.notes}</p>
          </>
        )}
      </section>

      <div className="actions">
        <Link href={`/edit/${recipe.id}`} className="btn secondary">
          ✏️ עריכה (עם קוד)
        </Link>
      </div>
    </main>
  );
}
