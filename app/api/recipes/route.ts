import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { getRecipes } from "@/lib/recipes";
import type { Recipe } from "@/lib/types";

const REPO = process.env.GITHUB_REPO || "ajrcre/family-recipes";
const BRANCH = process.env.GITHUB_BRANCH || "main";
const FILE_PATH = "data/recipes.json";

export async function GET() {
  return NextResponse.json({ recipes: getRecipes() });
}

function isValidRecipe(r: unknown): r is Recipe {
  if (!r || typeof r !== "object") return false;
  const o = r as Record<string, unknown>;
  return (
    typeof o.id === "string" &&
    typeof o.title === "string" &&
    typeof o.category === "string" &&
    (o.status === "draft" || o.status === "approved") &&
    Array.isArray(o.ingredients) &&
    Array.isArray(o.steps)
  );
}

async function saveToGitHub(recipes: Recipe[], token: string) {
  const api = `https://api.github.com/repos/${REPO}/contents/${FILE_PATH}`;
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  // Current sha (needed for update; absent on first creation)
  let sha: string | undefined;
  const getRes = await fetch(`${api}?ref=${BRANCH}`, { headers });
  if (getRes.ok) {
    const data = await getRes.json();
    sha = data.sha;
  } else if (getRes.status !== 404) {
    throw new Error(`GitHub GET failed: ${getRes.status}`);
  }
  const content = Buffer.from(
    JSON.stringify(recipes, null, 2) + "\n",
    "utf-8"
  ).toString("base64");
  const putRes = await fetch(api, {
    method: "PUT",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "Update recipes via website edit mode",
      content,
      branch: BRANCH,
      ...(sha ? { sha } : {}),
    }),
  });
  if (!putRes.ok) {
    const text = await putRes.text();
    throw new Error(`GitHub PUT failed: ${putRes.status} ${text.slice(0, 200)}`);
  }
}

export async function POST(req: Request) {
  const editPin = process.env.EDIT_PIN;
  if (!editPin) {
    return NextResponse.json(
      { error: "העריכה לא מוגדרת בשרת: חסר משתנה הסביבה EDIT_PIN." },
      { status: 500 }
    );
  }
  const body = await req.json().catch(() => null);
  if (!body || body.pin !== editPin) {
    return NextResponse.json({ error: "קוד שגוי." }, { status: 401 });
  }
  const recipes = body.recipes;
  if (!Array.isArray(recipes) || !recipes.every(isValidRecipe)) {
    return NextResponse.json({ error: "נתוני המתכונים לא תקינים." }, { status: 400 });
  }

  const token = process.env.GITHUB_TOKEN;
  try {
    if (token) {
      await saveToGitHub(recipes, token);
      return NextResponse.json({
        ok: true,
        message: "נשמר ב-GitHub. האתר יתעדכן אחרי שהפריסה ב-Vercel תסתיים (בדרך כלל תוך דקה).",
      });
    }
    // Local dev fallback: write to the working tree.
    const file = path.join(process.cwd(), FILE_PATH);
    await fs.writeFile(file, JSON.stringify(recipes, null, 2) + "\n", "utf-8");
    return NextResponse.json({
      ok: true,
      message: "נשמר לקובץ המקומי (מצב פיתוח, בלי GITHUB_TOKEN).",
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      {
        error:
          "השמירה נכשלה. ודא ש-GITHUB_TOKEN מוגדר ב-Vercel עם הרשאת כתיבה לתוכן הריפו, או הרץ מקומית.",
      },
      { status: 500 }
    );
  }
}
