# מחברת המתכונים המשפחתית 📖

אתר מתכונים מהמחברת הישנה בכתב יד. צפייה פתוחה לכל מי שיש לו את הקישור,
עריכה מוגנת בקוד PIN.

Family recipe notebook website. Public read-only viewing, PIN-protected editing.
Recipes live in `data/recipes.json` in this repo — no database. Saving from the
edit UI commits the updated JSON back to GitHub, and Vercel redeploys.

## איך זה עובד / How it works

- Public pages read `data/recipes.json` bundled at build time.
- Edit mode asks for a PIN; the server checks it against `EDIT_PIN`.
- On save, the server commits the updated `data/recipes.json` to GitHub via the
  Contents API using `GITHUB_TOKEN`. Vercel then redeploys automatically
  (about a minute), and the site shows the new version.
- Each recipe has a status: `draft` (טיוטה ממתינה לאישור) or `approved` (מאושר),
  so transcriptions can be reviewed and corrected before approval.
- Local dev without `GITHUB_TOKEN`: saves write directly to `data/recipes.json`
  in the working tree.

## משתני סביבה / Environment variables

| Variable | Required | Description |
|---|---|---|
| `EDIT_PIN` | yes | PIN code for edit mode (choose your own, e.g. 4 digits) |
| `GITHUB_TOKEN` | in production | Fine-grained PAT with **Contents: Read and write** on this repo only |
| `GITHUB_REPO` | no | Defaults to `ajrcre/family-recipes` |
| `GITHUB_BRANCH` | no | Defaults to `main` |

Creating the token: GitHub → Settings → Developer settings → Fine-grained
personal access tokens → Generate new token → Repository access: only
`family-recipes` → Permissions: Contents = Read and write.

⚠️ Never commit the PIN or token to the repo. Set them only in Vercel
(Project → Settings → Environment Variables) or in a local `.env.local`.

## פיתוח מקומי / Local development

```bash
npm install
echo "EDIT_PIN=1234" > .env.local   # choose your own PIN
npm run dev
```

## פריסה ל-Vercel / Deploy to Vercel

1. Import this repo in Vercel (framework preset: Next.js, defaults are fine).
2. Add environment variables `EDIT_PIN` and `GITHUB_TOKEN` (Production).
3. Deploy. Every edit saved through the site commits to GitHub and triggers a
   new deployment automatically.

## הוספת צילומי עמודים / Adding scan images

Put page photos in `public/scans/` (e.g. `public/scans/meatballs.jpg`), commit,
and set the recipe's image field to `/scans/meatballs.jpg` in edit mode.
