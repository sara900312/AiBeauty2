import { useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles, User } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { supabase } from "../integrations/supabase/client";
import { DBProduct } from "../data/products";
import { ProductCard } from "./ProductCard";
import { TypingIndicator } from "./TypingIndicator";
import { toast } from "sonner";

type Msg = {
  role: "user" | "assistant";
  content: string;
  products?: DBProduct[];
};

const SUGGESTIONS = [
  "شنو أحسن أحمر شفاه عندكم؟ 💋",
  "أريد روتين عناية للبشرة الدهنية 💧",
  "اقترح لي شامبو وبلسم زين 💆‍♀️",
  "شنو أحلى ميك أب لمناسبة؟ ✨",
];

export const ChatBot = () => {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "هلا والله! 👋 آني نيو، مساعدك الذكي بـ Neomart. عندنا تشكيلة فخمة من منتجات البيوتي — ميك أب، عناية بالبشرة والشعر والجسم. اسألني شتريد وآني أكتلك أحلى الخيارات ✨",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const send = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || loading) return;

    const userMsg: Msg = { role: "user", content };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("chat-bot", {
        body: {
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
        },
      });

      if (error) throw error;

      if (data?.error) {
        toast.error(data.error);
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "آسف صار عندي مشكلة 😅 جرب مرة ثانية." },
        ]);
        return;
      }

      const reply: string = data?.reply ?? "ما عرفت أرد، جرب سؤال ثاني 🙏";
      const matchedProducts: DBProduct[] = data?.products ?? [];

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: reply, products: matchedProducts },
      ]);
    } catch (e) {
      console.error(e);
      toast.error("صار عندي مشكلة بالاتصال 😢");
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "صار عندي مشكلة بالاتصال، جرب بعد شوي 🙏" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-card rounded-3xl shadow-card border border-border overflow-hidden flex flex-col h-[680px] max-h-[80vh]">
      {/* Header */}
      <div className="gradient-bot p-5 flex items-center gap-3 relative overflow-hidden">
        <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl animate-blob" />
        <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-white/10 rounded-full blur-2xl animate-blob" style={{ animationDelay: '3s' }} />
        <div className="relative w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center animate-pulse-glow">
          <Bot className="w-6 h-6 text-primary-foreground" />
        </div>
        <div className="relative flex-1">
          <h3 className="font-extrabold text-primary-foreground text-lg flex items-center gap-2">
            نيو
            <Sparkles className="w-4 h-4 text-accent-glow" />
          </h3>
          <p className="text-primary-foreground/80 text-xs flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
            متصل الآن — يرد فوراً
          </p>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-background to-muted/30">
        {messages.map((msg, i) => (
          <div key={i} className="space-y-3">
            <div className={`flex items-end gap-2 animate-fade-in-up ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${msg.role === "user" ? "gradient-accent shadow-pop" : "gradient-bot shadow-glow"}`}>
                {msg.role === "user" ? (
                  <User className="w-5 h-5 text-primary-foreground" />
                ) : (
                  <Bot className="w-5 h-5 text-primary-foreground" />
                )}
              </div>
              <div className={msg.role === "user" ? "chat-bubble-user" : "chat-bubble-bot"}>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>

            {msg.products && msg.products.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-11 animate-fade-in-up">
                {msg.products.map((p) => (
                  <ProductCard key={p.id} product={p} compact />
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && <TypingIndicator />}

        {messages.length === 1 && !loading && (
          <div className="space-y-2 pt-2 animate-fade-in-up">
            <p className="text-xs text-muted-foreground font-bold pr-2">جرب تسأل:</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => send(s)}
                  className="text-xs bg-card hover:bg-primary/5 border border-border hover:border-primary/40 px-3 py-2 rounded-full transition-all hover:scale-105 hover:shadow-soft text-foreground"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border bg-card">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="flex gap-2"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="اكتب سؤالك هنا..."
            disabled={loading}
            className="rounded-full border-2 focus-visible:ring-primary text-base h-12 px-5"
            dir="rtl"
          />
          <Button
            type="submit"
            disabled={loading || !input.trim()}
            size="icon"
            className="gradient-primary border-0 rounded-full w-12 h-12 shadow-glow hover:opacity-90 hover:scale-105 transition-all shrink-0"
          >
            <Send className="w-5 h-5 rotate-180" />
          </Button>
        </form>
      </div>
    </div>
  );
};
