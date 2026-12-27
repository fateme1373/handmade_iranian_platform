"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Sparkles, RotateCcw, ArrowLeft } from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { formatToman } from "@/data/seed";
import { CategorySlug } from "@/types/marketplace";

const QUIZ_QUESTIONS = [
  {
    q: "۱. یه روز تعطیل ایده‌آل برات چطوریه؟",
    options: [
      { label: "چای و گپ‌وگفت صمیمی کنار خانواده", cat: "pottery" as CategorySlug },
      { label: "کشف جاهای جدید و سفر ماجراجویانه", cat: "kilim" as CategorySlug },
      { label: "کافه دنج، کتاب و استایل مینیمال", cat: "leather" as CategorySlug },
      { label: "مهمونی شیک و جمع‌های پرانرژی", cat: "turquoise" as CategorySlug },
    ],
  },
  {
    q: "۲. کدوم رنگ بیشتر حالت رو خوب می‌کنه؟",
    options: [
      { label: "آبی فیروزه‌ای و درخشان", cat: "turquoise" as CategorySlug },
      { label: "آجری، خاکی و رنگ‌های گرم", cat: "pottery" as CategorySlug },
      { label: "لاجوردی عمیق و طلایی", cat: "minakari" as CategorySlug },
      { label: "قهوه‌ای کلاسیک و اصیل", cat: "leather" as CategorySlug },
    ],
  },
  {
    q: "۳. تو جمع دوستان معمولاً چه نقشی داری؟",
    options: [
      { label: "اونیه که همه باهاش احساس آرامش می‌کنن", cat: "termeh" as CategorySlug },
      { label: "پر از جزئیات دقیق و ایده‌های خاص", cat: "khatam" as CategorySlug },
      { label: "محکم، باوقار و تکیه‌گاه جمع", cat: "qalamzani" as CategorySlug },
      { label: "پرانرژی، رنگارنگ و خوش‌سلیقه", cat: "kilim" as CategorySlug },
    ],
  },
  {
    q: "۴. کدوم ویژگی برات مهم‌تره؟",
    options: [
      { label: "کاربردی بودن و دوام بالا", cat: "leather" as CategorySlug },
      { label: "ظرافت و هنر دستِ باحوصله", cat: "minakari" as CategorySlug },
      { label: "اصالت و حس نوستالژیک ایرانی", cat: "termeh" as CategorySlug },
      { label: "درخشش و چشم‌نواز بودن", cat: "turquoise" as CategorySlug },
    ],
  },
];

const RESULTS: Record<
  CategorySlug,
  { title: string; emoji: string; desc: string; img: string }
> = {
  pottery: {
    title: "سفال لعاب فیروزه‌ای لالجین!",
    emoji: "🏺",
    desc: "تو گرم، صمیمی و دوست‌داشتنی هستی؛ درست مثل یه قوری سفالی که دورهمی‌های چای رو قشنگ‌تر می‌کنه!",
    img: "/categories/pottery.jpg",
  },
  turquoise: {
    title: "فیروزه‌کوبی نیشابور!",
    emoji: "💎",
    desc: "تو خاص، چشم‌نواز و پرانرژی هستی؛ هر جا بری نگاه‌ها رو به خودت جذب می‌کنی!",
    img: "/categories/turquoise.jpg",
  },
  minakari: {
    title: "میناکاری لاجوردی اصفهان!",
    emoji: "✨",
    desc: "باوقار، هنردوست و دقیق! مثل نقوش اسلیمی مینا، پر از ظرافت و زیبایی ماندگاری.",
    img: "/categories/minakari.jpg",
  },
  qalamzani: {
    title: "قلم‌زنی روی مس اصفهان!",
    emoji: "🔨",
    desc: "محکم، اصیل و باصلابت! مثل مس قلم‌زنی، ارزشت با گذر زمان بیشتر هم می‌شه.",
    img: "/categories/qalamzani.jpg",
  },
  kilim: {
    title: "گلیم دست‌بافت قشقایی!",
    emoji: "🧶",
    desc: "رنگارنگ، آزاد و ماجراجو! عاشق طبیعت و سفر و زندگی پر از رنگ و قصه.",
    img: "/categories/kilim.jpg",
  },
  leather: {
    title: "چرم دست‌دوز تبریز!",
    emoji: "👜",
    desc: "خوش‌استایل، کاربردی و ماندگار! همیشه شیک و آماده برای چالش‌های روزمره.",
    img: "/categories/leather.jpg",
  },
  khatam: {
    title: "خاتم‌کاری ظریف شیراز!",
    emoji: "🔷",
    desc: "منظم، باحوصله و عاشق جزئیات! مثل مثلث‌های ریز خاتم، کنار هم شاهکار می‌سازی.",
    img: "/categories/khatam.jpg",
  },
  termeh: {
    title: "ترمه ابریشم یزد!",
    emoji: "🪶",
    desc: "نرم، مهربان و بااصالت! حضور تو به هر فضایی حس آرامش و شکوه می‌ده.",
    img: "/categories/termeh.jpg",
  },
};

export function CraftPersonalityQuiz() {
  const { products } = useMarketplace();
  const [step, setStep] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [scores, setScores] = useState<Partial<Record<CategorySlug, number>>>(
    {}
  );
  const [resultCat, setResultCat] = useState<CategorySlug | null>(null);

  const handleAnswer = (label: string, cat: CategorySlug) => {
    if (selectedOption) return;
    setSelectedOption(label);
    setTimeout(() => {
      const nextScores = { ...scores, [cat]: (scores[cat] ?? 0) + 1 };
      setScores(nextScores);
      setSelectedOption(null);
      if (step + 1 < QUIZ_QUESTIONS.length) {
        setStep(step + 1);
      } else {
        const winner = (Object.entries(nextScores).sort(
          (a, b) => (b[1] ?? 0) - (a[1] ?? 0)
        )[0]?.[0] ?? "pottery") as CategorySlug;
        setResultCat(winner);
      }
    }, 320);
  };

  const resetQuiz = () => {
    setStep(0);
    setScores({});
    setResultCat(null);
  };

  const matchingProducts = useMemo(() => {
    if (!resultCat) return [];
    return products.filter((p) => p.category === resultCat).slice(0, 2);
  }, [products, resultCat]);

  const result = resultCat ? RESULTS[resultCat] : null;

  return (
    <div className="bg-gradient-to-l from-[#1B4965] via-[#1B4965] to-[#0E7490] text-[#FAF6F0] rounded-3xl p-6 sm:p-8 shadow-lg border border-[#D4A373]/40">
      {!result ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[#D4A373] text-xs font-bold">
              <Sparkles className="w-4 h-4" />
              بازی سرگرمی خوش‌دست
            </span>
            <span className="text-xs text-white/75">
              سوال {new Intl.NumberFormat("fa-IR").format(step + 1)} از{" "}
              {new Intl.NumberFormat("fa-IR").format(QUIZ_QUESTIONS.length)}
            </span>
          </div>

          <h3 className="text-xl sm:text-2xl font-extrabold">
            اگر صنایع دستی ایرانی بودی، چی بودی؟ 🎨
          </h3>
          <p className="text-sm sm:text-base font-semibold text-[#FAF6F0]/95">
            {QUIZ_QUESTIONS[step].q}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {QUIZ_QUESTIONS[step].options.map((opt) => {
              const isSelected = selectedOption === opt.label;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => handleAnswer(opt.label, opt.cat)}
                  className={`p-3.5 rounded-2xl border text-right text-xs sm:text-sm font-semibold transition cursor-pointer ${
                    isSelected
                      ? "bg-[#D4A373] text-[#1F2933] border-white scale-[0.98] shadow-md"
                      : "bg-white/10 hover:bg-[#D4A373]/80 hover:text-[#1F2933] border-white/15"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-4">
            <img
              src={result.img}
              alt={result.title}
              className="w-full max-w-[220px] mx-auto aspect-square rounded-3xl object-cover border-2 border-[#D4A373] shadow-xl"
            />
          </div>
          <div className="md:col-span-8 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#D4A373]">
                نتیجه تست شخصیت هنری شما:
              </span>
              <button
                type="button"
                onClick={resetQuiz}
                className="text-xs text-white/80 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                تست مجدد
              </button>
            </div>
            <h3 className="text-2xl font-extrabold">
              {result.emoji} تو «{result.title}» هستی!
            </h3>
            <p className="text-sm text-[#FAF6F0]/90 leading-relaxed">
              {result.desc}
            </p>

            {matchingProducts.length > 0 && (
              <div className="pt-2 space-y-2">
                <div className="text-xs font-bold text-[#D4A373]">
                  آثار متناسب با شخصیت تو در خوش‌دست:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {matchingProducts.map((p) => (
                    <Link
                      key={p.id}
                      href={`/products/${p.id}`}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white text-[#1F2933] hover:bg-[#FAF6F0] transition"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-xs truncate">
                          {p.title}
                        </div>
                        <div className="text-[11px] font-extrabold text-[#C85A32] mt-0.5">
                          {formatToman(p.price)}
                        </div>
                      </div>
                      <ArrowLeft className="w-4 h-4 text-[#1B4965] shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
