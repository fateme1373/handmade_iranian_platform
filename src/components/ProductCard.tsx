"use client";

import React, { useEffect, useState } from "react";
import {
  MapPin,
  Star,
  ShoppingBag,
  Clock,
  Play,
  AlertCircle,
} from "lucide-react";
import { Booth, Product } from "@/types/marketplace";
import { formatToman, getDiscountedPrice } from "@/data/seed";
import { useMarketplace } from "@/context/MarketplaceContext";

interface ProductCardProps {
  product: Product;
  booth?: Booth;
  variant?: "offer" | "standard";
  onAddToCart: (product: Product) => void;
  onQuickInspect: (product: Product) => void;
}

function useCountdown(targetIso?: string) {
  const [remaining, setRemaining] = useState<string>("");

  useEffect(() => {
    if (!targetIso) return;
    const update = () => {
      const diff = new Date(targetIso).getTime() - Date.now();
      if (diff <= 0) {
        setRemaining("پایان فروش ویژه");
        return;
      }
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      const fmt = (n: number) =>
        new Intl.NumberFormat("fa-IR", { minimumIntegerDigits: 2 }).format(n);
      setRemaining(`${fmt(hours)}:${fmt(minutes)}:${fmt(seconds)}`);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [targetIso]);

  return remaining;
}

export function ProductCard({
  product,
  booth,
  variant = "standard",
  onAddToCart,
  onQuickInspect,
}: ProductCardProps) {
  const { reviews, cart, updateCartQuantity } = useMarketplace();
  const cartItem = cart.find((c) => c.productId === product.id);
  const cartQty = cartItem?.quantity ?? 0;
  const productReviews = reviews.filter((r) => r.targetId === product.id);
  const actualReviewCount = productReviews.length;
  const actualRating =
    actualReviewCount > 0
      ? productReviews.reduce((s, r) => s + r.rating, 0) / actualReviewCount
      : product.rating;
  const [imgError, setImgError] = useState(false);
  const isOffer = variant === "offer";
  const countdown = useCountdown(isOffer ? product.offerEndsAt : undefined);

  const showDiscount =
    isOffer && product.discountPercent && product.discountPercent > 0;
  const finalPrice = showDiscount
    ? getDiscountedPrice(product.price, product.discountPercent)
    : product.price;

  const isLowStock = product.stock > 0 && product.stock <= 3;
  const isOutOfStock = product.stock === 0;

  return (
    <article className="group bg-white rounded-2xl border border-[#E8DFD1] overflow-hidden shadow-xs hover:shadow-md hover:border-[#D4A373] transition-all duration-300 flex flex-col">
      {/* Image / Video Preview Container */}
      <div
        onClick={() => onQuickInspect(product)}
        className="relative aspect-[4/3] bg-[#F3ECE1] overflow-hidden cursor-pointer"
      >
        {!imgError ? (
          <img
            src={product.imageUrl}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1B4965]/10 to-[#C85A32]/15 text-[#1B4965] p-4 text-center">
            <span className="text-sm font-bold">{product.title}</span>
            <span className="text-xs text-[#5C6B73] mt-1">
              {product.material}
            </span>
          </div>
        )}

        {/* Video-style interactive overlay when product has video */}
        {product.hasVideo && (
          <div className="absolute inset-0 bg-black/15 group-hover:bg-black/30 transition-colors flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-white/90 group-hover:scale-110 transition-transform flex items-center justify-center shadow-lg">
              <Play className="w-5 h-5 text-[#1B4965] fill-[#1B4965] mr-0.5" />
            </div>
          </div>
        )}

        {/* Only show discount badge on Timed Offer cards */}
        {showDiscount && (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-[#C85A32] text-white text-xs font-bold shadow-xs">
            {new Intl.NumberFormat("fa-IR").format(product.discountPercent!)}٪
            تخفیف
          </span>
        )}

        {/* Timed Offer Countdown Bar (only in Offer section) */}
        {isOffer && product.offerEndsAt && countdown && (
          <div className="absolute bottom-2.5 inset-x-2.5 px-3 py-1.5 rounded-xl bg-[#1B4965]/90 backdrop-blur-xs text-white text-xs flex items-center justify-between">
            <span className="flex items-center gap-1 text-[#FAF6F0]/90">
              <Clock className="w-3.5 h-3.5 text-[#D4A373]" />
              زمان باقی‌مانده:
            </span>
            <span className="font-bold tracking-wider tabular-nums text-[#D4A373]">
              {countdown}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          {/* Booth + Rating with Vote Count */}
          <div className="flex items-center justify-between gap-2 text-xs text-[#5C6B73]">
            <span className="flex items-center gap-1 truncate">
              <MapPin className="w-3.5 h-3.5 text-[#0E7490] shrink-0" />
              <span className="truncate">{booth?.name ?? product.city}</span>
            </span>
            <span className="flex items-center gap-1 shrink-0 font-semibold text-[#1F2933]">
              <Star className="w-3.5 h-3.5 fill-[#D4A373] text-[#D4A373]" />
              <span>
                {new Intl.NumberFormat("fa-IR", {
                  minimumFractionDigits: 1,
                }).format(actualRating)}
              </span>
              <span className="text-[11px] font-normal text-[#5C6B73]">
                ({new Intl.NumberFormat("fa-IR").format(actualReviewCount)} رای)
              </span>
            </span>
          </div>

          {/* Title */}
          <h3
            onClick={() => onQuickInspect(product)}
            className="font-bold text-[#1F2933] text-sm sm:text-base leading-snug line-clamp-2 cursor-pointer hover:text-[#1B4965] transition-colors"
          >
            {product.title}
          </h3>
        </div>

        {/* Price + Action + Low Stock below button */}
        <div className="space-y-2 pt-3 border-t border-[#E8DFD1]/70">
          <div className="flex items-end justify-between gap-2">
            <div className="flex flex-col">
              {showDiscount ? (
                <>
                  <span className="text-xs text-[#5C6B73] line-through">
                    {formatToman(product.price)}
                  </span>
                  <span className="text-base font-extrabold text-[#1B4965]">
                    {formatToman(finalPrice)}
                  </span>
                </>
              ) : (
                <span className="text-base font-extrabold text-[#1B4965]">
                  {formatToman(product.price)}
                </span>
              )}
            </div>

            {cartQty > 0 ? (
              <div className="flex items-center border border-[#1B4965]/30 rounded-xl bg-[#FAF6F0]">
                <button
                  type="button"
                  onClick={() => updateCartQuantity(product.id, cartQty - 1)}
                  className="w-8 h-8 font-bold text-[#1B4965] hover:bg-[#1B4965]/10 rounded-r-xl cursor-pointer"
                >
                  -
                </button>
                <span className="w-7 text-center text-xs font-extrabold text-[#1B4965]">
                  {new Intl.NumberFormat("fa-IR").format(cartQty)}
                </span>
                <button
                  type="button"
                  disabled={cartQty >= product.stock}
                  onClick={() => updateCartQuantity(product.id, cartQty + 1)}
                  className="w-8 h-8 font-bold text-[#1B4965] hover:bg-[#1B4965]/10 rounded-l-xl disabled:opacity-40 cursor-pointer"
                >
                  +
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => onAddToCart(product)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  isOutOfStock
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-[#1B4965] hover:bg-[#0E7490] text-white shadow-xs"
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{isOutOfStock ? "ناموجود" : "افزودن"}</span>
              </button>
            )}
          </div>

          {isLowStock && (
            <div className="text-[11px] font-semibold text-[#C85A32] flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>
                تنها {new Intl.NumberFormat("fa-IR").format(product.stock)} عدد
                باقی مانده
              </span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
