"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  ShieldCheck,
  Award,
  MessageCircleQuestion,
  Truck,
  ArrowLeft,
  Star,
  MapPin,
  CheckCircle2,
  Flame,
  Calendar,
  Store,
  X,
  Palette,
  Gem,
  Hammer,
  Layers,
  Briefcase,
  Hexagon,
  Feather,
} from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { CATEGORIES } from "@/data/seed";
import { CategorySlug, Product } from "@/types/marketplace";
import { Navbar } from "@/components/Navbar";
import { ProductCard } from "@/components/ProductCard";
import { ServiceCard } from "@/components/ServiceCard";
import { Footer } from "@/components/Footer";
import { CraftPersonalityQuiz } from "@/components/CraftPersonalityQuiz";

const CATEGORY_ICONS: Record<
  CategorySlug,
  React.ComponentType<{ className?: string }>
> = {
  pottery: Palette,
  turquoise: Gem,
  minakari: Sparkles,
  qalamzani: Hammer,
  kilim: Layers,
  leather: Briefcase,
  khatam: Hexagon,
  termeh: Feather,
};

export default function HomePage() {
  const router = useRouter();
  const { booths, products, services, addToCart } = useMarketplace();

  const [selectedCategory, setSelectedCategory] = useState<
    CategorySlug | "all"
  >("all");
  const [productTab, setProductTab] = useState<"all" | "bestsellers">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4000);
  };

  const boothMap = useMemo(
    () => Object.fromEntries(booths.map((b) => [b.id, b])),
    [booths]
  );

  const timedOfferProducts = useMemo(
    () => products.filter((p) => p.discountPercent && p.offerEndsAt).slice(0, 4),
    [products]
  );

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== "all") {
      list = list.filter((p) => p.category === selectedCategory);
    }
    if (productTab === "bestsellers") {
      list = [...list].sort((a, b) => b.salesCount - a.salesCount);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.material.toLowerCase().includes(q) ||
          (boothMap[p.boothId]?.name.toLowerCase().includes(q) ?? false)
      );
    }

    return list;
  }, [products, selectedCategory, productTab, searchQuery, boothMap]);

  const makerOfWeek = useMemo(
    () => booths.find((b) => b.isMakerOfWeek) ?? booths[0],
    [booths]
  );

  const handleAddToCart = (product: Product) => {
    addToCart(product.id, 1);
    showNotice(`«${product.title}» به سبد خرید اضافه شد.`);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 left-5 z-50 max-w-sm bg-[#1B4965] text-[#FAF6F0] px-4 py-3 rounded-2xl shadow-xl border border-[#D4A373]/40 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#D4A373] shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm leading-relaxed">{toastMessage}</p>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-white/70 hover:text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <main className="flex-1">
        {/* 1. HERO SECTION */}
        <section className="relative overflow-hidden persian-tile-pattern border-b border-[#E8DFD1]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#D4A373]/50 text-xs font-semibold text-[#1B4965] shadow-2xs">
                  <Sparkles className="w-4 h-4 text-[#C85A32]" />
                  <span>مستقیم از کارگاه هنرمندان سراسر ایران به خانه شما</span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#1B4965] leading-[1.35]">
                  لذت گشتن در بزرگترین بازار
                  <span className="block text-[#C85A32] mt-1">
                    صنایع دستی ایرانی
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-[#5C6B73] leading-relaxed max-w-2xl">
                  از سفال‌های فیروزه‌ای لالجین و میناکاری اصفهان تا چرم دست‌دوز
                  تبریز و رویدادهای هنری و کارگاهی. آثار دست‌ساز واقعی را با
                  داستان کارگاه و ضمانت خوش‌دست تجربه کنید.
                </p>

                {/* Exactly 2 CTA Buttons */}
                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <Link
                    href="/products"
                    className="px-6 py-3.5 rounded-2xl bg-[#1B4965] hover:bg-[#0E7490] text-white font-bold text-sm sm:text-base shadow-md transition flex items-center gap-2"
                  >
                    <span>گشت‌وگذار در بازارچه</span>
                    <ArrowLeft className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/services"
                    className="px-5 py-3.5 rounded-2xl bg-white hover:bg-[#F3ECE1] border border-[#0E7490]/35 text-[#0E7490] font-bold text-sm sm:text-base transition flex items-center gap-2"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>رزرو رویدادهای هنری و صنایع دستی</span>
                  </Link>
                </div>

                {/* Quick Trust Stats with dedicated Icons */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-4 max-w-xl">
                  <div className="bg-white/90 backdrop-blur-xs px-4 py-3 rounded-2xl border border-[#E8DFD1] flex items-center gap-3 shadow-2xs">
                    <div className="w-10 h-10 rounded-xl bg-[#1B4965]/10 text-[#1B4965] flex items-center justify-center shrink-0">
                      <Store className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-lg font-extrabold text-[#1B4965]">
                        ۱۸۰+
                      </div>
                      <div className="text-xs text-[#5C6B73]">
                        غرفه هنرمند تاییدشده
                      </div>
                    </div>
                  </div>

                  <div className="bg-white/90 backdrop-blur-xs px-4 py-3 rounded-2xl border border-[#E8DFD1] flex items-center gap-3 shadow-2xs">
                    <div className="w-10 h-10 rounded-xl bg-[#0E7490]/10 text-[#0E7490] flex items-center justify-center shrink-0">
                      <Palette className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-lg font-extrabold text-[#0E7490]">
                        ۱۲۰۰+
                      </div>
                      <div className="text-xs text-[#5C6B73]">
                        اثر اصیل دست‌ساز
                      </div>
                    </div>
                  </div>

                  <div className="bg-white/90 backdrop-blur-xs px-4 py-3 rounded-2xl border border-[#E8DFD1] flex items-center gap-3 shadow-2xs">
                    <div className="w-10 h-10 rounded-xl bg-[#C85A32]/10 text-[#C85A32] flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-lg font-extrabold text-[#C85A32]">
                        ۱۰۰٪
                      </div>
                      <div className="text-xs text-[#5C6B73]">
                        ضمانت اصالت و بازگشت
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Hero Visual Collage */}
              <div className="lg:col-span-5">
                <div className="relative grid grid-cols-2 gap-3.5">
                  <div className="space-y-3.5 pt-6">
                    <div className="rounded-3xl overflow-hidden border-2 border-white shadow-lg aspect-[4/5] bg-[#F3ECE1]">
                      <img
                        src={products[0]?.imageUrl}
                        alt="سفال لعاب فیروزه‌ای لالجین"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="bg-white rounded-2xl p-3.5 border border-[#E8DFD1] shadow-sm flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#0E7490]/10 text-[#0E7490] flex items-center justify-center shrink-0">
                        <Award className="w-5 h-5" />
                      </div>
                      <div className="text-xs">
                        <div className="font-bold text-[#1F2933]">
                          مهر اصالت خوش‌دست
                        </div>
                        <div className="text-[#5C6B73]">
                          بررسی‌شده توسط کارشناسان
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3.5">
                    <Link
                      href="/products"
                      className="bg-[#1B4965] text-white rounded-2xl p-3.5 shadow-md flex items-center justify-between hover:bg-[#0E7490] transition"
                    >
                      <div className="text-xs">
                        <div className="text-[#D4A373] font-semibold">
                          دستیار هوشمند خرید
                        </div>
                        <div className="font-bold mt-0.5">
                          پیشنهاد هدیه بر اساس سلیقه شما
                        </div>
                      </div>
                      <Sparkles className="w-5 h-5 text-[#D4A373] shrink-0" />
                    </Link>
                    <div className="rounded-3xl overflow-hidden border-2 border-white shadow-lg aspect-[4/5] bg-[#F3ECE1]">
                      <img
                        src={products[1]?.imageUrl}
                        alt="فیروزه‌کوبی نیشابور"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. CATEGORY SHOWCASE */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#1B4965]">
                دسته‌بندی هنرهای ایرانی
              </h2>
              <p className="text-xs sm:text-sm text-[#5C6B73] mt-1">
                بر اساس رشته هنری و شهر خاستگاه اثر انتخاب کنید
              </p>
            </div>
            {selectedCategory !== "all" && (
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className="text-xs font-bold text-[#C85A32] hover:underline cursor-pointer"
              >
                نمایش همه دسته‌ها
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3.5">
            {CATEGORIES.map((cat) => {
              return (
                <Link
                  key={cat.slug}
                  href={`/products?category=${cat.slug}`}
                  className="group rounded-2xl border overflow-hidden text-right transition-all flex flex-col justify-between bg-white hover:border-[#D4A373] hover:-translate-y-1 hover:shadow-md border-[#E8DFD1] text-[#1F2933]"
                >
                  <div className="relative h-24 w-full overflow-hidden bg-[#F3ECE1]">
                    {cat.imageUrl && (
                      <img
                        src={cat.imageUrl}
                        alt={cat.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    )}
                    {/* Modern-Traditional Persian gradient + geometric frame overlay */}
                    <div
                      className="absolute inset-0 opacity-30 mix-blend-multiply"
                      style={{ backgroundColor: cat.accentColor }}
                    />
                    <div className="absolute inset-2 rounded-xl border border-[#D4A373]/60 pointer-events-none" />
                  </div>
                  <div className="p-3">
                    <div className="font-bold text-xs sm:text-sm leading-tight text-[#1B4965]">
                      {cat.name}
                    </div>
                    <div className="text-[11px] mt-1 text-[#5C6B73]">
                      {cat.subtitle}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 3. TIMED SPECIAL OFFERS */}
        <section
          id="offers"
          className="bg-gradient-to-b from-[#F3ECE1]/80 to-[#FAF6F0] py-10 border-y border-[#E8DFD1]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#C85A32] text-white flex items-center justify-center shadow-sm">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#1B4965]">
                    پیشنهادهای ویژه زمان‌دار
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5C6B73]">
                    تخفیف‌های محدود تعریف‌شده توسط هنرمندان با شمارش معکوس
                    زنده
                  </p>
                </div>
              </div>
              <Link
                href="/products"
                className="text-xs sm:text-sm font-bold text-[#C85A32] hover:underline flex items-center gap-1"
              >
                <span>مشاهده همه تخفیف‌ها</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {timedOfferProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  booth={boothMap[product.boothId]}
                  variant="offer"
                  onAddToCart={handleAddToCart}
                  onQuickInspect={(p) => router.push(`/products/${p.id}`)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 4. PHYSICAL PRODUCTS MARKETPLACE */}
        <section
          id="products"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#1B4965]">
                تازه‌ترین و پرفروش‌ترین آثار دست‌ساز
              </h2>
              <p className="text-xs sm:text-sm text-[#5C6B73] mt-1">
                روی هر محصول کلیک کنید تا شناسنامه اثر و نظرات خریداران را
                ببینید
              </p>
            </div>

            <div className="inline-flex p-1 rounded-xl bg-white border border-[#E8DFD1] self-start">
              {[
                { key: "all", label: "همه آثار" },
                { key: "bestsellers", label: "پرفروش‌ترین‌ها" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() =>
                    setProductTab(tab.key as "all" | "bestsellers")
                  }
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    productTab === tab.key
                      ? "bg-[#1B4965] text-white"
                      : "text-[#5C6B73] hover:text-[#1F2933]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredProducts.slice(0, 8).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                booth={boothMap[product.boothId]}
                variant="standard"
                onAddToCart={handleAddToCart}
                onQuickInspect={(p) => router.push(`/products/${p.id}`)}
              />
            ))}
          </div>

          <div className="mt-8 flex justify-center">
            <Link
              href="/products"
              className="px-7 py-3 rounded-2xl bg-white hover:bg-[#1B4965] text-[#1B4965] hover:text-white border border-[#1B4965]/30 font-bold text-sm transition flex items-center gap-2 shadow-xs"
            >
              <span>مشاهده همه آثار در بازارچه</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* 5. MAKER OF THE WEEK */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="rounded-3xl bg-[#1B4965] text-[#FAF6F0] overflow-hidden shadow-lg border border-[#D4A373]/30">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="lg:col-span-5 h-64 lg:h-full min-h-[280px] relative">
                <img
                  src={makerOfWeek.coverUrl}
                  alt={makerOfWeek.name}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-4 right-4 px-3 py-1.5 rounded-xl bg-[#D4A373] text-[#1F2933] text-xs font-extrabold">
                  هنرمند برگزیده هفته
                </span>
              </div>
              <div className="lg:col-span-7 p-7 sm:p-10 space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="flex items-center gap-1 text-[#D4A373] font-semibold">
                    <MapPin className="w-4 h-4" />
                    {makerOfWeek.city}
                  </span>
                  <span className="text-white/40">•</span>
                  <span className="flex items-center gap-1 text-white">
                    <Star className="w-4 h-4 fill-[#D4A373] text-[#D4A373]" />
                    {new Intl.NumberFormat("fa-IR", {
                      minimumFractionDigits: 1,
                    }).format(makerOfWeek.rating)}{" "}
                    ({new Intl.NumberFormat("fa-IR").format(makerOfWeek.reviewCount)}{" "}
                    رای خریدار)
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-extrabold">
                  {makerOfWeek.name} — {makerOfWeek.ownerName}
                </h2>
                <p className="text-sm sm:text-base text-[#FAF6F0]/85 leading-relaxed">
                  {makerOfWeek.bio}
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {makerOfWeek.badges.map((badge) => (
                    <span
                      key={badge}
                      className="px-3 py-1 rounded-lg bg-white/10 border border-white/15 text-xs font-medium text-[#D4A373] flex items-center gap-1.5"
                    >
                      <Award className="w-3.5 h-3.5" />
                      {badge}
                    </span>
                  ))}
                </div>

                <div className="pt-2">
                  <Link
                    href={`/booths/${makerOfWeek.id}`}
                    className="inline-block px-5 py-2.5 rounded-xl bg-[#FAF6F0] hover:bg-white text-[#1B4965] font-bold text-sm transition"
                  >
                    مشاهده آثار و رویدادهای این غرفه
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. SEPARATE EVENTS & SERVICES SECTION */}
        <section
          id="services"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
        >
          <div className="rounded-3xl bg-[#0E7490]/5 border border-[#0E7490]/20 p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#1B4965]">
                  رویدادهای هنری، کارگاه‌ها و خدمات صنایع دستی
                </h2>
                <p className="text-xs sm:text-sm text-[#5C6B73] mt-1">
                  کارگاه‌های حضوری، مرمت تخصصی و سفارش‌های اختصاصی هنرمندان
                </p>
              </div>
              <Link
                href="/services"
                className="text-xs sm:text-sm font-bold text-[#0E7490] hover:underline flex items-center gap-1 self-start sm:self-center"
              >
                <span>مشاهده همه رویدادها</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {services.slice(0, 3).map((srv) => (
                <ServiceCard
                  key={srv.id}
                  service={srv}
                  booth={boothMap[srv.boothId]}
                  onReserveClick={(s) => router.push(`/services/${s.id}`)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 7. FUN CRAFT PERSONALITY QUIZ */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <CraftPersonalityQuiz />
        </section>

        {/* 8. DEDICATED SELLER CTA SECTION */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
          <div className="rounded-3xl bg-gradient-to-l from-[#C85A32]/12 via-[#FAF6F0] to-[#D4A373]/15 border border-[#C85A32]/25 p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C85A32]">
                <Store className="w-4 h-4" />
                ویژه هنرمندان و کارگاه‌های صنایع دستی
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#1B4965]">
                هنر دست خودتان را بدون واسطه به سراسر ایران بفروشید
              </h2>
              <p className="text-xs sm:text-sm text-[#5C6B73] leading-relaxed">
                در چند دقیقه با شماره موبایل غرفه خود را بسازید، از الگوهای
                آماده محصول کمک بگیرید و آمار فروش و بازدیدهای خود را لحظه‌ای
                ببینید.
              </p>
            </div>
            <Link
              href="/seller"
              className="shrink-0 px-6 py-3.5 rounded-2xl bg-[#C85A32] hover:bg-[#b04b27] text-white font-bold text-sm shadow-md transition flex items-center gap-2"
            >
              <Store className="w-4 h-4" />
              <span>ساخت غرفه هنرمند</span>
            </Link>
          </div>
        </section>

        {/* 8. PLATFORM GUARANTEE & TRUST */}
        <section
          id="guarantee"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
        >
          <div className="bg-white rounded-3xl border border-[#E8DFD1] p-6 sm:p-8">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#1B4965]">
                چرا «خوش‌دست»؟ تضمین‌ها و امنیت معامله
              </h2>
              <p className="text-xs sm:text-sm text-[#5C6B73] mt-1.5">
                تمام خریدها و پرسش‌وپاسخ‌ها زیر نظر پشتیبانی خوش‌دست انجام
                می‌شود
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  icon: ShieldCheck,
                  title: "تضمین اصالت و بازگشت وجه",
                  desc: "در صورت مغایرت اثر ارسالی با توضیحات غرفه‌دار، وجه شما با پشتیبانی خوش‌دست برگردانده می‌شود.",
                },
                {
                  icon: Award,
                  title: "مهر امتیاز غرفه‌داران",
                  desc: "غرفه‌هایی که رضایت بالای مشتریان و ارسال به‌موقع دارند، نشان ویژه و مهر اصالت دریافت می‌کنند.",
                },
                {
                  icon: MessageCircleQuestion,
                  title: "ارتباط امن داخل پلتفرم",
                  desc: "بدون افشای شماره تماس شخصی، می‌توانید از طریق پرسش‌وپاسخ و سوالات متداول با هنرمند هماهنگ کنید.",
                },
                {
                  icon: Truck,
                  title: "پیگیری شفاف تا تحویل",
                  desc: "هزینه ارسال هر غرفه شفاف است و پس از خرید، مراحل آماده‌سازی تا تحویل را لحظه‌ای می‌بینید.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-5 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] space-y-2.5"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#1B4965] text-[#D4A373] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-sm text-[#1F2933]">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#5C6B73] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer onActionNotice={showNotice} />
    </div>
  );
}
