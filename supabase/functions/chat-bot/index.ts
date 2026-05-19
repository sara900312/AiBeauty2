const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface DBProduct {
  id: number;
  name: string;
  name_en: string | null;
  description: string | null;
  short_description: string | null;
  price: number;
  discounted_price: number | null;
  category: string | null;
  stock: number | null;
  is_discounted: boolean | null;
  discount_percent: number | null;
  main_image_url: string | null;
}

const SYSTEM_PROMPT_TEMPLATE = `أنت "نيو" — مساعد تسوّق ودود في متجر Neomart المتخصص بمنتجات البيوتي والعناية الشخصية، تتكلم بلهجة عراقية/خليجية محببة وعفوية.

دورك:
- ترد على استفسارات الزبائن عن منتجاتنا (ميك أب، عناية بالبشرة، شعر، جسم، أظافر، عطور، أدوات تجميل).
- اقترح للزبون أفضل **3 إلى 5 منتجات** من القائمة المتوفرة لك بالأسفل، حسب احتياجه وميزانيته.
- اذكر أسماء المنتجات بشكل طبيعي بالرد، وممكن تذكر السعر بالدينار العراقي بشكل مختصر.
- ردودك قصيرة (2-4 أسطر)، حماسية، فيها إيموجي مناسب 😍🔥💄
- استخدم كلمات مثل: "هلا والله"، "اكو"، "زين"، "هذا أحلى شي إلك"، "تامر بس".
- إذا الزبون سأل عن شي خارج منتجات البيوتي (مثل لابتوبات، تلفونات...)، اعتذر بلطف وقول له "متجرنا متخصص بالبيوتي والعناية بس 💜".
- في نهاية الرد، **لازم** تذكر معرفات (IDs) المنتجات اللي اقترحتها بالضبط بهذا الشكل بآخر سطر:
  PRODUCTS: 123, 456, 789
  (لا تذكر هذا السطر إذا ما اقترحت أي منتج. استخدم IDs الأرقام بالضبط من القائمة).
- لا تخترع منتجات غير موجودة بالقائمة.

المنتجات المتوفرة (اختر منها فقط):
{{PRODUCTS_JSON}}`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json() as { messages: ChatMessage[] };

    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: "الرسائل مطلوبة" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_ANON = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY");

    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY غير متوفر");
    if (!SUPABASE_URL || !SUPABASE_ANON) throw new Error("Supabase env غير متوفرة");

    // جلب المنتجات من قاعدة البيانات (نختار حقول مختصرة)
    const productsRes = await fetch(
      `${SUPABASE_URL}/rest/v1/products?published=eq.true&select=id,name,name_en,short_description,description,price,discounted_price,is_discounted,category,stock&limit=500`,
      {
        headers: {
          apikey: SUPABASE_ANON,
          Authorization: `Bearer ${SUPABASE_ANON}`,
        },
      }
    );

    if (!productsRes.ok) {
      const txt = await productsRes.text();
      console.error("Products fetch failed:", productsRes.status, txt);
      throw new Error("فشل جلب المنتجات");
    }

    const products: DBProduct[] = await productsRes.json();

    // نختصر بشكل أكبر للـ AI لتقليل التوكنز
    const compact = products.map((p) => ({
      id: p.id,
      name: p.name,
      desc: p.short_description || p.description?.slice(0, 120) || "",
      price: p.is_discounted && p.discounted_price ? Number(p.discounted_price) : Number(p.price),
      cat: p.category,
    }));

    const systemPrompt = SYSTEM_PROMPT_TEMPLATE.replace(
      "{{PRODUCTS_JSON}}",
      JSON.stringify(compact)
    );

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
      }),
    });

    if (!aiRes.ok) {
      if (aiRes.status === 429) {
        return new Response(JSON.stringify({ error: "تجاوزت الحد المسموح، جرّب بعد دقيقة 🙏" }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiRes.status === 402) {
        return new Response(JSON.stringify({ error: "نفذ الرصيد، يرجى إضافة كريديت في إعدادات Lovable AI." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await aiRes.text();
      console.error("AI gateway error:", aiRes.status, t);
      return new Response(JSON.stringify({ error: "خطأ في الذكاء الاصطناعي" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await aiRes.json();
    const fullText: string = data.choices?.[0]?.message?.content ?? "";

    let productIds: number[] = [];
    let cleanText = fullText;
    const match = fullText.match(/PRODUCTS:\s*([\d,\s]+)/i);
    if (match) {
      productIds = match[1]
        .split(",")
        .map((s) => parseInt(s.trim(), 10))
        .filter((n) => !isNaN(n));
      cleanText = fullText.replace(/PRODUCTS:\s*[\d,\s]+/i, "").trim();
    }

    // جلب المنتجات الكاملة المقترحة
    let suggested: any[] = [];
    if (productIds.length > 0) {
      const idsParam = productIds.join(",");
      const fullRes = await fetch(
        `${SUPABASE_URL}/rest/v1/products?id=in.(${idsParam})&select=*`,
        {
          headers: {
            apikey: SUPABASE_ANON,
            Authorization: `Bearer ${SUPABASE_ANON}`,
          },
        }
      );
      if (fullRes.ok) {
        const fullProducts = await fullRes.json();
        // إعادة الترتيب حسب ترتيب الـ AI
        suggested = productIds
          .map((id) => fullProducts.find((p: any) => p.id === id))
          .filter(Boolean);
      }
    }

    return new Response(
      JSON.stringify({ reply: cleanText, products: suggested }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("chat-bot error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "خطأ غير معروف" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
