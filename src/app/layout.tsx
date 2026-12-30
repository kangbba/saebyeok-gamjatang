import type { Metadata } from "next";
import { Nanum_Myeongjo, Noto_Sans_KR } from "next/font/google";
import "./globals.css";

const display = Nanum_Myeongjo({
  variable: "--font-display",
  weight: ["400", "700", "800"],
  subsets: ["latin"],
});

const body = Noto_Sans_KR({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "새벽감자탕 — 새벽까지 우려낸 진한 국물",
  description:
    "새벽 네 시부터 끓이는 진짜 감자탕. 국내산 돼지등뼈, 24시간 우린 육수.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${display.variable} ${body.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
