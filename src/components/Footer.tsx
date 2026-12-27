"use client";

import React from "react";
import Link from "next/link";
import { RotateCcw, ShieldCheck, MessageSquareHeart } from "lucide-react";
import { KhoshDastLogo } from "./KhoshDastLogo";
import { useMarketplace } from "@/context/MarketplaceContext";

interface FooterProps {
  onActionNotice?: (message: string) => void;
  onResetDemo?: () => void;
}

export function Footer({ onActionNotice, onResetDemo }: FooterProps) {
  const { resetDemoData } = useMarketplace();

  const handleReset = () => {
    resetDemoData();
    onResetDemo?.();
    onActionNotice?.("داده‌های پیش‌نمایش به حالت اولیه بازنشانی شد.");
  };

  return (
    <footer className="mt-16 bg-[#1B4965] text-[#FAF6F0]">
      <div className="persian-border-strip w-full" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-white/15">
          <div className="md:col-span-2 space-y-4">
            <div className="inline-block bg-[#FAF6F0] px-4 py-2.5 rounded-2xl">
              <KhoshDastLogo size="sm" />
            </div>
            <p className="text-sm text-[#FAF6F0]/80 leading-relaxed max-w-md">
              «خوش‌دست» پل ارتباطی مطمئن میان هنرمندان اصیل صنایع دستی ایران و
              دوست‌داران هنر دست‌ساز است. هر اثر با داستان کارگاه، ضمانت اصالت و
              پشتیبانی کامل تا لحظه تحویل به دست شما می‌رسد.
            </p>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#D4A373]">
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg">
                <ShieldCheck className="w-4 h-4" />
                ضمانت اصالت و بازگشت وجه
              </span>
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg">
                <MessageSquareHeart className="w-4 h-4" />
                پشتیبانی و تیکت اختصاصی
              </span>
            </div>
          </div>

          <div className="space-y-3 text-sm">
            <h4 className="font-bold text-[#D4A373]">راهنمای خریداران</h4>
            <ul className="space-y-2 text-[#FAF6F0]/80">
              <li>
                <Link href="/products" className="hover:text-white transition">
                  بازارچه محصولات دست‌ساز
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white transition">
                  رویدادهای هنری و صنایع دستی
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-white transition">
                  پیگیری سفارش و تیکت پشتیبانی
                </Link>
              </li>
              <li>
                <Link
                  href="/#guarantee"
                  className="hover:text-white transition"
                >
                  سوالات متداول و تضمین خوش‌دست
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 text-sm">
            <h4 className="font-bold text-[#D4A373]">ویژه هنرمندان و غرفه‌داران</h4>
            <ul className="space-y-2 text-[#FAF6F0]/80">
              <li>
                <Link href="/seller" className="hover:text-white transition">
                  ساخت غرفه رایگان و پنل فروشنده
                </Link>
              </li>
              <li>
                <Link
                  href="/booths/booth-lalejin"
                  className="hover:text-white transition"
                >
                  نمونه صفحه غرفه هنرمندان
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-[#FAF6F0] transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>بازنشانی داده‌های دمو</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FAF6F0]/65">
          <p>
            © ۱۴۰۵ پلتفرم صنایع دستی «خوش‌دست» — طراحی‌شده با الهام از هنر و سنت
            ایرانی
          </p>
          <p>پلتفرم دوطرفه عرضه و تقاضا</p>
        </div>
      </div>
    </footer>
  );
}
