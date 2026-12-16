import type { Metadata, Viewport } from "next";
import { Jua } from "next/font/google";
import "./globals.css";

// 둥글고 통통한 제목·숫자용 글꼴 (빌드할 때 내려받아 같이 배포됨)
const jua = Jua({ weight: "400", subsets: ["latin"], variable: "--font-jua" });

export const metadata: Metadata = {
  title: "오늘 얼마 써도 돼?",
  description: "용돈날까지 오늘 쓸 수 있는 돈을 알려 주는 계산기",
};

export const viewport: Viewport = { themeColor: "#fff4e6" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${jua.variable} h-full`}>
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
