"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  BOOTHS,
  INITIAL_ORDERS,
  INITIAL_QUESTIONS,
  INITIAL_REVIEWS,
  INITIAL_TICKETS,
  PRODUCTS,
  SERVICES,
} from "@/data/seed";
import {
  Booth,
  CartItem,
  FulfillmentStatus,
  Order,
  PaymentStatus,
  Product,
  QuestionItem,
  Review,
  ServiceItem,
  SupportTicket,
  UserSession,
} from "@/types/marketplace";
import { normalizeDigits } from "@/lib/digits";

interface MarketplaceState {
  booths: Booth[];
  products: Product[];
  services: ServiceItem[];
  reviews: Review[];
  questions: QuestionItem[];
  cart: CartItem[];
  orders: Order[];
  tickets: SupportTicket[];
  user: UserSession | null;
}

interface MarketplaceContextValue extends MarketplaceState {
  isHydrated: boolean;
  loginWithOtp: (phone: string, otp: string, fullName?: string) => { ok: boolean; error?: string };
  logout: () => void;
  setupSellerBooth: (input: {
    name: string;
    ownerName: string;
    city: string;
    specialty: string;
    bio: string;
    shippingFee: number;
    preparationDays: number;
  }) => Booth;
  addProduct: (product: Omit<Product, "id" | "views" | "salesCount" | "rating" | "reviewCount" | "createdAt">) => Product;
  updateProduct: (productId: string, updates: Partial<Product>) => void;
  addService: (service: Omit<ServiceItem, "id" | "rating" | "reviewCount">) => ServiceItem;
  incrementProductView: (productId: string) => void;
  addToCart: (productId: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  placeOrder: (order: Omit<Order, "id" | "createdAt">) => Order;
  updateOrderPaymentStatus: (orderId: string, status: PaymentStatus) => void;
  updateOrderFulfillment: (orderId: string, status: FulfillmentStatus) => void;
  addReview: (targetId: string, authorName: string, rating: number, comment: string) => void;
  addQuestion: (targetId: string, authorName: string, question: string) => void;
  answerQuestion: (questionId: string, answer: string) => void;
  addTicket: (ticket: Omit<SupportTicket, "id" | "status" | "createdAt">) => SupportTicket;
  resetDemoData: () => void;
}

const STORAGE_KEY = "khoshdast_state_v4";

const DEFAULT_STATE: MarketplaceState = {
  booths: BOOTHS,
  products: PRODUCTS,
  services: SERVICES,
  reviews: INITIAL_REVIEWS,
  questions: INITIAL_QUESTIONS,
  cart: [],
  orders: INITIAL_ORDERS,
  tickets: INITIAL_TICKETS,
  user: null,
};

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

export function MarketplaceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = useState<MarketplaceState>(DEFAULT_STATE);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<MarketplaceState>;
        setState({
          booths: parsed.booths?.length ? parsed.booths : BOOTHS,
          products: parsed.products?.length ? parsed.products : PRODUCTS,
          services: parsed.services?.length ? parsed.services : SERVICES,
          reviews: parsed.reviews ?? INITIAL_REVIEWS,
          questions: parsed.questions ?? INITIAL_QUESTIONS,
          cart: parsed.cart ?? [],
          orders: parsed.orders ?? INITIAL_ORDERS,
          tickets: parsed.tickets ?? INITIAL_TICKETS,
          user: parsed.user ?? null,
        });
      }
    } catch {
      // Fallback to default seed
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, isHydrated]);

  const loginWithOtp = (phone: string, otp: string, fullName?: string) => {
    const cleanPhone = normalizeDigits(phone.trim());
    const cleanOtp = normalizeDigits(otp.trim());
    if (!/^09\d{9}$/.test(cleanPhone)) {
      return {
        ok: false,
        error: "شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود (مثلاً 09123456789).",
      };
    }
    if (cleanOtp !== "7892") {
      return {
        ok: false,
        error: "کد تایید نادرست است. در محیط تست از کد ۷۸۹۲ استفاده کنید.",
      };
    }
    setState((prev) => ({
      ...prev,
      user: {
        phone: cleanPhone,
        fullName:
          fullName?.trim() || prev.user?.fullName || "کاربر خوش‌دست",
        boothId: prev.user?.boothId,
      },
    }));
    return { ok: true };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, user: null }));
  };

  const setupSellerBooth: MarketplaceContextValue["setupSellerBooth"] = (
    input
  ) => {
    const newBooth: Booth = {
      id: `booth-${Date.now()}`,
      name: input.name,
      ownerName: input.ownerName,
      city: input.city,
      specialty: input.specialty,
      bio: input.bio,
      rating: 5.0,
      reviewCount: 0,
      totalSales: 0,
      shippingFee: input.shippingFee,
      preparationDays: input.preparationDays,
      badges: ["غرفه جدید خوش‌دست"],
      avatarUrl:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&q=80",
      coverUrl:
        "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=900&q=80",
    };
    setState((prev) => ({
      ...prev,
      booths: [newBooth, ...prev.booths],
      user: prev.user
        ? { ...prev.user, fullName: input.ownerName, boothId: newBooth.id }
        : { phone: "09120000000", fullName: input.ownerName, boothId: newBooth.id },
    }));
    return newBooth;
  };

  const addProduct: MarketplaceContextValue["addProduct"] = (input) => {
    const newProduct: Product = {
      ...input,
      id: `prod-${Date.now()}`,
      views: 1,
      salesCount: 0,
      rating: 5.0,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      products: [newProduct, ...prev.products],
    }));
    return newProduct;
  };

  const updateProduct: MarketplaceContextValue["updateProduct"] = (
    productId,
    updates
  ) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, ...updates } : p
      ),
    }));
  };

  const addService: MarketplaceContextValue["addService"] = (input) => {
    const newService: ServiceItem = {
      ...input,
      id: `srv-${Date.now()}`,
      rating: 5.0,
      reviewCount: 0,
    };
    setState((prev) => ({
      ...prev,
      services: [newService, ...prev.services],
    }));
    return newService;
  };

  const incrementProductView = (productId: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, views: p.views + 1 } : p
      ),
    }));
  };

  const addToCart = (productId: string, quantity = 1) => {
    setState((prev) => {
      const product = prev.products.find((p) => p.id === productId);
      if (!product || product.stock <= 0) return prev;
      const existing = prev.cart.find((c) => c.productId === productId);
      if (existing) {
        const nextQty = Math.min(product.stock, existing.quantity + quantity);
        return {
          ...prev,
          cart: prev.cart.map((c) =>
            c.productId === productId ? { ...c, quantity: nextQty } : c
          ),
        };
      }
      return {
        ...prev,
        cart: [
          ...prev.cart,
          { productId, quantity: Math.min(product.stock, quantity) },
        ],
      };
    });
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    setState((prev) => {
      if (quantity <= 0) {
        return {
          ...prev,
          cart: prev.cart.filter((c) => c.productId !== productId),
        };
      }
      const product = prev.products.find((p) => p.id === productId);
      const maxStock = product?.stock ?? quantity;
      return {
        ...prev,
        cart: prev.cart.map((c) =>
          c.productId === productId
            ? { ...c, quantity: Math.min(maxStock, quantity) }
            : c
        ),
      };
    });
  };

  const removeFromCart = (productId: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => c.productId !== productId),
    }));
  };

  const clearCart = () => {
    setState((prev) => ({ ...prev, cart: [] }));
  };

  const placeOrder: MarketplaceContextValue["placeOrder"] = (input) => {
    const newOrder: Order = {
      ...input,
      id: `KD-1405-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: "امروز",
    };

    setState((prev) => {
      let updatedProducts = prev.products;
      let updatedBooths = prev.booths;

      if (newOrder.paymentStatus === "success" && newOrder.kind === "product") {
        updatedProducts = prev.products.map((p) => {
          const ordered = newOrder.items.find((i) => i.productId === p.id);
          if (!ordered) return p;
          return {
            ...p,
            stock: Math.max(0, p.stock - ordered.quantity),
            salesCount: p.salesCount + ordered.quantity,
          };
        });
        updatedBooths = prev.booths.map((b) => {
          const boothQty = newOrder.items
            .filter((i) => i.boothId === b.id)
            .reduce((acc, i) => acc + i.quantity, 0);
          return boothQty > 0
            ? { ...b, totalSales: b.totalSales + boothQty }
            : b;
        });
      }

      return {
        ...prev,
        products: updatedProducts,
        booths: updatedBooths,
        orders: [newOrder, ...prev.orders],
        cart:
          newOrder.kind === "product" && newOrder.paymentStatus !== "failed"
            ? []
            : prev.cart,
      };
    });

    return newOrder;
  };

  const updateOrderPaymentStatus = (
    orderId: string,
    status: PaymentStatus
  ) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, paymentStatus: status } : o
      ),
    }));
  };

  const updateOrderFulfillment = (
    orderId: string,
    status: FulfillmentStatus
  ) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, fulfillmentStatus: status } : o
      ),
    }));
  };

  const addReview = (
    targetId: string,
    authorName: string,
    rating: number,
    comment: string
  ) => {
    const newRev: Review = {
      id: `rev-${Date.now()}`,
      targetId,
      authorName,
      rating,
      comment,
      verifiedPurchase: true,
      createdAt: "امروز",
    };
    setState((prev) => ({
      ...prev,
      reviews: [newRev, ...prev.reviews],
      products: prev.products.map((p) => {
        if (p.id !== targetId) return p;
        const newCount = p.reviewCount + 1;
        const newRating = Number(
          ((p.rating * p.reviewCount + rating) / newCount).toFixed(1)
        );
        return { ...p, reviewCount: newCount, rating: newRating };
      }),
    }));
  };

  const addQuestion = (
    targetId: string,
    authorName: string,
    question: string
  ) => {
    const newQ: QuestionItem = {
      id: `q-${Date.now()}`,
      targetId,
      authorName,
      question,
      createdAt: "امروز",
    };
    setState((prev) => ({
      ...prev,
      questions: [newQ, ...prev.questions],
    }));
  };

  const answerQuestion = (questionId: string, answer: string) => {
    setState((prev) => ({
      ...prev,
      questions: prev.questions.map((q) =>
        q.id === questionId ? { ...q, answer } : q
      ),
    }));
  };

  const addTicket: MarketplaceContextValue["addTicket"] = (input) => {
    const newTicket: SupportTicket = {
      ...input,
      id: `TCK-${Math.floor(100 + Math.random() * 900)}`,
      status: "در حال بررسی",
      createdAt: "امروز",
    };
    setState((prev) => ({
      ...prev,
      tickets: [newTicket, ...prev.tickets],
    }));
    return newTicket;
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
  };

  return (
    <MarketplaceContext.Provider
      value={{
        ...state,
        isHydrated,
        loginWithOtp,
        logout,
        setupSellerBooth,
        addProduct,
        updateProduct,
        addService,
        incrementProductView,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        placeOrder,
        updateOrderPaymentStatus,
        updateOrderFulfillment,
        addReview,
        addQuestion,
        answerQuestion,
        addTicket,
        resetDemoData,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error("useMarketplace must be used inside MarketplaceProvider");
  }
  return ctx;
}
