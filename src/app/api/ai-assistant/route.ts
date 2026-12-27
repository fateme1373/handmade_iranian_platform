import { NextRequest, NextResponse } from "next/server";
import { PRODUCTS } from "@/data/seed";

interface AiRequestBody {
  query: string;
  catalog?: Array<{
    id: string;
    title: string;
    category: string;
    material: string;
    city: string;
    price: number;
    discountPercent?: number;
  }>;
}

function localSmartSearch(
  query: string,
  catalog: NonNullable<AiRequestBody["catalog"]>
) {
  const q = query.trim().toLowerCase();
  const maxMatch = q.match(/(?:زیر|تا)\s*(\d+(?:[.,]\d+)?)\s*(میلیون|تومن|تومان|هزار)?/);
  const minMatch = q.match(/(?:بالای|از)\s*(\d+(?:[.,]\d+)?)\s*(میلیون|تومن|تومان|هزار)?/);

  const parseAmount = (m: RegExpMatchArray | null) => {
    if (!m) return null;
    const num = parseFloat(m[1].replace(",", "."));
    const unit = m[2] ?? (num <= 50 ? "میلیون" : "تومان");
    if (unit === "میلیون") return num * 1_000_000;
    if (unit === "هزار") return num * 1_000;
    return num;
  };

  const maxBudget = parseAmount(maxMatch);
  const minBudget = parseAmount(minMatch);

  const keywords = q
    .split(/\s+/)
    .filter(
      (w) =>
        w.length > 1 &&
        !["تا", "زیر", "برای", "میخوام", "می‌خوام", "با", "تم", "یه", "هدیه", "یا", "دنبال", "میگردم", "قرمز", "آبی"].includes(w)
    );

  const scored = catalog
    .map((item) => {
      const effectivePrice = item.discountPercent
        ? Math.round(item.price * (1 - item.discountPercent / 100))
        : item.price;

      if (maxBudget && effectivePrice > maxBudget) {
        return { item, score: -1 };
      }
      if (minBudget && effectivePrice < minBudget) {
        return { item, score: -1 };
      }

      const haystack =
        `${item.title} ${item.material} ${item.city} ${item.category}`.toLowerCase();
      let score = 0;
      for (const kw of keywords) {
        if (haystack.includes(kw)) score += 3;
      }
      if (q.includes("هدیه") && effectivePrice <= 3_000_000) score += 1;
      if (q.includes("تخفیف") && (item.discountPercent ?? 0) > 0) score += 3;

      return { item, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const matchedIds = scored.map((s) => s.item.id);
  let reply =
    matchedIds.length > 0
      ? `بر اساس سلیقه و بودجه شما، ${new Intl.NumberFormat("fa-IR").format(
          matchedIds.length
        )} اثر دست‌ساز اصیل را انتخاب کردم که می‌توانید در لیست زیر ببینید.`
      : `متاسفانه در حال حاضر اثری دقیقاً مطابق با «${query}» در بازارچه موجود نیست. می‌توانید دسته‌بندی‌های فیروزه‌کوبی، سفال یا چرم دست‌دوز را بررسی کنید.`;

  if (matchedIds.length > 0 && (q.includes("مادر") || q.includes("هدیه"))) {
    reply =
      "برای هدیه به عزیزانتان، آثار اصیل و ماندگاری مثل کیف چرم دست‌دوز، رومیزی ترمه ابریشم و ظروف فیروزه‌کوبی را پیشنهاد می‌کنم که هم کاربردی هستند و هم یادگاری ارزشمندی می‌مانند:";
  }

  return { reply, matchedIds, source: "local-smart-engine" };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as AiRequestBody;
    const query = body.query?.trim();
    if (!query) {
      return NextResponse.json(
        { reply: "لطفاً نیاز یا سلیقه خود را بنویسید.", matchedIds: [] },
        { status: 400 }
      );
    }

    const catalog =
      body.catalog && body.catalog.length > 0
        ? body.catalog
        : PRODUCTS.map((p) => ({
            id: p.id,
            title: p.title,
            category: p.category,
            material: p.material,
            city: p.city,
            price: p.price,
            discountPercent: p.discountPercent,
          }));

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(localSmartSearch(query, catalog));
    }

    const prompt = `You are a helpful Persian handicraft shopping assistant for the Iranian marketplace "خوش‌دست".
User request: "${query}"
Available products JSON:
${JSON.stringify(catalog)}

Return ONLY valid JSON with this exact shape:
{"reply": "یک پاسخ کوتاه، صمیمی و فارسی برای راهنمایی خریدار", "matchedIds": ["prod-1", "prod-2"]}
Pick up to 4 most relevant product IDs.`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" },
        }),
      }
    );

    if (!res.ok) {
      return NextResponse.json(localSmartSearch(query, catalog));
    }

    const data = await res.json();
    const rawText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
    const parsed = JSON.parse(rawText) as {
      reply?: string;
      matchedIds?: string[];
    };

    if (!parsed.reply || !Array.isArray(parsed.matchedIds)) {
      return NextResponse.json(localSmartSearch(query, catalog));
    }

    return NextResponse.json({
      reply: parsed.reply,
      matchedIds: parsed.matchedIds,
      source: "ai-assistant",
    });
  } catch {
    return NextResponse.json(
      localSmartSearch(
        "",
        PRODUCTS.map((p) => ({
          id: p.id,
          title: p.title,
          category: p.category,
          material: p.material,
          city: p.city,
          price: p.price,
          discountPercent: p.discountPercent,
        }))
      )
    );
  }
}
