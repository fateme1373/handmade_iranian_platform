"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  MapPin,
  Clock,
  ShieldCheck,
  AlertCircle,
  Store,
} from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatToman, getDiscountedPrice } from "@/data/seed";
import { normalizeDigits } from "@/lib/digits";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const DELIVERY_SLOTS = [
  "دوشنبه ۸ دی (فردا) — بازه ۱۰:۰۰ تا ۱۴:۰۰",
  "دوشنبه ۸ دی (فردا) — بازه ۱۶:۰۰ تا ۲۰:۰۰",
  "سه‌شنبه ۹ دی (پس‌فردا) — بازه ۱۰:۰۰ تا ۱۴:۰۰",
  "سه‌شنبه ۹ دی (پس‌فردا) — بازه ۱۶:۰۰ تا ۲۰:۰۰",
];

const IRAN_MAP_ZONES = [
  { label: "تهران — مرکز (انقلاب / ولیعصر)", lat: "35.701", lng: "51.391" },
  { label: "تهران — شمال (تجریش / نیاوران)", lat: "35.805", lng: "51.430" },
  { label: "تهران — غرب (صادقیه / پونک)", lat: "35.722", lng: "51.334" },
  { label: "اصفهان — مرکز (نقش‌جهان)", lat: "32.657", lng: "51.677" },
  { label: "شیراز — مرکز (زند)", lat: "29.615", lng: "52.542" },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, products, booths, user, loginWithOtp } = useMarketplace();

  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [otpSent, setOtpSent] = useState(Boolean(user));
  const [otp, setOtp] = useState(user ? "7892" : "");
  const [city, setCity] = useState("تهران");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [slotsByBooth, setSlotsByBooth] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const boothMap = useMemo(
    () => Object.fromEntries(booths.map((b) => [b.id, b])),
    [booths]
  );

  const orderItems = useMemo(() => {
    return cart
      .map((c) => {
        const p = products.find((prod) => prod.id === c.productId);
        if (!p) return null;
        return {
          productId: p.id,
          boothId: p.boothId,
          title: p.title,
          unitPrice: getDiscountedPrice(p.price, p.discountPercent),
          quantity: c.quantity,
          imageUrl: p.imageUrl,
          shippingOverride: p.shippingFeeOverride,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart, products]);

  const boothIds = useMemo(
    () => Array.from(new Set(orderItems.map((i) => i.boothId))),
    [orderItems]
  );

  const subtotal = orderItems.reduce(
    (sum, i) => sum + i.unitPrice * i.quantity,
    0
  );

  const shippingTotal = useMemo(() => {
    return boothIds.reduce((sum, bid) => {
      const override = orderItems.find((i) => i.boothId === bid)?.shippingOverride;
      return sum + (override ?? boothMap[bid]?.shippingFee ?? 65000);
    }, 0);
  }, [boothIds, orderItems, boothMap]);

  const taxAmount = Math.round((subtotal + shippingTotal) * 0.1);
  const totalAmount = subtotal + shippingTotal + taxAmount;

  const handleSendOtp = () => {
    const cleanPhone = normalizeDigits(phone.trim());
    if (!/^09\d{9}$/.test(cleanPhone)) {
      setError("شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود (مثلاً 09123456789).");
      return;
    }
    setError(null);
    setOtpSent(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = normalizeDigits(phone.trim());
    const cleanOtp = normalizeDigits(otp.trim());
    const cleanPostal = normalizeDigits(postalCode.trim());

    if (!fullName.trim() || !address.trim()) {
      setError("لطفاً نام و نام خانوادگی و آدرس دقیق پستی را وارد کنید.");
      return;
    }
    if (!/^\d{10}$/.test(cleanPostal)) {
      setError("کد پستی باید دقیقاً ۱۰ رقم باشد.");
      return;
    }
    if (!/^09\d{9}$/.test(cleanPhone)) {
      setError("شماره موبایل معتبر نیست.");
      return;
    }
    if (!user && (!otpSent || cleanOtp !== "7892")) {
      setError("ابتدا کد تایید را دریافت کنید و کد تستی ۷۸۹۲ را وارد نمایید.");
      return;
    }

    if (!user) {
      loginWithOtp(cleanPhone, cleanOtp, fullName.trim());
    }
    setError(null);

    const deliverySummary = boothIds
      .map(
        (bid) =>
          `${boothMap[bid]?.name ?? "غرفه"}: ${
            slotsByBooth[bid] ?? DELIVERY_SLOTS[0]
          }`
      )
      .join(" | ");

    const draft = {
      kind: "product" as const,
      buyerName: fullName.trim(),
      buyerPhone: cleanPhone,
      address: `${city.trim()} — ${address.trim()} (کد پستی: ${cleanPostal})`,
      deliverySlot: deliverySummary,
      items: orderItems.map(
        ({ productId, boothId, title, unitPrice, quantity, imageUrl }) => ({
          productId,
          boothId,
          title,
          unitPrice,
          quantity,
          imageUrl,
        })
      ),
      subtotal,
      shippingTotal,
      taxAmount,
      totalAmount,
      estimatedDelivery: "۲ تا ۴ روز آینده",
    };

    sessionStorage.setItem("khoshdast_pending_checkout", JSON.stringify(draft));
    router.push("/payment/gateway");
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-8 space-y-4">
          <h1 className="text-xl font-bold text-[#1B4965]">
            سبد خرید شما خالی است
          </h1>
          <Link
            href="/products"
            className="px-5 py-2.5 rounded-xl bg-[#1B4965] text-white text-sm font-bold"
          >
            بازگشت به بازارچه
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1B4965] mb-6">
          تکمیل اطلاعات ارسال و پرداخت
        </h1>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8"
        >
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E8DFD1] p-6 space-y-5">
            <h2 className="font-extrabold text-[#1B4965] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#C85A32]" />
              مشخصات گیرنده و احراز هویت
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                  نام و نام خانوادگی
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  placeholder="مثلاً: فاطمه رضایی"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                  شماره موبایل
                </label>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (!user) setOtpSent(false);
                    }}
                    required
                    placeholder="09123456789"
                    className="flex-1 h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm text-left"
                  />
                  {!otpSent && (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      className="px-3 h-11 rounded-xl bg-[#0E7490] text-white text-xs font-bold shrink-0 cursor-pointer"
                    >
                      ارسال کد
                    </button>
                  )}
                </div>
              </div>
            </div>

            {!user && otpSent && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-[#5C6B73]">
                    کد تایید موبایل (OTP)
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
                  required
                  placeholder="7892"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm text-left tracking-widest"
                />
              </div>
            )}

            {/* Separate City, Address & Postal Code */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                  شهر *
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                  placeholder="تهران"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                  آدرس دقیق پستی *
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  placeholder="خیابان، کوچه، پلاک، واحد"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                  کد پستی (۱۰ رقمی) *
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  required
                  placeholder="1234567890"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm text-left"
                />
              </div>
            </div>

            {/* Per-Booth Delivery Time Slots */}
            <div className="space-y-4 pt-2 border-t border-[#E8DFD1]">
              <label className="text-xs font-bold text-[#1B4965] flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#0E7490]" />
                انتخاب زمان ارسال به تفکیک غرفه ({new Intl.NumberFormat("fa-IR").format(boothIds.length)} ارسال)
              </label>
              {boothIds.map((bid) => {
                const currentSlot = slotsByBooth[bid] ?? DELIVERY_SLOTS[0];
                return (
                  <div
                    key={bid}
                    className="p-3.5 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] space-y-2"
                  >
                    <div className="text-xs font-bold text-[#1B4965] flex items-center gap-1.5">
                      <Store className="w-3.5 h-3.5 text-[#C85A32]" />
                      <span>ارسال از: {boothMap[bid]?.name ?? "غرفه"}</span>
                    </div>
                    <select
                      value={currentSlot}
                      onChange={(e) =>
                        setSlotsByBooth((prev) => ({
                          ...prev,
                          [bid]: e.target.value,
                        }))
                      }
                      className="w-full h-10 px-3 rounded-xl border border-[#E8DFD1] bg-white text-xs font-semibold"
                    >
                      {DELIVERY_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl border border-[#E8DFD1] p-6 space-y-4 sticky top-24">
              <h2 className="text-lg font-extrabold text-[#1B4965]">
                فاکتور نهایی
              </h2>

              <div className="space-y-2.5 text-xs sm:text-sm">
                <div className="flex justify-between">
                  <span className="text-[#5C6B73]">جمع قیمت آثار:</span>
                  <span className="font-semibold">{formatToman(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C6B73]">هزینه ارسال غرفه‌ها:</span>
                  <span className="font-semibold">
                    {formatToman(shippingTotal)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C6B73]">
                    ۱۰٪ مالیات بر ارزش افزوده:
                  </span>
                  <span className="font-semibold">
                    {formatToman(taxAmount)}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#E8DFD1] text-base font-extrabold text-[#1B4965]">
                  <span>مبلغ قابل پرداخت:</span>
                  <span>{formatToman(totalAmount)}</span>
                </div>
              </div>

              {error && (
                <div className="text-xs text-[#C85A32] font-semibold bg-[#C85A32]/10 p-3 rounded-xl flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-[#C85A32] hover:bg-[#b04b27] text-white font-bold text-sm shadow-md transition cursor-pointer"
              >
                انتقال به درگاه پرداخت تستی
              </button>

              <div className="flex items-center gap-1.5 text-[11px] text-[#5C6B73]">
                <ShieldCheck className="w-4 h-4 text-[#0E7490]" />
                <span>تضمین اصالت و پشتیبانی خوش‌دست تا تحویل</span>
              </div>
            </div>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
