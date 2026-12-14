import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";

const cairo = Cairo({ subsets: ["arabic"], weight: ["400", "700", "900"] });

export const metadata: Metadata = {
  title: "قسم الدراسات المسرحية - جامعة الإسكندرية",
  description: "الموقع الرسمي لقسم الدراسات المسرحية بكلية الآداب - جامعة الإسكندرية",
  verification: {
    google: "w7FYmcskD4nqcwfMxibvLLrGrKmORkzPr8MCmuQp1T4",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${cairo.className} antialiased`}>
        {children}
      </body>
    </html>
  );
}