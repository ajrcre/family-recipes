import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const editPin = process.env.EDIT_PIN;
  if (!editPin) {
    return NextResponse.json(
      { error: "העריכה לא מוגדרת בשרת: חסר משתנה הסביבה EDIT_PIN." },
      { status: 500 }
    );
  }
  const { pin } = await req.json().catch(() => ({ pin: "" }));
  if (pin !== editPin) {
    return NextResponse.json({ error: "קוד שגוי." }, { status: 401 });
  }
  return NextResponse.json({ ok: true });
}
