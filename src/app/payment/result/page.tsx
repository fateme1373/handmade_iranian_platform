"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, XCircle, Clock } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

function PaymentResultContent() {
  const searchParams = useSearchParams();
  const status = searchParams.get("status") ?? "success";
  const orderId = searchParams.get("orderId") ?? "";
  const trx = searchParams.get("trx") ?? "TRX-849210";

  return (
    <div className="bg-white rounded-3xl max-w-lg w-full border border-[#E8DFD1] shadow-sm p-8 text-center space-y-5">
      {status === "success" && (
        <>
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#1B4965]">
            پرداخت با موفقیت انجام شد!
          </h1>
          <p className="text-sm text-[#5C6B73] leading-relaxed">
            سفارش شما با کد رهگیری{" "}
            <strong className="text-[#1B4965]">{orderId}</strong> ثبت شد و به
            غرفه‌دار اطلاع داده شد.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/orders"
              className="px-6 py-3 rounded-xl bg-[#1B4965] text-white text-sm font-bold"
            >
              پیگیری وضعیت سفارش
            </Link>
            <Link
              href="/"
              className="px-5 py-3 rounded-xl border border-[#E8DFD1] text-[#1F2933] text-sm font-semibold"
            >
              بازگشت به خانه
            </Link>
          </div>
        </>
      )}

      {status === "failed" && (
        <>
          <div className="w-16 h-16 rounded-2xl bg-red-100 text-[#C85A32] mx-auto flex items-center justify-center">
            <XCircle className="w-9 h-9" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#C85A32]">
            پرداخت ناموفق بود
          </h1>
          <p className="text-sm text-[#5C6B73] leading-relaxed">
            تراکنش انجام نشد. نگران نباشید؛ هیچ مبلغی کسر نشده و اقلام سبد خرید
            شما کاملاً حفظ شده است.
          </p>
          <div className="bg-[#FAF6F0] p-3 rounded-xl border border-[#E8DFD1] text-xs text-[#1F2933]">
            کد رهگیری تراکنش ناموفق: <strong>{trx}</strong>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/payment/gateway"
              className="px-6 py-3 rounded-xl bg-[#C85A32] text-white text-sm font-bold"
            >
              تلاش مجدد برای پرداخت
            </Link>
            <Link
              href="/cart"
              className="px-5 py-3 rounded-xl border border-[#E8DFD1] text-[#1F2933] text-sm font-semibold"
            >
              بازگشت به سبد خرید
            </Link>
          </div>
        </>
      )}

      {status === "pending" && (
        <>
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 mx-auto flex items-center justify-center">
            <Clock className="w-9 h-9" />
          </div>
          <h1 className="text-2xl font-extrabold text-amber-700">
            تراکنش در انتظار تعیین وضعیت است
          </h1>
          <p className="text-sm text-[#5C6B73] leading-relaxed">
            سفارش شما با کد{" "}
            <strong className="text-[#1B4965]">{orderId}</strong> در حالت
            «در انتظار تایید بانکی» ثبت شد. در صفحه پیگیری سفارش می‌توانید
            وضعیت آن را مجدداً استعلام بگیرید.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/orders"
              className="px-6 py-3 rounded-xl bg-[#0E7490] text-white text-sm font-bold"
            >
              مشاهده و استعلام در سفارش‌ها
            </Link>
            <Link
              href="/"
              className="px-5 py-3 rounded-xl border border-[#E8DFD1] text-[#1F2933] text-sm font-semibold"
            >
              بازگشت به خانه
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

export default function PaymentResultPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-4 py-12">
        <Suspense
          fallback={
            <div className="text-sm text-[#5C6B73]">در حال بارگذاری نتیجه...</div>
          }
        >
          <PaymentResultContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
