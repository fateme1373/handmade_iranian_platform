"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Sparkles,
  Send,
  SlidersHorizontal,
  RotateCcw,
  CheckCircle2,
  X,
} from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { CATEGORIES, getDiscountedPrice } from "@/data/seed";
import { CategorySlug, Product } from "@/types/marketplace";
import { Navbar } from "@/components/Navbar";
import { ProductCard } from "@/components/ProductCard";
import { Footer } from "@/components/Footer";

function ProductsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { products, booths, addToCart } = useMarketplace();
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState<CategorySlug | "all">("all");
  const [selectedCity, setSelectedCity] = useState<string>("all");
  const [selectedMaterial, setSelectedMaterial] = useState<string>("all");
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(6000000);

  const aiInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) setSearchQuery(q);
    const cat = searchParams.get("category") as CategorySlug | null;
    if (cat) setCategory(cat);
    if (searchParams.get("ai") === "1") {
      aiInputRef.current?.focus();
      aiInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [searchParams]);
  const [onlyDiscounted, setOnlyDiscounted] = useState(false);
  const [onlyInStock, setOnlyInStock] = useState(true);
  const [sortBy, setSortBy] = useState<
    "newest" | "bestsellers" | "cheapest" | "expensive"
  >("newest");

  // AI Assistant state
  const [aiQuery, setAiQuery] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiReply, setAiReply] = useState<string | null>(null);
  const [aiMatchedIds, setAiMatchedIds] = useState<string[] | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const boothMap = useMemo(
    () => Object.fromEntries(booths.map((b) => [b.id, b])),
    [booths]
  );

  const cities = useMemo(
    () => Array.from(new Set(products.map((p) => p.city))),
    [products]
  );
  const materials = useMemo(
    () => Array.from(new Set(products.map((p) => p.material))),
    [products]
  );

  const matchingBooths = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.trim().toLowerCase();
    return booths.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.specialty.toLowerCase().includes(q)
    );
  }, [booths, searchQuery]);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (aiMatchedIds && aiMatchedIds.length > 0) {
      list = list.filter((p) => aiMatchedIds.includes(p.id));
    }

    if (category !== "all") {
      list = list.filter((p) => p.category === category);
    }
    if (selectedCity !== "all") {
      list = list.filter((p) => p.city === selectedCity);
    }
    if (selectedMaterial !== "all") {
      list = list.filter((p) => p.material === selectedMaterial);
    }
    if (onlyDiscounted) {
      list = list.filter((p) => (p.discountPercent ?? 0) > 0);
    }
    if (onlyInStock) {
      list = list.filter((p) => p.stock > 0);
    }
    list = list.filter((p) => {
      const eff = getDiscountedPrice(p.price, p.discountPercent);
      return eff >= minPrice && eff <= maxPrice;
    });

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.material.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q)
      );
    }

    if (sortBy === "bestsellers") {
      list.sort((a, b) => b.salesCount - a.salesCount);
    } else if (sortBy === "cheapest") {
      list.sort(
        (a, b) =>
          getDiscountedPrice(a.price, a.discountPercent) -
          getDiscountedPrice(b.price, b.discountPercent)
      );
    } else if (sortBy === "expensive") {
      list.sort(
        (a, b) =>
          getDiscountedPrice(b.price, b.discountPercent) -
          getDiscountedPrice(a.price, a.discountPercent)
      );
    } else {
      list.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    return list;
  }, [
    products,
    aiMatchedIds,
    category,
    selectedCity,
    selectedMaterial,
    onlyDiscounted,
    onlyInStock,
    maxPrice,
    searchQuery,
    sortBy,
  ]);

  const handleAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuery.trim()) return;
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: aiQuery,
          catalog: products.map((p) => ({
            id: p.id,
            title: p.title,
            category: p.category,
            material: p.material,
            city: p.city,
            price: p.price,
            discountPercent: p.discountPercent,
          })),
        }),
      });
      const data = (await res.json()) as {
        reply: string;
        matchedIds: string[];
      };
      setAiReply(data.reply);
      setAiMatchedIds(data.matchedIds ?? []);
    } catch {
      setAiReply("خطایی در ارتباط رخ داد؛ لطفاً دوباره تلاش کنید.");
    } finally {
      setAiLoading(false);
    }
  };

  const resetFilters = () => {
    setCategory("all");
    setSelectedCity("all");
    setSelectedMaterial("all");
    setMinPrice(0);
    setMaxPrice(6000000);
    setOnlyDiscounted(false);
    setOnlyInStock(true);
    setSearchQuery("");
    setAiMatchedIds(null);
    setAiReply(null);
  };

  const handleAdd = (product: Product) => {
    addToCart(product.id, 1);
    setToast(`«${product.title}» به سبد خرید اضافه شد.`);
    setTimeout(() => setToast(null), 3500);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      {toast && (
        <div className="fixed bottom-5 left-5 z-50 bg-[#1B4965] text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-xs sm:text-sm">
          <CheckCircle2 className="w-4 h-4 text-[#D4A373]" />
          <span>{toast}</span>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Category Hero Banner when a specific category is selected */}
        {category !== "all" && (() => {
          const activeCat = CATEGORIES.find((c) => c.slug === category);
          if (!activeCat) return null;
          return (
            <section className="bg-white rounded-3xl border border-[#E8DFD1] overflow-hidden shadow-xs grid grid-cols-1 md:grid-cols-12 items-center">
              <div className="md:col-span-4 h-44 md:h-52 bg-[#F3ECE1]">
                {activeCat.imageUrl && (
                  <img
                    src={activeCat.imageUrl}
                    alt={activeCat.name}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="md:col-span-8 p-6 space-y-4">
                <span className="text-xs font-bold text-[#0E7490] bg-[#0E7490]/10 px-3 py-1 rounded-lg">
                  دسته‌بندی تخصصی • {activeCat.subtitle}
                </span>
                <h2 className="text-2xl font-extrabold text-[#1B4965]">
                  آثار اصیل {activeCat.name}
                </h2>
                <p className="text-xs sm:text-sm text-[#5C6B73]">
                  مجموعه‌ای از بهترین آثار دست‌ساز {activeCat.name} از کارگاه‌های
                  تاییدشده سراسر ایران با ضمانت اصالت خوش‌دست.
                </p>
                <form
                  onSubmit={handleAiSubmit}
                  className="bg-[#FAF6F0] border border-[#0E7490]/25 rounded-2xl p-3 space-y-2"
                >
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      ref={aiInputRef}
                      type="text"
                      value={aiQuery}
                      onChange={(e) => setAiQuery(e.target.value)}
                      placeholder={`جست‌وجوی هوشمند در ${activeCat.name}...`}
                      className="flex-1 h-10 px-3 rounded-xl bg-white border border-[#E8DFD1] text-xs"
                    />
                    <button
                      type="submit"
                      disabled={aiLoading}
                      className="px-4 h-10 rounded-xl bg-[#0E7490] text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      {aiLoading ? "در حال بررسی..." : "پیشنهاد هوشمند"}
                    </button>
                  </div>
                  {aiReply && (
                    <p className="text-xs text-[#1F2933] bg-white p-2.5 rounded-xl border border-[#0E7490]/20">
                      {aiReply}
                    </p>
                  )}
                </form>
              </div>
            </section>
          );
        })()}

        {/* Header + Smart AI Assistant Box (only when viewing all categories) */}
        {category === "all" && (
        <section className="bg-white rounded-3xl border border-[#E8DFD1] p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1B4965]">
                بازارچه آثار دست‌ساز ایرانی
              </h1>
              <p className="text-xs sm:text-sm text-[#5C6B73] mt-1">
                از فیلترهای دقیق استفاده کنید یا با دستیار هوشمند خرید صحبت
                کنید
              </p>
            </div>
            <Link
              href="/services"
              className="text-xs font-bold text-[#0E7490] hover:underline"
            >
              دنبال کارگاه یا خدمات مرمت هستید؟ کلیک کنید ←
            </Link>
          </div>

          {/* AI Chat Bar */}
          <form
            onSubmit={handleAiSubmit}
            className="bg-[#FAF6F0] border border-[#0E7490]/25 rounded-2xl p-4 space-y-3"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-[#0E7490]">
              <Sparkles className="w-4 h-4" />
              <span>دستیار هوشمند خرید خوش‌دست</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                ref={aiInputRef}
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                placeholder="مثلاً: یه گلیم قرمز یا چرم دست‌دوز زیر ۳ میلیون میخوام..."
                className="flex-1 h-11 px-4 rounded-xl bg-white border border-[#E8DFD1] text-sm focus:outline-none focus:border-[#0E7490]"
              />
              <button
                type="submit"
                disabled={aiLoading}
                className="px-5 h-11 rounded-xl bg-[#0E7490] hover:bg-[#1B4965] text-white text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>{aiLoading ? "در حال بررسی..." : "پیشنهاد هوشمند"}</span>
              </button>
            </div>
            {aiReply && (
              <div className="flex items-start justify-between gap-3 bg-white p-3.5 rounded-xl border border-[#0E7490]/20 text-xs sm:text-sm text-[#1F2933]">
                <p>{aiReply}</p>
                {aiMatchedIds && (
                  <button
                    type="button"
                    onClick={() => {
                      setAiMatchedIds(null);
                      setAiReply(null);
                    }}
                    className="text-[#C85A32] hover:underline shrink-0 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    لغو فیلتر هوشمند
                  </button>
                )}
              </div>
            )}
          </form>
        </section>
        )}

        {/* Filters + Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar Filters */}
          <aside className="lg:col-span-3 space-y-5 bg-white rounded-3xl border border-[#E8DFD1] p-5 h-fit">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8DFD1]">
              <span className="font-bold text-sm text-[#1B4965] flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4" />
                فیلترهای پیشرفته
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs text-[#C85A32] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                پاک کردن
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#1F2933] mb-1.5">
                  دسته‌بندی هنر
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as CategorySlug | "all")
                  }
                  className="w-full h-10 px-3 rounded-xl border border-[#E8DFD1] bg-[#FAF6F0]"
                >
                  <option value="all">همه دسته‌بندی‌ها</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#1F2933] mb-1.5">
                  شهر سازنده
                </label>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[#E8DFD1] bg-[#FAF6F0]"
                >
                  <option value="all">همه شهرها</option>
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#1F2933] mb-1.5">
                  جنس / متریال
                </label>
                <select
                  value={selectedMaterial}
                  onChange={(e) => setSelectedMaterial(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[#E8DFD1] bg-[#FAF6F0]"
                >
                  <option value="all">همه متریال‌ها</option>
                  {materials.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              {/* Unified Dual-Thumb Price Range Slider */}
              <div className="space-y-3">
                <label className="font-bold text-[#1F2933] block">
                  محدوده قیمت (تومان)
                </label>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between bg-[#FAF6F0] px-3 py-2 rounded-xl border border-[#E8DFD1]">
                    <span className="text-[#5C6B73]">از</span>
                    <span className="font-extrabold text-[#1B4965]">
                      {new Intl.NumberFormat("fa-IR").format(minPrice)} تومان
                    </span>
                  </div>
                  <div className="flex items-center justify-between bg-[#FAF6F0] px-3 py-2 rounded-xl border border-[#E8DFD1]">
                    <span className="text-[#5C6B73]">تا</span>
                    <span className="font-extrabold text-[#1B4965]">
                      {new Intl.NumberFormat("fa-IR").format(maxPrice)} تومان
                    </span>
                  </div>
                </div>
                <div className="relative h-6 flex items-center" dir="ltr">
                  <div className="w-full h-1.5 bg-[#E8DFD1] rounded-full relative">
                    <div
                      className="absolute h-1.5 bg-[#0E7490] rounded-full"
                      style={{
                        left: `${(minPrice / 6000000) * 100}%`,
                        right: `${100 - (maxPrice / 6000000) * 100}%`,
                      }}
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={6000000}
                    step={100000}
                    value={minPrice}
                    onChange={(e) =>
                      setMinPrice(Math.min(Number(e.target.value), maxPrice - 100000))
                    }
                    className="absolute w-full appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto accent-[#0E7490] cursor-pointer"
                  />
                  <input
                    type="range"
                    min={0}
                    max={6000000}
                    step={100000}
                    value={maxPrice}
                    onChange={(e) =>
                      setMaxPrice(Math.max(Number(e.target.value), minPrice + 100000))
                    }
                    className="absolute w-full appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto accent-[#1B4965] cursor-pointer"
                  />
                </div>
                <div className="flex justify-between text-[10px] text-[#5C6B73]">
                  <span>ارزان‌ترین</span>
                  <span>گران‌ترین</span>
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyDiscounted}
                  onChange={(e) => setOnlyDiscounted(e.target.checked)}
                  className="rounded accent-[#C85A32]"
                />
                <span>فقط آثار دارای تخفیف ویژه</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyInStock}
                  onChange={(e) => setOnlyInStock(e.target.checked)}
                  className="rounded accent-[#1B4965]"
                />
                <span>فقط کالاهای موجود</span>
              </label>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-3 rounded-2xl border border-[#E8DFD1]">
              <span className="text-xs font-semibold text-[#5C6B73]">
                {new Intl.NumberFormat("fa-IR").format(filteredProducts.length)}{" "}
                اثر پیدا شد
              </span>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#5C6B73]">مرتب‌سازی:</span>
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(
                      e.target.value as
                        | "newest"
                        | "bestsellers"
                        | "cheapest"
                        | "expensive"
                    )
                  }
                  className="h-9 px-3 rounded-xl border border-[#E8DFD1] bg-[#FAF6F0] font-semibold"
                >
                  <option value="newest">تازه‌ترین</option>
                  <option value="bestsellers">پرفروش‌ترین</option>
                  <option value="cheapest">ارزان‌ترین</option>
                  <option value="expensive">گران‌ترین</option>
                </select>
              </div>
            </div>

            {matchingBooths.length > 0 && (
              <div className="bg-white rounded-2xl border border-[#0E7490]/25 p-4 space-y-3">
                <h2 className="text-xs font-extrabold text-[#1B4965]">
                  غرفه‌های مرتبط با جست‌وجوی شما:
                </h2>
                <div className="flex flex-wrap gap-2.5">
                  {matchingBooths.map((b) => (
                    <Link
                      key={b.id}
                      href={`/booths/${b.id}`}
                      className="px-3.5 py-2 rounded-xl bg-[#FAF6F0] hover:bg-[#1B4965] hover:text-white border border-[#E8DFD1] text-xs font-bold transition"
                    >
                      {b.name} ({b.city})
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    booth={boothMap[product.boothId]}
                    variant={
                      product.discountPercent && product.offerEndsAt
                        ? "offer"
                        : "standard"
                    }
                    onAddToCart={(p) => handleAdd(p)}
                    onQuickInspect={(p) => router.push(`/products/${p.id}`)}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-[#E8DFD1] p-12 text-center space-y-3">
                <p className="font-bold text-[#1B4965]">
                  اثری با این فیلترها پیدا نشد.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2.5 rounded-xl bg-[#C85A32] text-white text-xs font-bold cursor-pointer"
                >
                  پاک کردن فیلترها
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-[#5C6B73]">
          در حال بارگذاری بازارچه...
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
