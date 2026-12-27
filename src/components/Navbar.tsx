"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  User,
  Menu,
  X,
  LogOut,
  PackageCheck,
} from "lucide-react";
import { KhoshDastLogo } from "./KhoshDastLogo";
import { useMarketplace } from "@/context/MarketplaceContext";
import { normalizeDigits } from "@/lib/digits";

interface NavbarProps {
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
}

export function Navbar({ searchQuery, onSearchChange }: NavbarProps) {
  const router = useRouter();
  const { cart, user, loginWithOtp, logout } = useMarketplace();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [localQuery, setLocalQuery] = useState("");
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authStep, setAuthStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [fullName, setFullName] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const queryVal = searchQuery !== undefined ? searchQuery : localQuery;

  const handleQueryInput = (val: string) => {
    if (onSearchChange) onSearchChange(val);
    else setLocalQuery(val);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = queryVal.trim();
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  };

  const handlePhoneStep = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = normalizeDigits(phone.trim());
    if (!/^09\d{9}$/.test(cleanPhone)) {
      setAuthError("شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود (مثلاً 09123456789).");
      return;
    }
    setAuthError(null);
    setAuthStep("otp");
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginWithOtp(phone, otp, fullName);
    if (!res.ok) {
      setAuthError(res.error ?? "خطا در ورود");
      return;
    }
    setAuthError(null);
    setAuthModalOpen(false);
    setAuthStep("phone");
    setOtp("");
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FAF6F0]/95 backdrop-blur-md border-b border-[#E8DFD1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-20 flex items-center justify-between gap-4">
            {/* Logo */}
            <Link href="/" className="shrink-0">
              <KhoshDastLogo />
            </Link>

            {/* Desktop Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="hidden md:flex flex-1 max-w-md relative"
            >
              <input
                type="text"
                value={queryVal}
                onChange={(e) => handleQueryInput(e.target.value)}
                placeholder="جست‌وجوی سفال، فیروزه، گلیم یا شهر..."
                className="w-full h-11 pr-11 pl-32 rounded-xl bg-white border border-[#E8DFD1] text-sm text-[#1F2933] placeholder:text-[#5C6B73]/70 focus:outline-none focus:border-[#0E7490] focus:ring-2 focus:ring-[#0E7490]/15 transition"
              />
              <button
                type="submit"
                aria-label="جست‌وجو"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5C6B73] hover:text-[#1B4965] cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
              <Link
                href="/products?ai=1"
                className="absolute left-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0E7490]/10 text-[#0E7490] hover:bg-[#0E7490]/20 text-xs font-semibold transition"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>دستیار هوشمند</span>
              </Link>
            </form>

            {/* Minimal Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#1F2933]">
              <Link
                href="/products"
                className="hover:text-[#C85A32] transition-colors"
              >
                محصولات
              </Link>
              <Link
                href="/services"
                className="hover:text-[#0E7490] transition-colors"
              >
                رویدادها و خدمات
              </Link>
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-2.5">
              <Link
                href="/seller"
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#1B4965]/25 text-[#1B4965] hover:bg-[#1B4965] hover:text-white text-xs sm:text-sm font-semibold transition"
              >
                <Store className="w-4 h-4" />
                <span>{user?.boothId ? "پنل غرفه من" : "صنایع دستی داری؟"}</span>
              </Link>

              {user ? (
                <Link
                  href="/profile"
                  className="flex items-center gap-2 px-2.5 sm:px-3 py-2 rounded-xl bg-white border border-[#E8DFD1] hover:border-[#0E7490] text-xs font-semibold text-[#1B4965] transition"
                  title="پروفایل، سفارش‌ها و خروج"
                >
                  <User className="w-4 h-4 text-[#0E7490]" />
                  <span className="hidden sm:inline">سلام {user.fullName}</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-white border border-[#E8DFD1] text-[#1F2933] hover:border-[#1B4965]/40 text-xs sm:text-sm font-medium transition cursor-pointer"
                  title="ورود / ثبت‌نام"
                >
                  <User className="w-4 h-4 text-[#5C6B73]" />
                  <span className="hidden sm:inline">ورود</span>
                </button>
              )}

              <Link
                href="/cart"
                className="relative flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#C85A32] hover:bg-[#b04b27] text-white text-sm font-semibold shadow-sm transition"
                aria-label="سبد خرید"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline">سبد خرید</span>
                {cartCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-[#FAF6F0] text-[#C85A32] text-xs font-bold">
                    {new Intl.NumberFormat("fa-IR").format(cartCount)}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-xl bg-white border border-[#E8DFD1] text-[#1F2933]"
                aria-label="منو"
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Search & Menu */}
          {mobileMenuOpen && (
            <div className="lg:hidden pb-4 pt-2 border-t border-[#E8DFD1] space-y-3">
              <div className="relative">
                <input
                  type="text"
                  value={queryVal}
                  onChange={(e) => handleQueryInput(e.target.value)}
                  placeholder="جست‌وجوی اثر دست‌ساز یا شهر..."
                  className="w-full h-10 pr-10 pl-4 rounded-xl bg-white border border-[#E8DFD1] text-sm"
                />
                <Search className="w-4 h-4 text-[#5C6B73] absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm font-medium">
                <Link
                  href="/products"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg bg-white border border-[#E8DFD1]"
                >
                  محصولات
                </Link>
                <Link
                  href="/services"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg bg-white border border-[#E8DFD1]"
                >
                  رویدادها و خدمات
                </Link>
                <Link
                  href="/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg bg-white border border-[#E8DFD1]"
                >
                  پیگیری سفارش‌ها
                </Link>
                <Link
                  href="/seller"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg bg-[#1B4965] text-white text-center font-semibold"
                >
                  صنایع دستی داری؟
                </Link>
                {user ? (
                  <Link
                    href="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="col-span-2 px-3 py-2 rounded-lg bg-[#0E7490] text-white text-center font-semibold"
                  >
                    پروفایل من ({user.fullName})
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setAuthModalOpen(true);
                    }}
                    className="col-span-2 px-3 py-2 rounded-lg bg-white border border-[#1B4965] text-[#1B4965] text-center font-semibold cursor-pointer"
                  >
                    ورود / ثبت‌نام
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Unified OTP Auth Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-[#E8DFD1] shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#1B4965]">
                ورود یا ثبت‌نام در خوش‌دست
              </h3>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#FAF6F0] text-[#5C6B73]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {authStep === "phone" ? (
              <form onSubmit={handlePhoneStep} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                    نام و نام خانوادگی
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="مثلاً: فاطمه رضایی"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm focus:outline-none focus:border-[#0E7490]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                    شماره موبایل
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09123456789"
                    required
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm text-left focus:outline-none focus:border-[#0E7490]"
                  />
                </div>

                {authError && (
                  <p className="text-xs text-[#C85A32] font-semibold bg-[#C85A32]/10 p-2.5 rounded-xl">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-[#1B4965] hover:bg-[#0E7490] text-white font-bold text-sm transition cursor-pointer"
                >
                  دریافت کد تایید
                </button>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="flex items-center justify-between text-xs bg-[#FAF6F0] p-3 rounded-xl border border-[#E8DFD1]">
                  <span>کد تایید به شماره {phone} ارسال شد</span>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthStep("phone");
                      setAuthError(null);
                    }}
                    className="text-[#0E7490] font-bold hover:underline cursor-pointer"
                  >
                    تغییر شماره
                  </button>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-[#5C6B73]">
                      کد تایید (OTP)
                    </label>
                    <span className="text-[11px] font-bold text-[#0E7490] bg-[#0E7490]/10 px-2 py-0.5 rounded-md">
                      کد تستی: ۷۸۹۲
                    </span>
                  </div>
                  <input
                    type="text"
                    dir="ltr"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="7892"
                    required
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm text-left tracking-widest focus:outline-none focus:border-[#0E7490]"
                  />
                </div>

                {authError && (
                  <p className="text-xs text-[#C85A32] font-semibold bg-[#C85A32]/10 p-2.5 rounded-xl">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-[#1B4965] hover:bg-[#0E7490] text-white font-bold text-sm transition cursor-pointer"
                >
                  تایید و ورود
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
