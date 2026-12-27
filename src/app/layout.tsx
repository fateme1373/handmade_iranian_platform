import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";
import { MarketplaceProvider } from "@/context/MarketplaceContext";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-vazirmatn",
  display: "swap",
});

export const metadata: Metadata = {
  title: "خوش‌دست | بازارچه اصیل صنایع دستی و خدمات هنری ایران",
  description:
    "پلتفرم دوطرفه خرید و فروش آثار دست‌ساز هنرمندان ایرانی، سفال، فیروزه‌کوبی، قلم‌زنی، چرم دست‌دوز و رزرو رویدادهای هنری",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className={vazirmatn.variable}>
      <body className="min-h-screen flex flex-col antialiased selection:bg-[#0E7490]/20 selection:text-[#1B4965]">
        <div className="persian-border-strip w-full" aria-hidden="true" />
        <MarketplaceProvider>{children}</MarketplaceProvider>
      </body>
    </html>
  );
}
