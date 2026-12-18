import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "מחברת המתכונים המשפחתית",
  description: "מתכונים ישנים בכתב יד, מועתקים לאתר",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <body>
        {children}
        <footer className="footer">נבנה באהבה מהמחברת הישנה 📖</footer>
      </body>
    </html>
  );
}
