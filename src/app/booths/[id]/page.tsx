"use client";

import React, { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { MapPin, Star, Award, CheckCircle2 } from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { Navbar } from "@/components/Navbar";
import { ProductCard } from "@/components/ProductCard";
import { ServiceCard } from "@/components/ServiceCard";
import { Footer } from "@/components/Footer";

export default function BoothDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { booths, products, services, addToCart } = useMarketplace();
  const [tab, setTab] = useState<"products" | "services">("products");
  const [toast, setToast] = useState<string | null>(null);

  const booth = useMemo(
    () => booths.find((b) => b.id === params.id),
    [booths, params.id]
  );
  const boothProducts = useMemo(
    () => products.filter((p) => p.boothId === params.id),
    [products, params.id]
  );
  const boothServices = useMemo(
    () => services.filter((s) => s.boothId === params.id),
    [services, params.id]
  );

  if (!booth) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-8 space-y-4">
          <h1 className="text-xl font-bold text-[#1B4965]">
            غرفه مورد نظر پیدا نشد
          </h1>
          <Link
            href="/products"
            className="px-4 py-2 rounded-xl bg-[#1B4965] text-white text-sm font-bold"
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

      {toast && (
        <div className="fixed bottom-5 left-5 z-50 bg-[#1B4965] text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-xs">
          <CheckCircle2 className="w-4 h-4 text-[#D4A373]" />
          <span>{toast}</span>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Booth Header Banner */}
        <section className="bg-white rounded-3xl border border-[#E8DFD1] overflow-hidden shadow-xs">
          <div className="h-48 sm:h-56 bg-[#1B4965] relative">
            <img
              src={booth.coverUrl}
              alt={booth.name}
              className="w-full h-full object-cover opacity-80"
            />
          </div>
          <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <img
                src={booth.avatarUrl}
                alt={booth.ownerName}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-[#D4A373] -mt-12 bg-white shadow-md shrink-0"
              />
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-[#1B4965]">
                    {booth.name}
                  </h1>
                  {booth.badges.map((badge) => (
                    <span
                      key={badge}
                      className="text-[11px] px-2.5 py-0.5 rounded-lg bg-[#D4A373]/25 text-[#1B4965] font-bold flex items-center gap-1"
                    >
                      <Award className="w-3 h-3" />
                      {badge}
                    </span>
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-[#5C6B73]">
                  {booth.ownerName} •{" "}
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#0E7490]" />
                    {booth.city}
                  </span>
                </p>
                <p className="text-xs sm:text-sm text-[#1F2933] max-w-2xl leading-relaxed">
                  {booth.bio}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs bg-[#FAF6F0] p-4 rounded-2xl border border-[#E8DFD1] shrink-0">
              <div className="text-center">
                <div className="font-extrabold text-lg text-[#1B4965] flex items-center justify-center gap-1">
                  <Star className="w-4 h-4 fill-[#D4A373] text-[#D4A373]" />
                  {new Intl.NumberFormat("fa-IR", {
                    minimumFractionDigits: 1,
                  }).format(booth.rating)}
                </div>
                <div className="text-[#5C6B73]">امتیاز غرفه</div>
              </div>
              <div className="w-px h-8 bg-[#E8DFD1]" />
              <div className="text-center">
                <div className="font-extrabold text-lg text-[#0E7490]">
                  {new Intl.NumberFormat("fa-IR").format(booth.totalSales)}
                </div>
                <div className="text-[#5C6B73]">فروش موفق</div>
              </div>
            </div>
          </div>
        </section>

        {/* Separate Tabs: Products vs Events/Services */}
        <div className="flex items-center gap-2 border-b border-[#E8DFD1] pb-3">
          <button
            type="button"
            onClick={() => setTab("products")}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
              tab === "products"
                ? "bg-[#1B4965] text-white"
                : "bg-white border border-[#E8DFD1] text-[#5C6B73]"
            }`}
          >
            محصولات دست‌ساز (
            {new Intl.NumberFormat("fa-IR").format(boothProducts.length)})
          </button>
          <button
            type="button"
            onClick={() => setTab("services")}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
              tab === "services"
                ? "bg-[#0E7490] text-white"
                : "bg-white border border-[#E8DFD1] text-[#5C6B73]"
            }`}
          >
            رویدادها و خدمات غرفه (
            {new Intl.NumberFormat("fa-IR").format(boothServices.length)})
          </button>
        </div>

        {tab === "products" ? (
          boothProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {boothProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  booth={booth}
                  onAddToCart={(prod) => {
                    addToCart(prod.id, 1);
                    setToast(`«${prod.title}» به سبد خرید اضافه شد.`);
                    setTimeout(() => setToast(null), 3000);
                  }}
                  onQuickInspect={(prod) => router.push(`/products/${prod.id}`)}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#5C6B73]">
              این غرفه هنوز محصولی ثبت نکرده است.
            </p>
          )
        ) : boothServices.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {boothServices.map((s) => (
              <ServiceCard
                key={s.id}
                service={s}
                booth={booth}
                onReserveClick={(srv) => router.push(`/services/${srv.id}`)}
              />
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#5C6B73]">
            این غرفه در حال حاضر رویداد یا خدمت فعالی ندارد.
          </p>
        )}
      </main>

      <Footer />
    </div>
  );
}
