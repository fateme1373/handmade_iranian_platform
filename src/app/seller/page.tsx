"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Store,
  TrendingUp,
  Eye,
  ShoppingBag,
  Sparkles,
  PlusCircle,
  Award,
  CheckCircle2,
  PackageCheck,
  Users,
  ExternalLink,
  Upload,
} from "lucide-react";
import { useMarketplace } from "@/context/MarketplaceContext";
import { CATEGORIES, SELLER_TEMPLATES, formatToman } from "@/data/seed";
import { normalizeDigits } from "@/lib/digits";
import { CategorySlug, FulfillmentStatus } from "@/types/marketplace";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function SellerPage() {
  const {
    user,
    booths,
    products,
    services,
    orders,
    questions,
    loginWithOtp,
    setupSellerBooth,
    addProduct,
    updateProduct,
    addService,
    incrementProductView,
    updateOrderFulfillment,
    answerQuestion,
  } = useMarketplace();

  // 2-step OTP login
  const [authStep, setAuthStep] = useState<"phone" | "otp">("phone");
  const [businessTitle, setBusinessTitle] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  // Booth setup state + creation animation
  const [isCreatingBooth, setIsCreatingBooth] = useState(false);
  const [boothName, setBoothName] = useState(user?.fullName ?? "");
  const [ownerName, setOwnerName] = useState("");
  const [city, setCity] = useState("اصفهان");
  const [specialty, setSpecialty] = useState<string>(CATEGORIES[0].name);
  const [bio, setBio] = useState("");
  const [shippingFee, setShippingFee] = useState(65000);
  const [prepDays, setPrepDays] = useState(3);

  const [activeTab, setActiveTab] = useState<
    "overview" | "add" | "competitors" | "orders"
  >("overview");

  // Add Product vs Service form
  const [createKind, setCreateKind] = useState<"product" | "service">("product");
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [pTitle, setPTitle] = useState("");
  const [pCategory, setPCategory] = useState<CategorySlug>("pottery");
  const [pMaterial, setPMaterial] = useState("");
  const [pPrice, setPPrice] = useState(1500000);
  const [pDiscount, setPDiscount] = useState(0);
  const [pOfferHours, setPOfferHours] = useState(12);
  const [pStock, setPStock] = useState(5);
  const [pDesc, setPDesc] = useState("");
  const [pImg, setPImg] = useState(
    "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=700&q=80"
  );
  const [pImages, setPImages] = useState<string[]>([]);
  const [pVideoName, setPVideoName] = useState("");
  const [pHasVideo, setPHasVideo] = useState(false);

  // Service fields
  const [sTitle, setSTitle] = useState("");
  const [sType, setSType] = useState<"workshop" | "restoration" | "custom">(
    "workshop"
  );
  const [sMode, setSMode] = useState<"حضوری" | "آنلاین" | "ارسال اثر به کارگاه">(
    "حضوری"
  );
  const [sPrice, setSPrice] = useState(750000);
  const [sDuration, setSDuration] = useState("۳ ساعت");
  const [sCapacity, setSCapacity] = useState(6);
  const [sSlot, setSSlot] = useState("پنج‌شنبه ۱۰:۰۰ تا ۱۳:۰۰");
  const [sReq, setSReq] = useState("");
  const [sDesc, setSDesc] = useState("");

  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);
  const [demoBoothId, setDemoBoothId] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const myBooth = useMemo(() => {
    if (demoBoothId) return booths.find((b) => b.id === demoBoothId);
    return booths.find((b) => b.id === user?.boothId);
  }, [booths, user, demoBoothId]);

  const myProducts = useMemo(
    () => products.filter((p) => p.boothId === myBooth?.id),
    [products, myBooth]
  );

  const myServices = useMemo(
    () => services.filter((s) => s.boothId === myBooth?.id),
    [services, myBooth]
  );

  // Filter orders & questions strictly for this booth!
  const myOrders = useMemo(
    () =>
      orders.filter((o) => o.items.some((i) => i.boothId === myBooth?.id)),
    [orders, myBooth]
  );

  const myQuestions = useMemo(() => {
    const myProdIds = new Set(myProducts.map((p) => p.id));
    return questions.filter((q) => myProdIds.has(q.targetId));
  }, [questions, myProducts]);

  const totalViews = myProducts.reduce((s, p) => s + p.views, 0);
  const totalSalesCount = myProducts.reduce((s, p) => s + p.salesCount, 0);
  const totalRevenue = myProducts.reduce(
    (s, p) => s + p.price * p.salesCount,
    0
  );

  // Competitors filtered by city or craft specialty
  const competitorProducts = useMemo(() => {
    if (!myBooth) return [];
    const sameFieldOrCity = products.filter(
      (p) =>
        p.boothId !== myBooth.id &&
        (p.city.includes(myBooth.city) ||
          CATEGORIES.find((c) => c.slug === p.category)?.name ===
            myBooth.specialty)
    );
    const base =
      sameFieldOrCity.length > 0
        ? sameFieldOrCity
        : products.filter((p) => p.boothId !== myBooth.id);
    return [...base].sort((a, b) => b.salesCount - a.salesCount).slice(0, 6);
  }, [products, myBooth]);

  const handlePhoneStep = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = normalizeDigits(phone.trim());
    if (!/^09\d{9}$/.test(cleanPhone)) {
      setAuthError("شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.");
      return;
    }
    setAuthError(null);
    setAuthStep("otp");
  };

  const handleOtpLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginWithOtp(phone, otp, businessTitle || "هنرمند خوش‌دست");
    if (!res.ok) {
      setAuthError(res.error ?? "خطا");
      return;
    }
    if (businessTitle.trim()) setBoothName(businessTitle.trim());
    setAuthError(null);
  };

  const handleEnterDemoBooth = () => {
    loginWithOtp("09121111111", "7892", "استاد بهرام کریمی");
    setDemoBoothId("booth-lalejin");
    showToast("وارد غرفه نمونه «کارگاه سفال لاجورد» شدید.");
  };

  const handleCreateBooth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!boothName.trim() || !ownerName.trim()) return;
    setIsCreatingBooth(true);
    setTimeout(() => {
      setupSellerBooth({
        name: boothName.trim(),
        ownerName: ownerName.trim(),
        city,
        specialty,
        bio: bio.trim() || "کارگاه تخصصی ساخت آثار دست‌ساز اصیل ایرانی.",
        shippingFee,
        preparationDays: prepDays,
      });
      setDemoBoothId(null);
      setIsCreatingBooth(false);
      showToast("غرفه شما با موفقیت ساخته شد!");
    }, 1800);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          const dataUrl = reader.result;
          setPImages((prev) => [...prev, dataUrl]);
          setPImg(dataUrl);
        }
      };
      reader.readAsDataURL(file);
    });
    showToast(`${new Intl.NumberFormat("fa-IR").format(files.length)} تصویر بارگذاری شد.`);
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPVideoName(file.name);
    setPHasVideo(true);
    showToast(`ویدیو «${file.name}» پیوست شد.`);
  };

  const applyTemplate = (tplId: string) => {
    const tpl = SELLER_TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) return;
    setCreateKind("product");
    setPTitle(tpl.name);
    setPCategory(tpl.category);
    setPMaterial(tpl.material);
    setPPrice(tpl.suggestedPrice);
    setPDesc(tpl.description);
    showToast(`الگوی «${tpl.name}» روی فرم اعمال شد.`);
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!myBooth || !pTitle.trim()) return;
    if (editingProductId) {
      updateProduct(editingProductId, {
        title: pTitle.trim(),
        category: pCategory,
        material: pMaterial.trim() || "دست‌ساز سنتی",
        price: pPrice,
        discountPercent: pDiscount > 0 ? pDiscount : undefined,
        offerEndsAt:
          pDiscount > 0
            ? new Date(Date.now() + pOfferHours * 3600 * 1000).toISOString()
            : undefined,
        stock: pStock,
        description: pDesc.trim() || "اثر دست‌ساز اصیل.",
        imageUrl: pImages[0] ?? pImg,
        imageUrls: pImages.length > 0 ? pImages : undefined,
        hasVideo: pHasVideo,
      });
      setEditingProductId(null);
      showToast("محصول با موفقیت ویرایش شد!");
    } else {
      addProduct({
        boothId: myBooth.id,
        title: pTitle.trim(),
        category: pCategory,
        material: pMaterial.trim() || "دست‌ساز سنتی",
        city: myBooth.city,
        price: pPrice,
        discountPercent: pDiscount > 0 ? pDiscount : undefined,
        offerEndsAt:
          pDiscount > 0
            ? new Date(Date.now() + pOfferHours * 3600 * 1000).toISOString()
            : undefined,
        stock: pStock,
        description: pDesc.trim() || "اثر دست‌ساز اصیل.",
        imageUrl: pImages[0] ?? pImg,
        imageUrls: pImages.length > 0 ? pImages : undefined,
        hasVideo: pHasVideo,
      });
      showToast("محصول جدید در بازارچه منتشر شد!");
    }
    setPTitle("");
    setPDesc("");
    setPImages([]);
    setActiveTab("overview");
  };

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!myBooth || !sTitle.trim()) return;
    const labelMap = {
      workshop: "رویداد و کارگاه",
      restoration: "خدمات مرمت",
      custom: "سفارش اختصاصی",
    };
    addService({
      boothId: myBooth.id,
      title: sTitle.trim(),
      serviceType: sType,
      serviceTypeLabel: labelMap[sType],
      city: myBooth.city,
      mode: sMode,
      pricePerPerson: sPrice,
      duration: sDuration,
      maxCapacity: sCapacity,
      availableSlots: [sSlot],
      requirements: sReq.trim() || "همه ابزارها در کارگاه ارائه می‌شود.",
      description: sDesc.trim() || "رویداد تخصصی هنرهای دستی ایرانی.",
      imageUrl:
        "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=700&q=80",
    });
    setSTitle("");
    setSDesc("");
    setActiveTab("overview");
    showToast("رویداد / خدمت جدید منتشر شد!");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {toast && (
        <div className="fixed bottom-5 left-5 z-50 bg-[#1B4965] text-white px-4 py-3 rounded-2xl shadow-xl text-xs sm:text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#D4A373]" />
          <span>{toast}</span>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isCreatingBooth ? (
          /* Booth Creation Animation inspired by KhoshDast Shamsa Logo */
          <div className="max-w-md mx-auto bg-white rounded-3xl border border-[#E8DFD1] p-10 text-center space-y-5 my-12 shadow-md">
            <div className="w-20 h-20 mx-auto rounded-3xl bg-[#1B4965] flex items-center justify-center animate-pulse shadow-lg border-2 border-[#D4A373]">
              <svg
                viewBox="0 0 48 48"
                className="w-12 h-12 animate-spin"
                style={{ animationDuration: "4s" }}
                fill="none"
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
              </svg>
            </div>
            <h2 className="text-xl font-extrabold text-[#1B4965]">
              در حال ساخت غرفه «{boothName}»...
            </h2>
            <p className="text-xs text-[#5C6B73]">
              آماده‌سازی ویترین اختصاصی و ابزارهای فروش شما
            </p>
          </div>
        ) : !user && !myBooth ? (
          /* Step 1: 2-Step OTP Login (Business Name + Phone -> OTP) */
          <div className="max-w-md mx-auto bg-white rounded-3xl border border-[#E8DFD1] p-6 sm:p-8 shadow-xs space-y-5 my-8">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-[#1B4965] text-[#D4A373] mx-auto flex items-center justify-center">
                <Store className="w-7 h-7" />
              </div>
              <h1 className="text-xl font-extrabold text-[#1B4965]">
                ورود یا ساخت غرفه در خوش‌دست
              </h1>
              <p className="text-xs text-[#5C6B73]">
                نام کسب‌وکار و شماره موبایل خود را وارد کنید
              </p>
            </div>

            {authStep === "phone" ? (
              <form onSubmit={handlePhoneStep} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                    نام کسب‌وکار / غرفه
                  </label>
                  <input
                    type="text"
                    value={businessTitle}
                    onChange={(e) => setBusinessTitle(e.target.value)}
                    required
                    placeholder="مثلاً: سفال مهستی"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                    شماره موبایل
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09123456789"
                    required
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm text-left"
                  />
                </div>
                {authError && (
                  <p className="text-xs text-[#C85A32] font-semibold">
                    {authError}
                  </p>
                )}
                <button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-[#1B4965] hover:bg-[#0E7490] text-white font-bold text-sm transition cursor-pointer"
                >
                  دریافت کد تایید
                </button>
              </form>
            ) : (
              <form onSubmit={handleOtpLogin} className="space-y-4">
                <div className="flex items-center justify-between text-xs bg-[#FAF6F0] p-3 rounded-xl border border-[#E8DFD1]">
                  <span>کد تایید به {phone} ارسال شد</span>
                  <button
                    type="button"
                    onClick={() => setAuthStep("phone")}
                    className="text-[#0E7490] font-bold hover:underline cursor-pointer"
                  >
                    تغییر شماره
                  </button>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#5C6B73]">کد تایید (OTP)</span>
                    <span className="font-bold text-[#0E7490]">تستی: ۷۸۹۲</span>
                  </div>
                  <input
                    type="text"
                    dir="ltr"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="7892"
                    required
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm text-left tracking-widest"
                  />
                </div>
                {authError && (
                  <p className="text-xs text-[#C85A32] font-semibold">
                    {authError}
                  </p>
                )}
                <button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-[#1B4965] hover:bg-[#0E7490] text-white font-bold text-sm transition cursor-pointer"
                >
                  تایید و ورود
                </button>
              </form>
            )}

            <div className="pt-4 border-t border-[#E8DFD1] text-center">
              <button
                type="button"
                onClick={handleEnterDemoBooth}
                className="text-xs font-bold text-[#0E7490] hover:underline cursor-pointer"
              >
                یا ورود سریع به غرفه نمونه پر از محصول (کارگاه سفال لاجورد) ←
              </button>
            </div>
          </div>
        ) : !myBooth ? (
          /* Step 2: Booth Setup */
          <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-[#E8DFD1] p-6 sm:p-8 shadow-xs space-y-6">
            <div>
              <h1 className="text-2xl font-extrabold text-[#1B4965]">
                تنظیمات اولیه غرفه شما
              </h1>
              <p className="text-xs sm:text-sm text-[#5C6B73] mt-1">
                حوزه صنایع دستی و شهر خود را مشخص کنید تا رقبای هم‌حوزه را
                ببینید
              </p>
            </div>

            <form onSubmit={handleCreateBooth} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                    نام غرفه / کسب‌وکار
                  </label>
                  <input
                    type="text"
                    value={boothName}
                    onChange={(e) => setBoothName(e.target.value)}
                    required
                    placeholder="مثلاً: سفال مهستی"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                    نام هنرمند / مسئول غرفه
                  </label>
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    required
                    placeholder="مثلاً: مهستی کریمی"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                    حوزه صنایع دستی
                  </label>
                  <select
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                    شهر کارگاه
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm bg-white"
                  >
                    {[
                      "اصفهان",
                      "تهران",
                      "شیراز",
                      "تبریز",
                      "یزد",
                      "نیشابور",
                      "لالجین، همدان",
                      "کاشان",
                      "کرمان",
                      "مشهد",
                    ].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                    هزینه ارسال پیش‌فرض (تومان)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={shippingFee}
                    onChange={(e) => setShippingFee(Number(e.target.value))}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                    زمان آماده‌سازی سفارش (تعداد روز)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={prepDays}
                    onChange={(e) => setPrepDays(Number(e.target.value))}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                  معرفی کوتاه کارگاه
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  placeholder="داستان هنر و شیوه ساخت آثار خود را بنویسید..."
                  className="w-full p-3.5 rounded-xl border border-[#E8DFD1] text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-[#C85A32] hover:bg-[#b04b27] text-white font-bold text-sm transition cursor-pointer"
              >
                ساخت غرفه و ورود به داشبورد
              </button>
            </form>
          </div>
        ) : (
          /* Step 3: Full Seller Dashboard */
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl border border-[#E8DFD1] p-6">
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-[#1B4965]">
                    {myBooth.name}
                  </h1>
                  <span className="text-xs px-2.5 py-0.5 rounded-lg bg-[#0E7490]/10 text-[#0E7490] font-bold">
                    {myBooth.city} • {myBooth.specialty}
                  </span>
                </div>
                <p className="text-xs text-[#5C6B73] mt-1">
                  هزینه ارسال غرفه: {formatToman(myBooth.shippingFee)} •{" "}
                  <Link
                    href={`/booths/${myBooth.id}`}
                    className="text-[#0E7490] font-bold hover:underline inline-flex items-center gap-1"
                  >
                    <span>مشاهده صفحه عمومی غرفه در سایت</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { key: "overview", label: "آمار و محصولات" },
                  { key: "add", label: "+ افزودن محصول / رویداد" },
                  { key: "competitors", label: "رقبا و پرفروش‌ها" },
                  { key: "orders", label: "سفارش‌ها و پرسش‌ها" },
                ].map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() =>
                      setActiveTab(
                        t.key as "overview" | "add" | "competitors" | "orders"
                      )
                    }
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      activeTab === t.key
                        ? "bg-[#1B4965] text-white"
                        : "bg-[#FAF6F0] border border-[#E8DFD1] text-[#5C6B73]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {activeTab === "overview" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div className="bg-white rounded-2xl border border-[#E8DFD1] p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#1B4965]/10 text-[#1B4965] flex items-center justify-center">
                      <TrendingUp className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-xs text-[#5C6B73]">درآمد کل</div>
                      <div className="text-lg font-extrabold text-[#1B4965]">
                        {formatToman(totalRevenue)}
                      </div>
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl border border-[#E8DFD1] p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#0E7490]/10 text-[#0E7490] flex items-center justify-center">
                      <Eye className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-xs text-[#5C6B73]">
                        بازدید زنده آثار
                      </div>
                      <div className="text-lg font-extrabold text-[#0E7490]">
                        {new Intl.NumberFormat("fa-IR").format(totalViews)}
                      </div>
                    </div>
                  </div>
                  <div className="bg-white rounded-2xl border border-[#E8DFD1] p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#C85A32]/10 text-[#C85A32] flex items-center justify-center">
                      <ShoppingBag className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-xs text-[#5C6B73]">تعداد فروش</div>
                      <div className="text-lg font-extrabold text-[#C85A32]">
                        {new Intl.NumberFormat("fa-IR").format(totalSalesCount)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-3xl border border-[#E8DFD1] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-extrabold text-[#1B4965]">
                      آثار و رویدادهای غرفه شما
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("add")}
                      className="text-xs font-bold text-[#C85A32] flex items-center gap-1 cursor-pointer"
                    >
                      <PlusCircle className="w-4 h-4" />
                      ثبت مورد جدید
                    </button>
                  </div>

                  {myProducts.length === 0 && myServices.length === 0 ? (
                    <div className="p-8 text-center bg-[#FAF6F0] rounded-2xl border border-[#E8DFD1] space-y-3">
                      <p className="text-sm font-bold text-[#1B4965]">
                        هنوز محصول یا رویدادی ثبت نکرده‌اید!
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab("add")}
                        className="px-5 py-2.5 rounded-xl bg-[#C85A32] text-white text-xs font-bold cursor-pointer"
                      >
                        شروع با تمپلیت‌های آماده
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {myProducts.map((p) => (
                        <div
                          key={p.id}
                          className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] text-xs"
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={p.imageUrl}
                              alt={p.title}
                              className="w-14 h-14 rounded-xl object-cover"
                            />
                            <div>
                              <div className="font-bold text-sm text-[#1F2933]">
                                {p.title}
                              </div>
                              <div className="text-[#5C6B73]">
                                {formatToman(p.price)} • موجودی:{" "}
                                {new Intl.NumberFormat("fa-IR").format(p.stock)}{" "}
                                عدد
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProductId(p.id);
                                setCreateKind("product");
                                setPTitle(p.title);
                                setPCategory(p.category);
                                setPMaterial(p.material);
                                setPPrice(p.price);
                                setPStock(p.stock);
                                setPDiscount(p.discountPercent ?? 0);
                                setPDesc(p.description);
                                setPImg(p.imageUrl);
                                setPImages(p.imageUrls ?? []);
                                setPHasVideo(Boolean(p.hasVideo));
                                setActiveTab("add");
                              }}
                              className="px-3 py-1.5 rounded-lg bg-amber-500 text-white font-bold cursor-pointer"
                            >
                              ویرایش
                            </button>
                            <Link
                              href={`/products/${p.id}`}
                              className="px-3 py-1.5 rounded-lg bg-[#1B4965] text-white font-bold flex items-center gap-1"
                            >
                              <span>مشاهده در سایت</span>
                              <ExternalLink className="w-3 h-3" />
                            </Link>
                            <span className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E8DFD1] font-bold text-[#0E7490]">
                              {new Intl.NumberFormat("fa-IR").format(p.views)}{" "}
                              بازدید
                            </span>
                            <button
                              type="button"
                              onClick={() => incrementProductView(p.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#0E7490]/10 text-[#0E7490] font-bold cursor-pointer"
                            >
                              +۱ بازدید تستی
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "add" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-4 bg-white rounded-3xl border border-[#E8DFD1] p-6 space-y-4 h-fit">
                  <div className="flex items-center gap-2 text-[#1B4965] font-extrabold">
                    <Sparkles className="w-5 h-5 text-[#C85A32]" />
                    <h2>تمپلیت‌های آماده پرتقاضا</h2>
                  </div>
                  <p className="text-xs text-[#5C6B73]">
                    با کلیک روی هر الگو، فرم محصول با توضیحات استاندارد و قیمت
                    پیشنهادی پر می‌شود.
                  </p>
                  <div className="space-y-2.5">
                    {SELLER_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => applyTemplate(tpl.id)}
                        className="w-full p-3.5 rounded-2xl bg-[#FAF6F0] hover:bg-[#F3ECE1] border border-[#E8DFD1] text-right transition cursor-pointer space-y-1"
                      >
                        <div className="font-bold text-xs text-[#1B4965]">
                          {tpl.name}
                        </div>
                        <div className="text-[11px] text-[#5C6B73]">
                          قیمت پیشنهادی: {formatToman(tpl.suggestedPrice)}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-8 bg-white rounded-3xl border border-[#E8DFD1] p-6 space-y-5">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setCreateKind("product")}
                      className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                        createKind === "product"
                          ? "bg-[#1B4965] text-white"
                          : "bg-[#FAF6F0] text-[#5C6B73]"
                      }`}
                    >
                      ثبت محصول فیزیکی
                    </button>
                    <button
                      type="button"
                      onClick={() => setCreateKind("service")}
                      className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                        createKind === "service"
                          ? "bg-[#0E7490] text-white"
                          : "bg-[#FAF6F0] text-[#5C6B73]"
                      }`}
                    >
                      ثبت رویداد یا خدمت هنری
                    </button>
                  </div>

                  {createKind === "product" ? (
                    <form onSubmit={handleAddProduct} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                            عنوان محصول *
                          </label>
                          <input
                            type="text"
                            value={pTitle}
                            onChange={(e) => setPTitle(e.target.value)}
                            required
                            placeholder="مثلاً: گلدان سفالی لعاب فیروزه‌ای"
                            className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                            دسته‌بندی هنر
                          </label>
                          <select
                            value={pCategory}
                            onChange={(e) =>
                              setPCategory(e.target.value as CategorySlug)
                            }
                            className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm bg-white"
                          >
                            {CATEGORIES.map((c) => (
                              <option key={c.slug} value={c.slug}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                            جنس / متریال
                          </label>
                          <input
                            type="text"
                            value={pMaterial}
                            onChange={(e) => setPMaterial(e.target.value)}
                            placeholder="سفال و لعاب معدنی"
                            className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                            قیمت فروش (تومان) *
                          </label>
                          <input
                            type="number"
                            min={10000}
                            value={pPrice}
                            onChange={(e) => setPPrice(Number(e.target.value))}
                            className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                            موجودی انبار (عدد) *
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={pStock}
                            onChange={(e) => setPStock(Number(e.target.value))}
                            className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF6F0] p-4 rounded-2xl border border-[#E8DFD1]">
                        <div>
                          <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                            درصد تخفیف زمان‌دار (۰ = بدون تخفیف)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={70}
                            value={pDiscount}
                            onChange={(e) =>
                              setPDiscount(Number(e.target.value))
                            }
                            className="w-full h-10 px-3 rounded-xl border border-[#E8DFD1] bg-white text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                            مدت اعتبار تخفیف (ساعت)
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={72}
                            value={pOfferHours}
                            onChange={(e) =>
                              setPOfferHours(Number(e.target.value))
                            }
                            className="w-full h-10 px-3 rounded-xl border border-[#E8DFD1] bg-white text-sm"
                          />
                        </div>
                      </div>

                      {/* Image & Video Upload */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="flex items-center justify-center gap-2 h-12 px-4 rounded-xl border-2 border-dashed border-[#0E7490]/40 bg-[#FAF6F0] hover:bg-[#F3ECE1] text-xs font-bold text-[#1B4965] cursor-pointer">
                          <Upload className="w-4 h-4 text-[#0E7490]" />
                          <span>آپلود تصاویر محصول (چندتایی)</span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                        </label>
                        <label className="flex items-center justify-center gap-2 h-12 px-4 rounded-xl border-2 border-dashed border-[#C85A32]/40 bg-[#FAF6F0] hover:bg-[#F3ECE1] text-xs font-bold text-[#1B4965] cursor-pointer">
                          <Upload className="w-4 h-4 text-[#C85A32]" />
                          <span>
                            {pVideoName
                              ? `ویدیو: ${pVideoName}`
                              : "آپلود ویدیو معرفی (اختیاری)"}
                          </span>
                          <input
                            type="file"
                            accept="video/*"
                            onChange={handleVideoUpload}
                            className="hidden"
                          />
                        </label>
                      </div>

                      {pImages.length > 0 && (
                        <div className="flex flex-wrap gap-2.5 p-3 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1]">
                          {pImages.map((src, idx) => (
                            <div key={idx} className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#D4A373]">
                              <img src={src} alt={`preview-${idx}`} className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() => setPImages((prev) => prev.filter((_, i) => i !== idx))}
                                className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/70 text-white text-[10px] flex items-center justify-center cursor-pointer"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                          توضیحات کامل اثر
                        </label>
                        <textarea
                          value={pDesc}
                          onChange={(e) => setPDesc(e.target.value)}
                          rows={3}
                          placeholder="ابعاد، نحوه نگهداری، داستان ساخت..."
                          className="w-full p-3.5 rounded-xl border border-[#E8DFD1] text-sm"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full h-12 rounded-xl bg-[#C85A32] hover:bg-[#b04b27] text-white font-bold text-sm cursor-pointer"
                      >
                        انتشار محصول در خوش‌دست
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleAddService} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#5C6B73] mb-1">
                          عنوان رویداد یا خدمت هنری *
                        </label>
                        <input
                          type="text"
                          value={sTitle}
                          onChange={(e) => setSTitle(e.target.value)}
                          required
                          placeholder="مثلاً: کارگاه سفالگری آخر هفته"
                          className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <select
                          value={sType}
                          onChange={(e) =>
                            setSType(
                              e.target.value as
                                | "workshop"
                                | "restoration"
                                | "custom"
                            )
                          }
                          className="h-11 px-3 rounded-xl border border-[#E8DFD1] text-sm bg-white"
                        >
                          <option value="workshop">رویداد و کارگاه</option>
                          <option value="restoration">خدمات مرمت</option>
                          <option value="custom">سفارش اختصاصی</option>
                        </select>
                        <select
                          value={sMode}
                          onChange={(e) =>
                            setSMode(
                              e.target.value as
                                | "حضوری"
                                | "آنلاین"
                                | "ارسال اثر به کارگاه"
                            )
                          }
                          className="h-11 px-3 rounded-xl border border-[#E8DFD1] text-sm bg-white"
                        >
                          <option value="حضوری">حضوری</option>
                          <option value="آنلاین">آنلاین</option>
                          <option value="ارسال اثر به کارگاه">
                            ارسال اثر به کارگاه
                          </option>
                        </select>
                        <input
                          type="number"
                          value={sPrice}
                          onChange={(e) => setSPrice(Number(e.target.value))}
                          placeholder="هزینه (تومان)"
                          className="h-11 px-3 rounded-xl border border-[#E8DFD1] text-sm"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <input
                          type="text"
                          value={sSlot}
                          onChange={(e) => setSSlot(e.target.value)}
                          placeholder="سانس (مثلاً جمعه ۱۵ تا ۱۸)"
                          className="h-11 px-3 rounded-xl border border-[#E8DFD1] text-sm"
                        />
                        <input
                          type="text"
                          value={sDuration}
                          onChange={(e) => setSDuration(e.target.value)}
                          placeholder="مدت زمان"
                          className="h-11 px-3 rounded-xl border border-[#E8DFD1] text-sm"
                        />
                        <input
                          type="number"
                          value={sCapacity}
                          onChange={(e) => setSCapacity(Number(e.target.value))}
                          placeholder="ظرفیت (نفر)"
                          className="h-11 px-3 rounded-xl border border-[#E8DFD1] text-sm"
                        />
                      </div>

                      <input
                        type="text"
                        value={sReq}
                        onChange={(e) => setSReq(e.target.value)}
                        placeholder="پیشنیازها یا ابزار مورد نیاز"
                        className="w-full h-11 px-3.5 rounded-xl border border-[#E8DFD1] text-sm"
                      />

                      <textarea
                        value={sDesc}
                        onChange={(e) => setSDesc(e.target.value)}
                        rows={3}
                        placeholder="توضیحات رویداد یا خدمت..."
                        className="w-full p-3.5 rounded-xl border border-[#E8DFD1] text-sm"
                      />

                      <button
                        type="submit"
                        className="w-full h-12 rounded-xl bg-[#0E7490] hover:bg-[#1B4965] text-white font-bold text-sm cursor-pointer"
                      >
                        انتشار رویداد / خدمت
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}

            {activeTab === "competitors" && (
              <div className="bg-white rounded-3xl border border-[#E8DFD1] p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#0E7490]" />
                  <h2 className="text-lg font-extrabold text-[#1B4965]">
                    رقبا و پرفروش‌های حوزه «{myBooth.specialty}» و شهر «
                    {myBooth.city}»
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {competitorProducts.map((cp) => {
                    const b = booths.find((x) => x.id === cp.boothId);
                    return (
                      <div
                        key={cp.id}
                        className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] space-y-2 text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={cp.imageUrl}
                            alt={cp.title}
                            className="w-16 h-16 rounded-xl object-cover"
                          />
                          <div>
                            <div className="font-bold text-[#1B4965] line-clamp-1">
                              {cp.title}
                            </div>
                            <div className="text-[#5C6B73]">
                              {b?.name} • {cp.city}
                            </div>
                          </div>
                        </div>
                        <div className="flex justify-between pt-2 border-t border-[#E8DFD1] font-bold">
                          <span className="text-[#1B4965]">
                            {formatToman(cp.price)}
                          </span>
                          <span className="text-[#C85A32] flex items-center gap-1">
                            <Award className="w-3.5 h-3.5" />
                            {new Intl.NumberFormat("fa-IR").format(
                              cp.salesCount
                            )}{" "}
                            فروش
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === "orders" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-[#E8DFD1] p-6 space-y-4">
                  <h2 className="font-extrabold text-[#1B4965] flex items-center gap-2">
                    <PackageCheck className="w-5 h-5 text-[#0E7490]" />
                    سفارش‌های دریافتی این غرفه ({new Intl.NumberFormat("fa-IR").format(myOrders.length)})
                  </h2>
                  {myOrders.length === 0 ? (
                    <p className="text-xs text-[#5C6B73] bg-[#FAF6F0] p-4 rounded-2xl">
                      هنوز سفارشی برای این غرفه ثبت نشده است.
                    </p>
                  ) : (
                    myOrders.map((ord) => (
                      <div
                        key={ord.id}
                        className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] space-y-2 text-xs"
                      >
                        <div className="flex justify-between font-bold text-[#1B4965]">
                          <span>{ord.id}</span>
                          <span>{ord.buyerName}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="text-[#5C6B73]">وضعیت فعلی:</span>
                          <select
                            value={ord.fulfillmentStatus}
                            onChange={(e) => {
                              updateOrderFulfillment(
                                ord.id,
                                e.target.value as FulfillmentStatus
                              );
                              showToast("وضعیت سفارش به‌روزرسانی شد.");
                            }}
                            className="h-9 px-3 rounded-lg border border-[#E8DFD1] bg-white font-semibold"
                          >
                            {[
                              "ثبت شده",
                              "در حال آماده‌سازی",
                              "تحویل به پست",
                              "تحویل شده",
                            ].map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="bg-white rounded-3xl border border-[#E8DFD1] p-6 space-y-4">
                  <h2 className="font-extrabold text-[#1B4965]">
                    پرسش‌های مشتریان درباره آثار شما ({new Intl.NumberFormat("fa-IR").format(myQuestions.length)})
                  </h2>
                  {myQuestions.length === 0 ? (
                    <p className="text-xs text-[#5C6B73] bg-[#FAF6F0] p-4 rounded-2xl">
                      هنوز پرسشی برای آثار این غرفه ثبت نشده است.
                    </p>
                  ) : (
                    myQuestions.map((q) => (
                      <div
                        key={q.id}
                        className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E8DFD1] space-y-2 text-xs"
                      >
                        <div className="font-bold">
                          {q.authorName}: {q.question}
                        </div>
                        {q.answer ? (
                          <div className="text-[#0E7490]">پاسخ: {q.answer}</div>
                        ) : (
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={replyDrafts[q.id] ?? ""}
                              onChange={(e) =>
                                setReplyDrafts((prev) => ({
                                  ...prev,
                                  [q.id]: e.target.value,
                                }))
                              }
                              placeholder="پاسخ خود را بنویسید..."
                              className="flex-1 h-9 px-3 rounded-lg border border-[#E8DFD1] bg-white"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (!replyDrafts[q.id]?.trim()) return;
                                answerQuestion(q.id, replyDrafts[q.id].trim());
                                showToast("پاسخ شما ثبت شد.");
                              }}
                              className="px-3 rounded-lg bg-[#0E7490] text-white font-bold cursor-pointer"
                            >
                              ارسال
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
