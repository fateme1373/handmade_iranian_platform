"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Sparkles } from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { Navbar } from "@/components/Navbar";
import { ServiceCard } from "@/components/ServiceCard";
import { Footer } from "@/components/Footer";

export default function ServicesPage() {
  const router = useRouter();
  const { services, booths } = useMarketplace();
  const [filterType, setFilterType] = useState<
    "all" | "workshop" | "restoration" | "custom"
  >("all");
  const [search, setSearch] = useState("");

  const boothMap = useMemo(
    () => Object.fromEntries(booths.map((b) => [b.id, b])),
    [booths]
  );

  const filtered = useMemo(() => {
    return services.filter((s) => {
      if (filterType !== "all" && s.serviceType !== filterType) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          s.title.toLowerCase().includes(q) ||
          s.city.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [services, filterType, search]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar searchQuery={search} onSearchChange={setSearch} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <section className="bg-white rounded-3xl border border-[#0E7490]/25 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0E7490] bg-[#0E7490]/10 px-3 py-1 rounded-lg">
              <Calendar className="w-4 h-4" />
              رویدادها، کارگاه‌ها و خدمات تخصصی
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1B4965]">
              رزرو رویدادهای هنری و صنایع دستی
            </h1>
            <p className="text-xs sm:text-sm text-[#5C6B73]">
              کارگاه‌های حضوری، مرمت تخصصی آثار قدیمی و سفارش دوخت یا ساخت
              اختصاصی با انتخاب سانس زمانی
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { key: "all", label: "همه" },
              { key: "workshop", label: "کارگاه و رویداد" },
              { key: "restoration", label: "مرمت" },
              { key: "custom", label: "سفارش اختصاصی" },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() =>
                  setFilterType(
                    t.key as "all" | "workshop" | "restoration" | "custom"
                  )
                }
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  filterType === t.key
                    ? "bg-[#0E7490] text-white"
                    : "bg-[#FAF6F0] border border-[#E8DFD1] text-[#5C6B73]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filtered.map((srv) => (
            <ServiceCard
              key={srv.id}
              service={srv}
              booth={boothMap[srv.boothId]}
              onReserveClick={(s) => router.push(`/services/${s.id}`)}
            />
          ))}
        </div>

        <div className="bg-[#FAF6F0] border border-[#E8DFD1] rounded-2xl p-4 flex items-center gap-3 text-xs text-[#5C6B73]">
          <Sparkles className="w-4 h-4 text-[#0E7490] shrink-0" />
          <span>
            رزرو رویدادها و خدمات دارای جریان تسویه مجزا از سبد خرید محصولات
            فیزیکی است تا زمان‌بندی و تعداد نفرات دقیق ثبت شود.
          </span>
        </div>
      </main>

      <Footer />
    </div>
  );
}
