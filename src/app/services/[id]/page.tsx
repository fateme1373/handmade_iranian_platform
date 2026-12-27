"use client";

import React, { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Star,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatToman } from "@/data/seed";
import { normalizeDigits } from "@/lib/digits";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function ServiceDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { services, booths, reviews, user } = useMarketplace();

  const service = useMemo(
    () => services.find((s) => s.id === params.id),
    [services, params.id]
  );
  const booth = useMemo(
    () => booths.find((b) => b.id === service?.boothId),
    [booths, service]
  );
  const serviceReviews = useMemo(
    () => reviews.filter((r) => r.targetId === params.id),
    [reviews, params.id]
  );

  const [selectedSlot, setSelectedSlot] = useState(
    service?.availableSlots[0] ?? ""
  );
  const [people, setPeople] = useState(1);
  const [buyerName, setBuyerName] = useState(user?.fullName ?? "");
  const [buyerPhone, setBuyerPhone] = useState(user?.phone ?? "");
  const [otpSent, setOtpSent] = useState(Boolean(user));
  const [otp, setOtp] = useState(user ? "7892" : "");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!service) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-8 space-y-4">
          <h1 className="text-xl font-bold text-[#1B4965]">
            رویداد یا خدمت مورد نظر پیدا نشد
          </h1>
          <Link
            href="/services"
            className="px-4 py-2 rounded-xl bg-[#0E7490] text-white text-sm font-bold"
          >
            بازگشت به رویدادها
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const subtotal = service.pricePerPerson * people;
  const tax = Math.round(subtotal * 0.1);
  const total = subtotal + tax;

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = normalizeDigits(buyerPhone.trim());
    const cleanOtp = normalizeDigits(otp.trim());
    if (!buyerName.trim() || !/^09\d{9}$/.test(cleanPhone)) {
      setError("لطفاً نام کامل و شماره موبایل معتبر (09...) وارد کنید.");
      return;
    }
    if (!user && cleanOtp !== "7892") {
      setError("کد تایید تستی باید ۷۸۹۲ باشد.");
      return;
    }
    setError(null);

    const draft = {
      kind: "service" as const,
      buyerName: buyerName.trim(),
      buyerPhone: buyerPhone.trim(),
      deliverySlot: selectedSlot,
      serviceBooking: {
        serviceId: service.id,
        title: service.title,
        boothId: service.boothId,
        slot: selectedSlot,
        people,
      },
      items: [
        {
          productId: service.id,
          boothId: service.boothId,
          title: `${service.title} (${selectedSlot} - ${people} نفر) ${
            notes ? `| ${notes}` : ""
          }`,
          unitPrice: service.pricePerPerson,
          quantity: people,
          imageUrl: service.imageUrl,
        },
      ],
      subtotal,
      shippingTotal: 0,
      taxAmount: tax,
      totalAmount: total,
      estimatedDelivery: selectedSlot,
    };

    sessionStorage.setItem("khoshdast_pending_checkout", JSON.stringify(draft));
    router.push("/payment/gateway");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="text-xs text-[#5C6B73] flex items-center gap-2">
          <Link href="/" className="hover:text-[#1B4965]">
            خانه
          </Link>
          <span>/</span>
          <Link href="/services" className="hover:text-[#1B4965]">
            رویدادها و خدمات
          </Link>
          <span>/</span>
          <span className="text-[#1B4965] font-semibold">{service.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Event Details */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-3xl border border-[#E8DFD1] overflow-hidden shadow-xs">
              <img
                src={service.imageUrl}
                alt={service.title}
                className="w-full h-72 object-cover"
              />
              <div className="p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="px-3 py-1 rounded-lg bg-[#0E7490] text-white font-bold">
                    {service.serviceTypeLabel} • {service.mode}
                  </span>
                  <span className="flex items-center gap-1 font-bold text-[#1F2933]">
                    <Star className="w-4 h-4 fill-[#D4A373] text-[#D4A373]" />
                    {new Intl.NumberFormat("fa-IR", {
                      minimumFractionDigits: 1,
                    }).format(
                      serviceReviews.length > 0
                        ? serviceReviews.reduce((s, r) => s + r.rating, 0) /
                            serviceReviews.length
                        : service.rating
                    )}{" "}
                    ({new Intl.NumberFormat("fa-IR").format(serviceReviews.length)}{" "}
                    رای)
                  </span>
                </div>

                <h1 className="text-2xl font-extrabold text-[#1B4965]">
                  {service.title}
                </h1>
                <p className="text-sm text-[#5C6B73] leading-relaxed">
                  {service.description}
                </p>

                <div className="grid grid-cols-3 gap-3 text-xs bg-[#FAF6F0] p-4 rounded-2xl border border-[#E8DFD1]">
                  <div>
                    <span className="text-[#5C6B73] flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#0E7490]" />
                      محل برگزاری
                    </span>
                    <span className="font-bold text-[#1F2933] mt-1 block">
                      {service.city}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#5C6B73] flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#0E7490]" />
                      مدت زمان
                    </span>
                    <span className="font-bold text-[#1F2933] mt-1 block">
                      {service.duration}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#5C6B73] flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-[#0E7490]" />
                      ظرفیت کل
                    </span>
                    <span className="font-bold text-[#1F2933] mt-1 block">
                      {new Intl.NumberFormat("fa-IR").format(service.maxCapacity)}{" "}
                      نفر
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#0E7490]/5 border border-[#0E7490]/20 text-xs text-[#1B4965]">
                  <strong>توضیحات و پیشنیازهای ارائه‌دهنده:</strong>{" "}
                  {service.requirements}
                </div>

                {booth && (
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-[#5C6B73]">
                      برگزارکننده:{" "}
                      <strong className="text-[#1B4965]">{booth.name}</strong>
                    </span>
                    <Link
                      href={`/booths/${booth.id}`}
                      className="text-xs font-bold text-[#0E7490] hover:underline"
                    >
                      مشاهده غرفه ←
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Service Reviews */}
            {serviceReviews.length > 0 && (
              <div className="bg-white rounded-3xl border border-[#E8DFD1] p-6 space-y-3">
                <h2 className="font-extrabold text-[#1B4965]">
                  تجربه شرکت‌کنندگان قبلی
                </h2>
                {serviceReviews.map((r) => (
                  <div
                    key={r.id}
                    className="p-3.5 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] text-xs space-y-1"
                  >
                    <div className="font-bold text-[#1F2933]">
                      {r.authorName}
                    </div>
                    <p className="text-[#5C6B73]">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right: Dedicated Reservation & Checkout Form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleProceedToPayment}
              className="bg-white rounded-3xl border border-[#0E7490]/25 p-6 shadow-sm space-y-4 sticky top-24"
            >
              <h2 className="text-lg font-extrabold text-[#1B4965] flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#0E7490]" />
                فرم رزرو اختصاصی رویداد / خدمت
              </h2>

              <div>
                <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                  انتخاب سانس و زمان برگزاری
                </label>
                <select
                  value={selectedSlot}
                  onChange={(e) => setSelectedSlot(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-[#E8DFD1] text-sm bg-[#FAF6F0]"
                >
                  {service.availableSlots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                  تعداد نفرات / تعداد اثر
                </label>
                <select
                  value={people}
                  onChange={(e) => setPeople(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-xl border border-[#E8DFD1] text-sm bg-[#FAF6F0]"
                >
                  {Array.from(
                    { length: Math.max(1, service.maxCapacity) },
                    (_, i) => i + 1
                  ).map((n) => (
                    <option key={n} value={n}>
                      {new Intl.NumberFormat("fa-IR").format(n)} نفر
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                  توضیحات یا درخواست اختصاصی (اختیاری)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="مثلاً: رنگ چرم قهوه‌ای با حکاکی..."
                  className="w-full h-10 px-3 rounded-xl border border-[#E8DFD1] text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[#E8DFD1]">
                <input
                  type="text"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="نام و نام خانوادگی"
                  required
                  className="h-10 px-3 rounded-xl border border-[#E8DFD1] text-xs"
                />
                <div className="flex gap-1.5">
                  <input
                    type="tel"
                    dir="ltr"
                    value={buyerPhone}
                    onChange={(e) => {
                      setBuyerPhone(e.target.value);
                      if (!user) setOtpSent(false);
                    }}
                    placeholder="09123456789"
                    required
                    className="flex-1 h-10 px-3 rounded-xl border border-[#E8DFD1] text-xs text-left"
                  />
                  {!otpSent && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!/^09\d{9}$/.test(normalizeDigits(buyerPhone.trim()))) {
                          setError("شماره موبایل معتبر نیست.");
                          return;
                        }
                        setError(null);
                        setOtpSent(true);
                      }}
                      className="px-2.5 h-10 rounded-xl bg-[#0E7490] text-white text-[11px] font-bold shrink-0 cursor-pointer"
                    >
                      ارسال کد
                    </button>
                  )}
                </div>
              </div>

              {!user && otpSent && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-[#5C6B73]">
                      کد تایید موبایل (OTP)
                    </label>
                    <span className="text-[11px] font-bold text-[#0E7490]">
                      تستی: ۷۸۹۲
                    </span>
                  </div>
                  <input
                    type="text"
                    dir="ltr"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="7892"
                    required
                    className="w-full h-10 px-3 rounded-xl border border-[#E8DFD1] text-xs text-left tracking-widest"
                  />
                </div>
              )}

              <div className="bg-[#FAF6F0] p-4 rounded-2xl border border-[#E8DFD1] space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#5C6B73]">مبلغ رزرو:</span>
                  <span className="font-semibold">{formatToman(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C6B73]">۱۰٪ مالیات بر ارزش افزوده:</span>
                  <span className="font-semibold">{formatToman(tax)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E8DFD1] text-sm font-extrabold text-[#1B4965]">
                  <span>جمع قابل پرداخت:</span>
                  <span>{formatToman(total)}</span>
                </div>
              </div>

              {error && (
                <div className="text-xs text-[#C85A32] font-semibold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-[#0E7490] hover:bg-[#1B4965] text-white font-bold text-sm shadow-md transition cursor-pointer"
              >
                تایید رزرو و انتقال به درگاه پرداخت
              </button>

              <div className="flex items-center gap-1.5 text-[11px] text-[#5C6B73]">
                <ShieldCheck className="w-4 h-4 text-[#0E7490]" />
                <span>تضمین بازگشت وجه در صورت لغو یا عدم برگزاری</span>
              </div>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
