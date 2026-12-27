"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  PackageCheck,
  Clock,
  CheckCircle2,
  XCircle,
  MessageSquarePlus,
  RefreshCw,
} from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatToman } from "@/data/seed";
import { FulfillmentStatus } from "@/types/marketplace";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const STEPS: FulfillmentStatus[] = [
  "ثبت شده",
  "در حال آماده‌سازی",
  "تحویل به پست",
  "تحویل شده",
];

export default function OrdersPage() {
  const { orders, tickets, updateOrderPaymentStatus, addTicket } =
    useMarketplace();
  const [ticketOrderId, setTicketOrderId] = useState(orders[0]?.id ?? "");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    addTicket({
      orderId: ticketOrderId || undefined,
      subject: subject.trim(),
      message: message.trim(),
    });
    setSubject("");
    setMessage("");
    setToast("تیکت پشتیبانی شما ثبت شد و همکاران ما به‌زودی پاسخ می‌دهند.");
    setTimeout(() => setToast(null), 4000);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {toast && (
        <div className="fixed bottom-5 left-5 z-50 bg-[#1B4965] text-white px-4 py-3 rounded-2xl shadow-xl text-xs sm:text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#D4A373]" />
          <span>{toast}</span>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1B4965]">
            پیگیری سفارش‌ها، رزروها و پشتیبانی
          </h1>
          <p className="text-xs sm:text-sm text-[#5C6B73] mt-1">
            وضعیت آماده‌سازی، زمان تحویل مرسوله و ارتباط مستقیم با پشتیبانی
            خوش‌دست
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Orders List */}
          <div className="lg:col-span-7 space-y-5">
            {orders.map((order) => {
              const currentStepIdx = STEPS.indexOf(order.fulfillmentStatus);
              return (
                <div
                  key={order.id}
                  className="bg-white rounded-3xl border border-[#E8DFD1] p-6 space-y-4 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E8DFD1]">
                    <div>
                      <span className="text-xs text-[#5C6B73]">
                        کد سفارش:{" "}
                      </span>
                      <strong className="text-sm text-[#1B4965]">
                        {order.id}
                      </strong>
                      <span className="text-xs text-[#5C6B73] mr-3">
                        ({order.kind === "service" ? "رزرو رویداد/خدمت" : "خرید محصول"})
                      </span>
                    </div>

                    {order.paymentStatus === "success" && (
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        پرداخت موفق
                      </span>
                    )}
                    {order.paymentStatus === "pending" && (
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 text-xs font-bold flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          در انتظار تعیین وضعیت
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateOrderPaymentStatus(order.id, "success")
                          }
                          className="px-2.5 py-1 rounded-lg bg-[#0E7490] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          استعلام و تایید تست
                        </button>
                      </div>
                    )}
                    {order.paymentStatus === "failed" && (
                      <span className="px-2.5 py-1 rounded-lg bg-red-100 text-[#C85A32] text-xs font-bold flex items-center gap-1">
                        <XCircle className="w-3.5 h-3.5" />
                        پرداخت ناموفق
                      </span>
                    )}
                  </div>

                  {/* Items */}
                  <div className="space-y-2.5">
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="w-12 h-12 rounded-xl object-cover bg-[#F3ECE1]"
                          />
                          <div>
                            <Link
                              href={
                                order.kind === "service"
                                  ? `/services/${item.productId}`
                                  : `/products/${item.productId}`
                              }
                              className="font-bold text-[#1F2933] hover:text-[#1B4965]"
                            >
                              {item.title}
                            </Link>
                            <div className="text-[#5C6B73]">
                              تعداد:{" "}
                              {new Intl.NumberFormat("fa-IR").format(
                                item.quantity
                              )}
                            </div>
                          </div>
                        </div>
                        <span className="font-bold text-[#1B4965]">
                          {formatToman(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Fulfillment Timeline */}
                  {order.paymentStatus === "success" && (
                    <div className="pt-3 border-t border-[#E8DFD1] space-y-2">
                      <div className="flex items-center justify-between text-xs text-[#5C6B73]">
                        <span className="flex items-center gap-1 font-semibold text-[#1B4965]">
                          <PackageCheck className="w-4 h-4 text-[#0E7490]" />
                          وضعیت ارسال: {order.fulfillmentStatus}
                        </span>
                        <span>زمان تخمینی تحویل: {order.estimatedDelivery}</span>
                      </div>
                      <div className="grid grid-cols-4 gap-2 pt-1">
                        {STEPS.map((st, idx) => (
                          <div key={st} className="space-y-1">
                            <div
                              className={`h-2 rounded-full ${
                                idx <= currentStepIdx
                                  ? "bg-[#0E7490]"
                                  : "bg-[#E8DFD1]"
                              }`}
                            />
                            <span className="block text-[10px] text-center text-[#5C6B73]">
                              {st}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C6B73]">
                    <span>تاریخ ثبت: {order.createdAt}</span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedOrderId(
                            expandedOrderId === order.id ? null : order.id
                          )
                        }
                        className="text-[#0E7490] font-bold hover:underline cursor-pointer"
                      >
                        {expandedOrderId === order.id
                          ? "بستن جزئیات"
                          : "مشاهده جزئیات کامل"}
                      </button>
                      <span className="font-extrabold text-sm text-[#1B4965]">
                        مبلغ کل: {formatToman(order.totalAmount)}
                      </span>
                    </div>
                  </div>

                  {expandedOrderId === order.id && (
                    <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] text-xs space-y-1.5">
                      <div>
                        <span className="text-[#5C6B73]">خریدار: </span>
                        <span className="font-semibold text-[#1F2933]">
                          {order.buyerName} ({order.buyerPhone})
                        </span>
                      </div>
                      {order.address && (
                        <div>
                          <span className="text-[#5C6B73]">آدرس ارسال: </span>
                          <span className="font-semibold text-[#1F2933]">
                            {order.address}
                          </span>
                        </div>
                      )}
                      {order.deliverySlot && (
                        <div>
                          <span className="text-[#5C6B73]">زمان انتخابی: </span>
                          <span className="font-semibold text-[#1F2933]">
                            {order.deliverySlot}
                          </span>
                        </div>
                      )}
                      <div className="pt-2 border-t border-[#E8DFD1] grid grid-cols-3 gap-2">
                        <div>جمع اقلام: {formatToman(order.subtotal)}</div>
                        <div>ارسال: {formatToman(order.shippingTotal)}</div>
                        <div>مالیات (۱۰٪): {formatToman(order.taxAmount)}</div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Support Ticketing */}
          <div className="lg:col-span-5 space-y-5">
            <form
              onSubmit={handleTicketSubmit}
              className="bg-white rounded-3xl border border-[#E8DFD1] p-6 space-y-4"
            >
              <h2 className="text-lg font-extrabold text-[#1B4965] flex items-center gap-2">
                <MessageSquarePlus className="w-5 h-5 text-[#C85A32]" />
                ارسال تیکت به پشتیبانی خوش‌دست
              </h2>

              <div>
                <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                  مربوط به سفارش
                </label>
                <select
                  value={ticketOrderId}
                  onChange={(e) => setTicketOrderId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[#E8DFD1] text-xs bg-[#FAF6F0]"
                >
                  <option value="">سوال عمومی / بدون شماره سفارش</option>
                  {orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.id} ({formatToman(o.totalAmount)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                  موضوع تیکت
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                  placeholder="مثلاً: پیگیری زمان ارسال یا تغییر آدرس"
                  className="w-full h-10 px-3 rounded-xl border border-[#E8DFD1] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                  توضیحات پیام
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  rows={3}
                  placeholder="پیام خود را بنویسید..."
                  className="w-full p-3 rounded-xl border border-[#E8DFD1] text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-[#1B4965] hover:bg-[#0E7490] text-white font-bold text-sm transition cursor-pointer"
              >
                ثبت تیکت پشتیبانی
              </button>
            </form>

            {/* Existing Tickets */}
            <div className="bg-white rounded-3xl border border-[#E8DFD1] p-6 space-y-3">
              <h3 className="font-bold text-sm text-[#1B4965]">
                تیکت‌های ثبت‌شده شما
              </h3>
              {tickets.map((t) => (
                <div
                  key={t.id}
                  className="p-3.5 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#1F2933]">{t.subject}</span>
                    <span className="px-2.5 py-1 rounded-md bg-[#0E7490]/10 text-[#0E7490] font-semibold text-[11px] whitespace-nowrap shrink-0">
                      {t.status}
                    </span>
                  </div>
                  <p className="text-[#5C6B73]">{t.message}</p>
                  {t.reply && (
                    <div className="p-2.5 rounded-xl bg-white border border-[#E8DFD1] text-[#1B4965]">
                      پاسخ پشتیبانی: {t.reply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
