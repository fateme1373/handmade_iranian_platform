"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Star,
  MapPin,
  ShieldCheck,
  Award,
  ShoppingBag,
  Eye,
  MessageCircleQuestion,
  CheckCircle2,
  Truck,
  AlertCircle,
  Play,
} from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatToman, getDiscountedPrice } from "@/data/seed";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const {
    products,
    booths,
    reviews,
    questions,
    orders,
    user,
    incrementProductView,
    addToCart,
    addReview,
    addQuestion,
  } = useMarketplace();

  const product = useMemo(
    () => products.find((p) => p.id === params.id),
    [products, params.id]
  );
  const booth = useMemo(
    () => booths.find((b) => b.id === product?.boothId),
    [booths, product]
  );
  const productReviews = useMemo(
    () => reviews.filter((r) => r.targetId === params.id),
    [reviews, params.id]
  );
  const productQuestions = useMemo(
    () => questions.filter((q) => q.targetId === params.id),
    [questions, params.id]
  );

  const viewIncrementedRef = useRef<string | null>(null);
  useEffect(() => {
    if (product && viewIncrementedRef.current !== product.id) {
      viewIncrementedRef.current = product.id;
      incrementProductView(product.id);
    }
  }, [product, incrementProductView]);

  const [quantity, setQuantity] = useState(1);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  // Review form
  const [revName, setRevName] = useState(user?.fullName ?? "");
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");

  // Question form
  const [qName, setQName] = useState(user?.fullName ?? "");
  const [qText, setQText] = useState("");

  const hasPurchased = useMemo(
    () =>
      orders.some(
        (o) =>
          o.paymentStatus === "success" &&
          o.items.some((i) => i.productId === params.id)
      ),
    [orders, params.id]
  );

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
          <h1 className="text-2xl font-extrabold text-[#1B4965]">
            محصول مورد نظر پیدا نشد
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

  const finalPrice = getDiscountedPrice(product.price, product.discountPercent);
  const shippingFee = product.shippingFeeOverride ?? booth?.shippingFee ?? 65000;
  const isLowStock = product.stock > 0 && product.stock <= 3;

  const handleAdd = () => {
    addToCart(product.id, quantity);
    setToast("محصول با موفقیت به سبد خرید اضافه شد.");
    setTimeout(() => setToast(null), 3500);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revComment.trim()) return;
    addReview(
      product.id,
      revName.trim() || user?.fullName || "خریدار خوش‌دست",
      revRating,
      revComment.trim()
    );
    setRevComment("");
    setToast("دیدگاه شما با موفقیت ثبت شد.");
    setTimeout(() => setToast(null), 3500);
  };

  const handleQuestionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qText.trim()) return;
    addQuestion(
      product.id,
      qName.trim() || user?.fullName || "کاربر مهمان",
      qText.trim()
    );
    setQText("");
    setToast("پرسش شما برای غرفه‌دار ارسال شد.");
    setTimeout(() => setToast(null), 3500);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {toast && (
        <div className="fixed bottom-5 left-5 z-50 bg-[#1B4965] text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-xs sm:text-sm">
          <CheckCircle2 className="w-4 h-4 text-[#D4A373]" />
          <span>{toast}</span>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {/* Breadcrumb */}
        <div className="text-xs text-[#5C6B73] flex items-center gap-2">
          <Link href="/" className="hover:text-[#1B4965]">
            خانه
          </Link>
          <span>/</span>
          <Link href="/products" className="hover:text-[#1B4965]">
            محصولات
          </Link>
          <span>/</span>
          <span className="text-[#1B4965] font-semibold">{product.title}</span>
        </div>

        {/* Main Product Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white rounded-3xl border border-[#E8DFD1] p-6 sm:p-8 shadow-xs">
          {/* Image / Video Carousel */}
          <div className="lg:col-span-5 space-y-3">
            {(() => {
              const gallery =
                product.imageUrls && product.imageUrls.length > 0
                  ? product.imageUrls
                  : [product.imageUrl];
              const currentSrc = gallery[activeImgIdx] ?? gallery[0];
              return (
                <>
                  <div className="relative aspect-square rounded-2xl overflow-hidden bg-[#F3ECE1] border border-[#E8DFD1]">
                    <img
                      src={currentSrc}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                    {product.hasVideo && (
                      <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-xl bg-black/70 text-white text-xs flex items-center gap-1.5">
                        <Play className="w-3.5 h-3.5 fill-white" />
                        <span>دارای ویدیوی معرفی اثر</span>
                      </div>
                    )}
                  </div>
                  {gallery.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {gallery.map((src, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActiveImgIdx(idx)}
                          className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer ${
                            activeImgIdx === idx
                              ? "border-[#1B4965]"
                              : "border-[#E8DFD1] opacity-70"
                          }`}
                        >
                          <img src={src} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </>
              );
            })()}
          </div>

          {/* Info & Actions */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold px-3 py-1 rounded-lg bg-[#0E7490]/10 text-[#0E7490] flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  ساخت {product.city}
                </span>
                <div className="flex items-center gap-3 text-xs text-[#5C6B73]">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5 text-[#0E7490]" />
                    {new Intl.NumberFormat("fa-IR").format(product.views)} بازدید
                  </span>
                  <span className="flex items-center gap-1 font-bold text-[#1F2933]">
                    <Star className="w-4 h-4 fill-[#D4A373] text-[#D4A373]" />
                    {new Intl.NumberFormat("fa-IR", {
                      minimumFractionDigits: 1,
                    }).format(
                      productReviews.length > 0
                        ? productReviews.reduce((s, r) => s + r.rating, 0) /
                            productReviews.length
                        : product.rating
                    )}{" "}
                    ({new Intl.NumberFormat("fa-IR").format(productReviews.length)}{" "}
                    رای)
                  </span>
                </div>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1B4965] leading-snug">
                {product.title}
              </h1>

              <p className="text-sm sm:text-base text-[#5C6B73] leading-relaxed">
                {product.description}
              </p>

              {/* Specs */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-[#FAF6F0] p-4 rounded-2xl border border-[#E8DFD1]">
                <div>
                  <span className="text-[#5C6B73] block">جنس و متریال</span>
                  <span className="font-bold text-[#1F2933] mt-0.5 block">
                    {product.material}
                  </span>
                </div>
                <div>
                  <span className="text-[#5C6B73] block">هزینه ارسال غرفه</span>
                  <span className="font-bold text-[#1F2933] mt-0.5 block">
                    {formatToman(shippingFee)}
                  </span>
                </div>
                <div>
                  <span className="text-[#5C6B73] block">زمان آماده‌سازی</span>
                  <span className="font-bold text-[#1F2933] mt-0.5 block">
                    {new Intl.NumberFormat("fa-IR").format(
                      booth?.preparationDays ?? 2
                    )}{" "}
                    روز
                  </span>
                </div>
              </div>

              {/* Booth Card */}
              {booth && (
                <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl border border-[#E8DFD1] bg-white">
                  <div className="flex items-center gap-3">
                    <img
                      src={booth.avatarUrl}
                      alt={booth.name}
                      className="w-12 h-12 rounded-full object-cover border border-[#D4A373]"
                    />
                    <div>
                      <div className="font-bold text-sm text-[#1B4965] flex items-center gap-2">
                        <span>{booth.name}</span>
                        {booth.badges[0] && (
                          <span className="text-[11px] px-2 py-0.5 rounded-md bg-[#D4A373]/25 text-[#1B4965] flex items-center gap-1">
                            <Award className="w-3 h-3" />
                            {booth.badges[0]}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#5C6B73]">
                        {booth.ownerName} •{" "}
                        {new Intl.NumberFormat("fa-IR").format(booth.totalSales)}{" "}
                        فروش موفق
                      </div>
                    </div>
                  </div>
                  <Link
                    href={`/booths/${booth.id}`}
                    className="px-4 py-2 rounded-xl border border-[#1B4965]/25 text-xs font-bold text-[#1B4965] hover:bg-[#1B4965] hover:text-white transition"
                  >
                    مشاهده غرفه و رویدادها
                  </Link>
                </div>
              )}
            </div>

            {/* Price & Add to Cart */}
            <div className="pt-4 border-t border-[#E8DFD1] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  {product.discountPercent ? (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-[#5C6B73] line-through">
                        {formatToman(product.price)}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#C85A32] text-white text-xs font-bold">
                        {new Intl.NumberFormat("fa-IR").format(
                          product.discountPercent
                        )}
                        ٪ تخفیف
                      </span>
                    </div>
                  ) : null}
                  <div className="text-2xl font-extrabold text-[#1B4965] mt-0.5">
                    {formatToman(finalPrice)}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-[#E8DFD1] rounded-xl bg-[#FAF6F0]">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="w-9 h-10 font-bold text-[#1B4965] cursor-pointer"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-sm font-bold">
                      {new Intl.NumberFormat("fa-IR").format(quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(product.stock, q + 1))
                      }
                      className="w-9 h-10 font-bold text-[#1B4965] cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={product.stock === 0}
                    onClick={handleAdd}
                    className={`px-6 h-11 rounded-xl font-bold text-sm flex items-center gap-2 transition cursor-pointer ${
                      product.stock === 0
                        ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                        : "bg-[#C85A32] hover:bg-[#b04b27] text-white shadow-md"
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      {product.stock === 0 ? "ناموجود" : "افزودن به سبد خرید"}
                    </span>
                  </button>
                </div>
              </div>

              {isLowStock && (
                <div className="text-xs font-semibold text-[#C85A32] flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
                  <span>
                    تنها {new Intl.NumberFormat("fa-IR").format(product.stock)}{" "}
                    عدد از این اثر باقی مانده است.
                  </span>
                </div>
              )}

              {/* Platform Guarantee Strip */}
              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-[#0E7490] font-medium">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" />
                  تضمین اصالت دست‌ساز و بازگشت وجه خوش‌دست
                </span>
                <span className="flex items-center gap-1">
                  <Truck className="w-4 h-4" />
                  بسته‌بندی ایمن و پیگیری تا لحظه تحویل
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Q&A (No direct phone) + Verified Reviews */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Questions & FAQ */}
          <section className="bg-white rounded-3xl border border-[#E8DFD1] p-6 space-y-5">
            <div className="flex items-center gap-2">
              <MessageCircleQuestion className="w-5 h-5 text-[#0E7490]" />
              <h2 className="text-lg font-extrabold text-[#1B4965]">
                پرسش و پاسخ و هماهنگی امن با غرفه‌دار
              </h2>
            </div>
            <p className="text-xs text-[#5C6B73]">
              برای حفظ امنیت معامله، ارتباط پیش از خرید تنها از طریق بخش پرسش
              و پاسخ داخل پلتفرم انجام می‌شود.
            </p>

            <form onSubmit={handleQuestionSubmit} className="space-y-3">
              <input
                type="text"
                value={qName}
                onChange={(e) => setQName(e.target.value)}
                placeholder="نام شما (اختیاری)"
                className="w-full h-10 px-3 rounded-xl border border-[#E8DFD1] text-xs"
              />
              <textarea
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                placeholder="سوال خود درباره ابعاد، بسته‌بندی یا ارسال را بپرسید..."
                rows={2}
                required
                className="w-full p-3 rounded-xl border border-[#E8DFD1] text-xs"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#0E7490] hover:bg-[#1B4965] text-white text-xs font-bold cursor-pointer"
              >
                ارسال پرسش
              </button>
            </form>

            <div className="space-y-3 pt-2">
              {productQuestions.length === 0 ? (
                <p className="text-xs text-[#5C6B73]">
                  هنوز پرسشی ثبت نشده است. اولین سوال را بپرسید!
                </p>
              ) : (
                productQuestions.map((q) => (
                  <div
                    key={q.id}
                    className="p-3.5 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] space-y-2 text-xs"
                  >
                    <div className="font-bold text-[#1F2933]">
                      {q.authorName}: {q.question}
                    </div>
                    {q.answer ? (
                      <div className="text-[#0E7490] bg-white p-2.5 rounded-xl border border-[#0E7490]/15">
                        پاسخ غرفه‌دار: {q.answer}
                      </div>
                    ) : (
                      <div className="text-[#5C6B73] italic">
                        در انتظار پاسخ غرفه‌دار...
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Verified Buyer Reviews */}
          <section className="bg-white rounded-3xl border border-[#E8DFD1] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#1B4965] flex items-center gap-2">
                <Star className="w-5 h-5 fill-[#D4A373] text-[#D4A373]" />
                نظرات خریداران ({new Intl.NumberFormat("fa-IR").format(productReviews.length)})
              </h2>
            </div>

            {hasPurchased ? (
              <form onSubmit={handleReviewSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    placeholder="نام شما"
                    className="h-10 px-3 rounded-xl border border-[#E8DFD1] text-xs"
                  />
                  <select
                    value={revRating}
                    onChange={(e) => setRevRating(Number(e.target.value))}
                    className="h-10 px-3 rounded-xl border border-[#E8DFD1] text-xs bg-white"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>
                        امتیاز {new Intl.NumberFormat("fa-IR").format(r)} از ۵
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  value={revComment}
                  onChange={(e) => setRevComment(e.target.value)}
                  placeholder="تجربه خرید و کیفیت این اثر را بنویسید..."
                  rows={2}
                  required
                  className="w-full p-3 rounded-xl border border-[#E8DFD1] text-xs"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#1B4965] hover:bg-[#0E7490] text-white text-xs font-bold cursor-pointer"
                >
                  ثبت نظر
                </button>
              </form>
            ) : (
              <div className="p-3.5 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] text-xs text-[#5C6B73]">
                ثبت نظر فقط برای خریداران این محصول پس از ثبت سفارش موفق
                امکان‌پذیر است.
              </div>
            )}

            <div className="space-y-3 pt-2">
              {productReviews.length === 0 ? (
                <p className="text-xs text-[#5C6B73]">
                  هنوز نظری ثبت نشده است.
                </p>
              ) : (
                productReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3.5 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#1F2933] flex items-center gap-1.5">
                        {rev.authorName}
                        {rev.verifiedPurchase && (
                          <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                            خریدار تاییدشده
                          </span>
                        )}
                      </span>
                      <span className="flex items-center gap-1 font-bold text-[#1B4965]">
                        <Star className="w-3.5 h-3.5 fill-[#D4A373] text-[#D4A373]" />
                        {new Intl.NumberFormat("fa-IR").format(rev.rating)}
                      </span>
                    </div>
                    <p className="text-[#5C6B73] leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
