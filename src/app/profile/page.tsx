"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  LogOut,
  PackageCheck,
  Store,
  Bell,
  Phone,
} from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatToman } from "@/data/seed";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CraftPersonalityQuiz } from "@/components/CraftPersonalityQuiz";

export default function ProfilePage() {
  const router = useRouter();
  const { user, orders, tickets, logout, addTicket } = useMarketplace();
  const [expandedTicketId, setExpandedTicketId] = useState<string | null>(null);
  const [followUp, setFollowUp] = useState("");

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
          <h1 className="text-xl font-extrabold text-[#1B4965]">
            هنوز وارد حساب کاربری نشده‌اید
          </h1>
          <p className="text-xs text-[#5C6B73]">
            از دکمه «ورود» در بالای صفحه با شماره موبایل و کد تستی ۷۸۹۲ وارد
            شوید.
          </p>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-xl bg-[#1B4965] text-white text-sm font-bold"
          >
            بازگشت به خانه
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Profile Header */}
        <section className="bg-white rounded-3xl border border-[#E8DFD1] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#1B4965] text-[#D4A373] flex items-center justify-center shrink-0">
              <User className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#1B4965]">
                {user.fullName}
              </h1>
              <p className="text-xs text-[#5C6B73] flex items-center gap-1 mt-1">
                <Phone className="w-3.5 h-3.5 text-[#0E7490]" />
                <span dir="ltr">{user.phone}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {user.boothId ? (
              <Link
                href="/seller"
                className="px-4 py-2 rounded-xl bg-[#0E7490] text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Store className="w-4 h-4" />
                <span>مدیریت غرفه من</span>
              </Link>
            ) : (
              <Link
                href="/seller"
                className="px-4 py-2 rounded-xl bg-[#C85A32] text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Store className="w-4 h-4" />
                <span>صنایع دستی داری؟ ساخت غرفه</span>
              </Link>
            )}
            <button
              type="button"
              onClick={() => {
                logout();
                router.push("/");
              }}
              className="px-4 py-2 rounded-xl border border-[#C85A32]/40 text-[#C85A32] hover:bg-[#C85A32] hover:text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>خروج از حساب</span>
            </button>
          </div>
        </section>

        {/* Quick Links & Notifications */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl border border-[#E8DFD1] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-[#1B4965] flex items-center gap-2 text-base">
                <PackageCheck className="w-5 h-5 text-[#0E7490]" />
                سفارش‌ها و رزروهای اخیر
              </h2>
              <Link
                href="/orders"
                className="text-xs font-bold text-[#0E7490] hover:underline"
              >
                مشاهده همه و تیکت ←
              </Link>
            </div>
            {orders.slice(0, 3).map((o) => (
              <div
                key={o.id}
                className="p-3.5 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold text-[#1B4965]">{o.id}</div>
                  <div className="text-[#5C6B73]">{o.fulfillmentStatus}</div>
                </div>
                <div className="font-bold text-[#1F2933]">
                  {formatToman(o.totalAmount)}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-3xl border border-[#E8DFD1] p-6 space-y-4">
            <h2 className="font-extrabold text-[#1B4965] flex items-center gap-2 text-base">
              <Bell className="w-5 h-5 text-[#C85A32]" />
              اعلان‌ها و پاسخ تیکت‌ها
            </h2>
            {tickets.slice(0, 5).map((t) => {
              const isOpen = expandedTicketId === t.id;
              return (
                <div
                  key={t.id}
                  className="p-3.5 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] text-xs space-y-2"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedTicketId(isOpen ? null : t.id)}
                    className="w-full flex items-center justify-between gap-2 text-right cursor-pointer"
                  >
                    <span className="font-bold text-[#1F2933]">{t.subject}</span>
                    <span className="text-[#0E7490] font-semibold whitespace-nowrap shrink-0">
                      {t.status}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="pt-2 border-t border-[#E8DFD1] space-y-2">
                      <p className="text-[#5C6B73]">{t.message}</p>
                      {t.reply && (
                        <div className="p-2.5 rounded-xl bg-white border border-[#E8DFD1] text-[#1B4965]">
                          پاسخ پشتیبانی: {t.reply}
                        </div>
                      )}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={followUp}
                          onChange={(e) => setFollowUp(e.target.value)}
                          placeholder="پیام تکمیلی در ادامه این تیکت..."
                          className="flex-1 h-9 px-3 rounded-lg border border-[#E8DFD1] bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!followUp.trim()) return;
                            addTicket({
                              orderId: t.orderId,
                              subject: `پیگیری: ${t.subject}`,
                              message: followUp.trim(),
                            });
                            setFollowUp("");
                          }}
                          className="px-3 rounded-lg bg-[#1B4965] text-white font-bold cursor-pointer"
                        >
                          ارسال
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Fun Craft Personality Quiz in Profile */}
        <CraftPersonalityQuiz />
      </main>

      <Footer />
    </div>
  );
}
