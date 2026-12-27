"use client";

import React from "react";

export function KhoshDastLogo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const dims =
    size === "sm" ? "w-9 h-9" : size === "lg" ? "w-14 h-14" : "w-11 h-11";

  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className={`${dims} relative rounded-2xl bg-[#1B4965] flex items-center justify-center shadow-sm border border-[#D4A373]/50 overflow-hidden shrink-0`}
      >
        {/* Iranian 8-pointed Shamsa geometric craft emblem */}
        <svg
          viewBox="0 0 48 48"
          className="w-7 h-7"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <rect
            x="10"
            y="10"
            width="28"
            height="28"
            rx="4"
            stroke="#D4A373"
            strokeWidth="2.2"
          />
          <rect
            x="10"
            y="10"
            width="28"
            height="28"
            rx="4"
            transform="rotate(45 24 24)"
            stroke="#0E7490"
            strokeWidth="2.2"
            fill="#1B4965"
          />
          <circle cx="24" cy="24" r="6" fill="#C85A32" />
          <circle cx="24" cy="24" r="2.5" fill="#FAF6F0" />
        </svg>
      </div>
      <div className="flex flex-col leading-tight">
        <span className="text-xl font-extrabold tracking-tight text-[#1B4965]">
          خوش‌دست
        </span>
        <span className="text-[11px] font-medium text-[#5C6B73]">
          بازارچه هنر و صنایع دستی
        </span>
      </div>
    </div>
  );
}
