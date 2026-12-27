"use client";

import React, { useState } from "react";
import { Calendar, MapPin, Star, AlertCircle } from "lucide-react";
import { Booth, ServiceItem } from "@/types/marketplace";
import { formatToman } from "@/data/seed";
import { useMarketplace } from "@/context/MarketplaceContext";

interface ServiceCardProps {
  service: ServiceItem;
  booth?: Booth;
  onReserveClick: (service: ServiceItem) => void;
}

export function ServiceCard({
  service,
  booth,
  onReserveClick,
}: ServiceCardProps) {
  const { reviews } = useMarketplace();
  const srvReviews = reviews.filter((r) => r.targetId === service.id);
  const actualReviewCount = srvReviews.length;
  const actualRating =
    actualReviewCount > 0
      ? srvReviews.reduce((s, r) => s + r.rating, 0) / actualReviewCount
      : service.rating;
  const [imgError, setImgError] = useState(false);
  const isLowCapacity = service.maxCapacity > 0 && service.maxCapacity <= 3;

  return (
    <article className="bg-white rounded-2xl border border-[#0E7490]/20 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col">
      <div className="relative h-44 bg-[#E6F2F4] overflow-hidden">
        {!imgError ? (
          <img
            src={service.imageUrl}
            alt={service.title}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[#0E7490] font-bold p-4 text-center">
            {service.title}
          </div>
        )}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-lg bg-[#0E7490] text-white text-xs font-bold">
            {service.serviceTypeLabel}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-white/95 text-[#1B4965] text-xs font-semibold">
            {service.mode}
          </span>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-[#5C6B73]">
            <span className="flex items-center gap-1 truncate">
              <MapPin className="w-3.5 h-3.5 text-[#0E7490] shrink-0" />
              <span className="truncate">{service.city}</span>
            </span>
            <span className="flex items-center gap-1 shrink-0 font-semibold text-[#1F2933]">
              <Star className="w-3.5 h-3.5 fill-[#D4A373] text-[#D4A373]" />
              <span>
                {new Intl.NumberFormat("fa-IR", {
                  minimumFractionDigits: 1,
                }).format(actualRating)}
              </span>
              <span className="text-[11px] font-normal text-[#5C6B73]">
                ({new Intl.NumberFormat("fa-IR").format(actualReviewCount)}{" "}
                رای)
              </span>
            </span>
          </div>

          <h3 className="font-bold text-[#1F2933] text-sm sm:text-base leading-snug line-clamp-2">
            {service.title}
          </h3>

          <p className="text-xs text-[#5C6B73] line-clamp-1">
            برگزارکننده: {booth?.name}
          </p>
        </div>

        <div className="space-y-2 pt-3 border-t border-[#E8DFD1]">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="block text-[11px] text-[#5C6B73]">
                هزینه ثبت‌نام
              </span>
              <span className="text-base font-extrabold text-[#0E7490]">
                {formatToman(service.pricePerPerson)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onReserveClick(service)}
              className="px-3.5 py-2 rounded-xl bg-[#0E7490] hover:bg-[#1B4965] text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>مشاهده و رزرو</span>
            </button>
          </div>

          {isLowCapacity && (
            <div className="text-[11px] font-semibold text-[#C85A32] flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>
                ظرفیت باقی‌مانده: تنها{" "}
                {new Intl.NumberFormat("fa-IR").format(service.maxCapacity)} نفر
              </span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
