"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Trash2, ShoppingBag, ArrowLeft, Truck, Store } from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatToman, getDiscountedPrice } from "@/data/seed";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function CartPage() {
  const { cart, products, booths, updateCartQuantity, removeFromCart } =
    useMarketplace();

  const boothMap = useMemo(
    () => Object.fromEntries(booths.map((b) => [b.id, b])),
    [booths]
  );

  const groupedByBooth = useMemo(() => {
    const groups: Record<
      string,
      Array<{
        product: NonNullable<ReturnType<typeof products.find>>;
        quantity: number;
        unitPrice: number;
      }>
    > = {};

    for (const item of cart) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) continue;
      const unitPrice = getDiscountedPrice(
        product.price,
        product.discountPercent
      );
      if (!groups[product.boothId]) groups[product.boothId] = [];
      groups[product.boothId].push({
        product,
        quantity: item.quantity,
        unitPrice,
      });
    }
    return groups;
  }, [cart, products]);

  const subtotal = useMemo(() => {
    return Object.values(groupedByBooth)
      .flat()
      .reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0);
  }, [groupedByBooth]);

  const shippingTotal = useMemo(() => {
    return Object.entries(groupedByBooth).reduce((sum, [boothId, items]) => {
      const boothFee = boothMap[boothId]?.shippingFee ?? 65000;
      const override = items[0]?.product.shippingFeeOverride;
      return sum + (override ?? boothFee);
    }, 0);
  }, [groupedByBooth, boothMap]);

  const taxAmount = Math.round((subtotal + shippingTotal) * 0.1);
  const grandTotal = subtotal + shippingTotal + taxAmount;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1B4965]">
          سبد خرید محصولات دست‌ساز
        </h1>

        {cart.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E8DFD1] p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-[#FAF6F0] text-[#1B4965] mx-auto flex items-center justify-center">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-bold text-[#1F2933]">
              سبد خرید شما در حال حاضر خالی است
            </h2>
            <p className="text-sm text-[#5C6B73]">
              می‌توانید از بازارچه آثار دست‌ساز دیدن کنید یا برای رزرو رویدادها
              به بخش رویدادها بروید.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Link
                href="/products"
                className="px-6 py-3 rounded-xl bg-[#1B4965] text-white text-sm font-bold"
              >
                مشاهده محصولات
              </Link>
              <Link
                href="/services"
                className="px-6 py-3 rounded-xl border border-[#0E7490] text-[#0E7490] text-sm font-bold"
              >
                رویدادها و خدمات
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Grouped Items */}
            <div className="lg:col-span-8 space-y-5">
              {Object.entries(groupedByBooth).map(([boothId, items]) => {
                const booth = boothMap[boothId];
                const boothShipping =
                  items[0]?.product.shippingFeeOverride ??
                  booth?.shippingFee ??
                  65000;
                return (
                  <div
                    key={boothId}
                    className="bg-white rounded-3xl border border-[#E8DFD1] p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E8DFD1]">
                      <div className="flex items-center gap-2 font-bold text-sm text-[#1B4965]">
                        <Store className="w-4 h-4 text-[#0E7490]" />
                        <span>غرفه: {booth?.name ?? "هنرمند"}</span>
                      </div>
                      <span className="text-xs text-[#5C6B73] flex items-center gap-1">
                        <Truck className="w-3.5 h-3.5 text-[#C85A32]" />
                        هزینه ارسال این غرفه: {formatToman(boothShipping)}
                      </span>
                    </div>

                    <div className="space-y-4">
                      {items.map(({ product, quantity, unitPrice }) => (
                        <div
                          key={product.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3.5">
                            <img
                              src={product.imageUrl}
                              alt={product.title}
                              className="w-20 h-20 rounded-2xl object-cover bg-[#F3ECE1] shrink-0"
                            />
                            <div className="space-y-1">
                              <Link
                                href={`/products/${product.id}`}
                                className="font-bold text-sm text-[#1F2933] hover:text-[#1B4965]"
                              >
                                {product.title}
                              </Link>
                              <div className="text-xs text-[#5C6B73]">
                                قیمت واحد: {formatToman(unitPrice)}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-4">
                            <div className="flex items-center border border-[#E8DFD1] rounded-xl bg-[#FAF6F0]">
                              <button
                                type="button"
                                onClick={() =>
                                  updateCartQuantity(product.id, quantity - 1)
                                }
                                className="w-8 h-9 font-bold text-[#1B4965] cursor-pointer"
                              >
                                -
                              </button>
                              <span className="w-8 text-center text-xs font-bold">
                                {new Intl.NumberFormat("fa-IR").format(quantity)}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateCartQuantity(product.id, quantity + 1)
                                }
                                className="w-8 h-9 font-bold text-[#1B4965] cursor-pointer"
                              >
                                +
                              </button>
                            </div>

                            <div className="font-extrabold text-sm text-[#1B4965] min-w-24 text-left">
                              {formatToman(unitPrice * quantity)}
                            </div>

                            <button
                              type="button"
                              onClick={() => removeFromCart(product.id)}
                              className="p-2 text-[#5C6B73] hover:text-[#C85A32] cursor-pointer"
                              aria-label="حذف"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Summary */}
            <div className="lg:col-span-4">
              <div className="bg-white rounded-3xl border border-[#E8DFD1] p-6 space-y-4 sticky top-24">
                <h2 className="text-lg font-extrabold text-[#1B4965]">
                  خلاصه فاکتور
                </h2>
                <div className="space-y-2.5 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#5C6B73]">جمع کل آثار:</span>
                    <span className="font-semibold">
                      {formatToman(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5C6B73]">
                      مجموع هزینه ارسال غرفه‌ها:
                    </span>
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
                    <span>{formatToman(grandTotal)}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="w-full h-12 rounded-xl bg-[#C85A32] hover:bg-[#b04b27] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition"
                >
                  <span>ادامه و انتخاب زمان ارسال</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
