"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, Clock, ShieldCheck, Loader2 } from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatToman } from "@/data/seed";
import { Order, PaymentStatus } from "@/types/marketplace";

export default function SimulatedGatewayPage() {
  const router = useRouter();
  const { placeOrder } = useMarketplace();
  const [draft, setDraft] = useState<
    Omit<Order, "id" | "createdAt" | "paymentStatus" | "fulfillmentStatus"> | null
  >(null);
  const [isProcessingPending, setIsProcessingPending] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem("khoshdast_pending_checkout");
    if (raw) {
      try {
        setDraft(JSON.parse(raw));
      } catch {
        setDraft(null);
      }
    }
  }, []);

  const handleSimulate = (status: PaymentStatus) => {
    if (!draft) return;
    setIsProcessingPending(true);
    setTimeout(() => {
      const order = placeOrder({
        ...draft,
        paymentStatus: status,
        fulfillmentStatus: "ثبت شده",
      });
      if (status !== "failed") {
        sessionStorage.removeItem("khoshdast_pending_checkout");
      }
      const trxCode = `TRX-${Math.floor(100000 + Math.random() * 900000)}`;
      router.push(
        `/payment/result?status=${status}&orderId=${order.id}&trx=${trxCode}`
      );
    }, 2200);
  };

  if (!draft) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-4">
        <h1 className="text-xl font-bold text-[#1B4965]">
          تراکنشی برای پرداخت یافت نشد
        </h1>
        <button
          type="button"
          onClick={() => router.push("/")}
          className="px-5 py-2.5 rounded-xl bg-[#1B4965] text-white text-sm font-bold cursor-pointer"
        >
          بازگشت به صفحه اصلی
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF6F0] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full border border-[#E8DFD1] shadow-xl p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2 pb-4 border-b border-[#E8DFD1]">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0E7490]/10 text-[#0E7490] text-xs font-bold">
            <ShieldCheck className="w-4 h-4" />
            شبیه‌ساز درگاه پرداخت بانکی (محیط تست)
          </div>
          <h1 className="text-xl font-extrabold text-[#1B4965]">
            پرداخت فاکتور «خوش‌دست»
          </h1>
          <p className="text-xs text-[#5C6B73]">
            خریدار: {draft.buyerName} ({draft.buyerPhone})
          </p>
        </div>

        <div className="bg-[#FAF6F0] p-4 rounded-2xl border border-[#E8DFD1] flex items-center justify-between">
          <span className="text-sm font-semibold text-[#5C6B73]">
            مبلغ قابل پرداخت:
          </span>
          <span className="text-xl font-extrabold text-[#1B4965]">
            {formatToman(draft.totalAmount)}
          </span>
        </div>

        {isProcessingPending ? (
          <div className="py-8 text-center space-y-3">
            <Loader2 className="w-10 h-10 text-[#0E7490] animate-spin mx-auto" />
            <p className="text-sm font-bold text-[#1B4965]">
              در انتظار تعیین وضعیت تراکنش از سوی بانک...
            </p>
            <p className="text-xs text-[#5C6B73]">
              لطفاً چند لحظه صبر کنید
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-[#5C6B73] text-center">
              پس از کلیک، ابتدا وضعیت «در انتظار» شبیه‌سازی شده و سپس نتیجه
              انتخابی شما نمایش داده می‌شود:
            </p>

            <button
              type="button"
              onClick={() => handleSimulate("success")}
              className="w-full h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>شبیه‌سازی پرداخت موفق</span>
            </button>

            <button
              type="button"
              onClick={() => handleSimulate("pending")}
              className="w-full h-12 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Clock className="w-5 h-5" />
              <span>ماندن در وضعیت در انتظار تعیین وضعیت</span>
            </button>

            <button
              type="button"
              onClick={() => handleSimulate("failed")}
              className="w-full h-12 rounded-xl bg-[#C85A32] hover:bg-[#b04b27] text-white font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <XCircle className="w-5 h-5" />
              <span>شبیه‌سازی پرداخت ناموفق</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
